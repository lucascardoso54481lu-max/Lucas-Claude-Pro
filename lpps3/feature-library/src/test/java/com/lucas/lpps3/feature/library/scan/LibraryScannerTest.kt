package com.lucas.lpps3.feature.library.scan

import com.lucas.lpps3.feature.library.data.GameEntity
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LibraryScannerTest {

    /** Árvore falsa: id da pasta → filhos. */
    private class FakeRomTree : RomTree {
        val dirs = mutableMapOf<String, MutableList<TreeEntry>>()
        val texts = mutableMapOf<String, String>()
        val failing = mutableSetOf<String>()
        val zipEntries = mutableMapOf<String, List<String>>()
        override fun zipEntryNames(uri: String, max: Int): List<String> = zipEntries[uri].orEmpty()
        override fun children(directoryId: String): List<TreeEntry> {
            if (directoryId in failing) throw TreeReadException(directoryId, RuntimeException("cartão removido"))
            return dirs[directoryId].orEmpty()
        }
        override fun readText(uri: String, maxBytes: Int): String? = texts[uri]
        override fun realPath(entry: TreeEntry): String? = null

        fun dir(parent: String, name: String): String {
            val id = "$parent/$name"
            dirs.getOrPut(parent) { mutableListOf() } += TreeEntry(id, "uri:$id", name, true, 0, 0)
            dirs.getOrPut(id) { mutableListOf() }
            return id
        }

        fun file(parent: String, name: String, size: Long = 100, modified: Long = 1) {
            val id = "$parent/$name"
            dirs.getOrPut(parent) { mutableListOf() } += TreeEntry(id, "uri:$id", name, false, size, modified)
        }

        fun remove(parent: String, name: String) {
            dirs[parent]?.removeAll { it.name == name }
        }
    }

    /** Banco falso com a mesma regra do DAO: atualizar não apaga dados do usuário. */
    private class FakeGameStore : GameStore {
        val games = linkedMapOf<String, GameEntity>()
        var upserts = 0
        override suspend fun snapshot() = games.values.toList()
        override suspend fun upsertKeepingUserData(games: List<GameEntity>) {
            upserts += games.size
            games.forEach { g ->
                val old = this.games[g.uri]
                this.games[g.uri] = old?.copy(fileName = g.fileName, title = g.title, sortTitle = g.sortTitle, size = g.size, lastModified = g.lastModified, system = g.system) ?: g
            }
        }
        override suspend fun deleteByUris(uris: List<String>) { uris.forEach { games.remove(it) } }
    }

    private val tree = FakeRomTree()
    private val store = FakeGameStore()
    private val scanner = LibraryScanner(store)

    private fun setup() {
        val ps1 = tree.dir("root", "PS1")
        val snes = tree.dir("root", "SNES")
        tree.file(ps1, "Corrida.chd")
        tree.file(snes, "Aventura (USA).sfc")
    }

    @Test fun firstScanAddsAll() = runTest {
        setup()
        val report = scanner.scan(tree, "root")
        assertEquals(ScanReport(added = 2, updated = 0, removed = 0, unchanged = 0), report)
        assertEquals(setOf("Corrida", "Aventura"), store.games.values.map { it.title }.toSet())
    }

    @Test fun secondScanUnchanged() = runTest {
        setup()
        scanner.scan(tree, "root")
        store.upserts = 0
        val report = scanner.scan(tree, "root")
        assertEquals(ScanReport(added = 0, updated = 0, removed = 0, unchanged = 2), report)
        assertEquals(0, store.upserts)
    }

    @Test fun removedFileDeleted_keepsOthersUserData() = runTest {
        setup()
        scanner.scan(tree, "root")
        val snesUri = "uri:root/SNES/Aventura (USA).sfc"
        store.games[snesUri] = store.games[snesUri]!!.copy(favorite = true, playTimeMs = 5000)
        tree.remove("root/PS1", "Corrida.chd")

        val report = scanner.scan(tree, "root")

        assertEquals(1, report.removed)
        assertEquals(listOf(snesUri), store.games.keys.toList())
        assertTrue(store.games[snesUri]!!.favorite)
        assertEquals(5000, store.games[snesUri]!!.playTimeMs)
    }

    @Test fun modifiedFileUpdated_keepsFavorite() = runTest {
        setup()
        scanner.scan(tree, "root")
        val uri = "uri:root/PS1/Corrida.chd"
        store.games[uri] = store.games[uri]!!.copy(favorite = true)
        tree.remove("root/PS1", "Corrida.chd")
        tree.file("root/PS1", "Corrida.chd", size = 200, modified = 2)

        val report = scanner.scan(tree, "root")

        assertEquals(1, report.updated)
        assertEquals(200, store.games[uri]!!.size)
        assertTrue(store.games[uri]!!.favorite)
    }

    @Test fun m3uGroupHidesCues() = runTest {
        val ps1 = tree.dir("root", "PS1")
        tree.file(ps1, "Saga.m3u")
        tree.file(ps1, "Saga (Disc 1).cue")
        tree.file(ps1, "Saga (Disc 2).cue")
        tree.texts["uri:$ps1/Saga.m3u"] = "Saga (Disc 1).cue\nSaga (Disc 2).cue\n"

        scanner.scan(tree, "root")

        assertEquals(listOf("Saga.m3u"), store.games.values.map { it.fileName })
    }

    @Test fun bypassesHiddenFolders() = runTest {
        val hidden = tree.dir("root", ".thumbnails")
        tree.file(hidden, "x.gba")
        val gba = tree.dir("root", "GBA")
        tree.file(gba, "Real.gba")

        scanner.scan(tree, "root")

        assertEquals(listOf("Real.gba"), store.games.values.map { it.fileName })
        assertFalse(store.games.values.any { it.fileName == "x.gba" })
    }

    @Test fun subfolderInsideSystemKeepsSystem() = runTest {
        val ps1 = tree.dir("root", "PS1")
        val sub = tree.dir(ps1, "Saga")
        tree.file(sub, "Saga.chd")
        scanner.scan(tree, "root")
        assertEquals(listOf("Saga.chd"), store.games.values.map { it.fileName })
    }

    // Revisão da etapa 4, item 1: falha ao ler uma pasta não pode apagar nada.
    @Test fun readFailure_deletesNothing() = runTest {
        setup()
        scanner.scan(tree, "root")
        tree.failing += "root/PS1"
        val result = runCatching { scanner.scan(tree, "root") }
        assertTrue(result.isFailure)
        assertEquals(2, store.games.size)
    }

    // Revisão da etapa 4, item 2: faixas .bin listadas no .cue não aparecem como jogos.
    @Test fun cueTracksHidden() = runTest {
        val ps1 = tree.dir("root", "PS1")
        tree.file(ps1, "Jogo (USA).cue")
        tree.file(ps1, "Jogo (USA) (Track 1).bin", size = 500)
        tree.file(ps1, "Jogo (USA) (Track 2).bin", size = 30)
        tree.texts["uri:$ps1/Jogo (USA).cue"] =
            "FILE \"Jogo (USA) (Track 1).bin\" BINARY\n  TRACK 01 MODE2/2352\nFILE \"Jogo (USA) (Track 2).bin\" BINARY\n"
        scanner.scan(tree, "root")
        assertEquals(listOf("Jogo (USA).cue"), store.games.values.map { it.fileName })
    }

    // Ler toda a pasta escolhida, não só LPPS3/<Sistema>.
    @Test fun romsAnywhereByExtension() = runTest {
        val mine = tree.dir("root", "Minhas Roms")
        tree.file(mine, "Jogo.gba")
        tree.file("root", "Outro.sfc")
        scanner.scan(tree, "root")
        assertEquals(setOf("Jogo.gba", "Outro.sfc"), store.games.values.map { it.fileName }.toSet())
    }

    @Test fun aliasFoldersDecideAmbiguousFiles() = runTest {
        val roms = tree.dir("root", "Roms")
        val psx = tree.dir(roms, "psx")
        tree.file(psx, "Corrida.bin")
        val snes = tree.dir(roms, "Super Nintendo")
        tree.file(snes, "Aventura.zip")
        scanner.scan(tree, "root")
        val bySystem = store.games.values.associate { it.fileName to it.system.name }
        assertEquals(mapOf("Corrida.bin" to "PS1", "Aventura.zip" to "SNES"), bySystem)
    }

    @Test fun zipOutsideSystemFolderUsesInnerFile() = runTest {
        tree.file("root", "Pacote.zip")
        tree.zipEntries["uri:root/Pacote.zip"] = listOf("Jogo (USA).gba")
        scanner.scan(tree, "root")
        assertEquals("GBA", store.games.values.single().system.name)
    }

    @Test fun skipsAndroidFolder() = runTest {
        val android = tree.dir("root", "Android")
        tree.file(android, "x.gba")
        tree.failing += android
        val report = scanner.scan(tree, "root")
        assertEquals(0, report.added)
    }

    @Test fun reportsIgnoredFiles() = runTest {
        tree.file("root", "foto.jpg")
        tree.file("root", "misterio.zip")
        tree.file("root", "Jogo.nds")
        val report = scanner.scan(tree, "root")
        assertEquals(1, report.added)
        assertEquals(2, report.ignored)
    }
}
