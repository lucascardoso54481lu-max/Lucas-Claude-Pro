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
        val paths = mutableMapOf<String, String>()
        var zipPeeks = 0
        override fun zipEntryNames(uri: String, max: Int): List<String> { zipPeeks++; return zipEntries[uri].orEmpty().take(max) }
        override fun children(directoryId: String): List<TreeEntry> {
            if (directoryId in failing) throw TreeReadException(directoryId, RuntimeException("cartão removido"))
            return dirs[directoryId].orEmpty()
        }
        override fun readText(uri: String, maxBytes: Int): String? = texts[uri]
        override fun realPath(entry: TreeEntry): String? = paths[entry.id]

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
        assertEquals(ScanReport(added = 2, updated = 0, removed = 0, unchanged = 0), report.copy(foldersRead = 0))
        assertEquals(setOf("Corrida", "Aventura"), store.games.values.map { it.title }.toSet())
    }

    @Test fun secondScanUnchanged() = runTest {
        setup()
        scanner.scan(tree, "root")
        store.upserts = 0
        val report = scanner.scan(tree, "root")
        assertEquals(ScanReport(added = 0, updated = 0, removed = 0, unchanged = 2), report.copy(foldersRead = 0))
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

    @Test fun ignoredFilesSayWhy() = runTest {
        tree.file("root", "foto.jpg")
        tree.file("root", "Corrida.iso")
        tree.file("root", "misterio.zip")
        tree.file("root", "Pacote.7z")
        val ps1 = tree.dir("root", "PS1")
        tree.file(ps1, "leia.txt")
        val report = scanner.scan(tree, "root")
        assertEquals(
            mapOf(
                "foto.jpg" to IgnoreReason.CoverImage,
                "Corrida.iso" to IgnoreReason.DiscNeedsSystemFolder,
                "misterio.zip" to IgnoreReason.ZipWithoutGame,
                "Pacote.7z" to IgnoreReason.SevenZipOutsideFolder,
                "PS1/leia.txt" to IgnoreReason.NotForThisSystem,
            ),
            report.ignoredFiles.associate { it.path to it.reason },
        )
        assertEquals(5, report.ignored)
        assertEquals(2, report.foldersRead)
    }

    // ---- Várias pastas e pacotes .zip ---------------------------------------------------------

    private val download = FakeRomTree()

    @Test fun twoRootsAddGamesFromBoth() = runTest {
        setup()
        download.file("dl", "Corrida2.gba")
        val report = scanner.scan(listOf(ScanRoot(tree, "root"), ScanRoot(download, "dl")))
        assertEquals(3, report.added)
    }

    @Test fun sameRealFileInTwoRootsCountsOnce() = runTest {
        tree.file("root", "Jogo.gba"); tree.paths["root/Jogo.gba"] = "/storage/emulated/0/Download/Jogo.gba"
        download.file("dl", "Jogo.gba"); download.paths["dl/Jogo.gba"] = "/storage/emulated/0/Download/Jogo.gba"
        scanner.scan(listOf(ScanRoot(tree, "root"), ScanRoot(download, "dl")))
        assertEquals(listOf("uri:root/Jogo.gba"), store.games.keys.toList())
    }

    @Test fun gamesOfUnavailableRootAreKept() = runTest {
        download.file("dl", "Jogo.gba")
        scanner.scan(listOf(ScanRoot(download, "dl")))
        // Sem a permissão, a pasta Download não entra; os jogos dela continuam.
        val report = scanner.scan(emptyList(), keep = { it.startsWith("uri:dl") })
        assertEquals(0, report.removed)
        assertTrue("uri:dl/Jogo.gba" in store.games)
    }

    @Test fun zipWithSeveralGamesIsAPack() = runTest {
        download.file("dl", "Colecao.zip")
        download.zipEntries["uri:dl/Colecao.zip"] = listOf("Mario.nes", "Zelda.nes", "leia.txt")
        val report = scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals(0, report.added)
        assertEquals(listOf("Colecao.zip"), report.packs.map { it.entry.name })
    }

    @Test fun zipWithOneDiscGameIsNotAPack() = runTest {
        val ps1 = download.dir("dl", "PS1")
        download.file(ps1, "Corrida.zip")
        download.zipEntries["uri:dl/PS1/Corrida.zip"] = listOf("Corrida (USA).cue", "Corrida (USA) (Track 1).bin", "Corrida (USA) (Track 2).bin")
        val report = scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals(1, report.added)
        assertTrue(report.packs.isEmpty())
    }

    @Test fun multiDiscZipIsOneGame() = runTest {
        download.file("dl", "Saga.zip")
        download.zipEntries["uri:dl/Saga.zip"] = listOf("Saga (Disc 1).chd", "Saga (Disc 2).chd", "Saga.m3u")
        assertTrue(scanner.scan(listOf(ScanRoot(download, "dl"))).packs.isEmpty())
    }

    @Test fun unchangedZipIsNotPeekedAgain() = runTest {
        download.file("dl", "Jogo.zip")
        download.zipEntries["uri:dl/Jogo.zip"] = listOf("Jogo.gba")
        scanner.scan(listOf(ScanRoot(download, "dl")))
        val peeks = download.zipPeeks
        scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals(peeks, download.zipPeeks)
    }

    @Test fun knownPackIsNotPeekedAgain() = runTest {
        download.file("dl", "Colecao.zip", size = 50, modified = 7)
        val report = scanner.scan(listOf(ScanRoot(download, "dl")), knownPacks = setOf(LibraryScanner.packKey("uri:dl/Colecao.zip", 50, 7)))
        assertEquals(0, download.zipPeeks)
        assertEquals(1, report.packs.size)
    }

    // ---- Arquivos que não são jogo (bug: APKs e NOTICE.md viravam Mega Drive) -------------------

    @Test fun markdownTextIsNotAMegaDriveGame() = runTest {
        download.file("dl", "README.md", size = 2_000)
        download.file("dl", "NOTICE.md", size = 900_000)
        download.file("dl", "notas.md", size = 3_000)
        download.file("dl", "Sonic (USA).md", size = 524_288)
        val report = scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals(listOf("Sonic"), store.games.values.map { it.title })
        assertEquals(setOf(IgnoreReason.Document), report.ignoredFiles.map { it.reason }.toSet())
    }

    @Test fun androidAppInsideZipIsNotAGame() = runTest {
        download.file("dl", "LPPS3-0.8.1.apk.zip")
        download.zipEntries["uri:dl/LPPS3-0.8.1.apk.zip"] = listOf("AndroidManifest.xml", "classes.dex", "DebugProbesKt.bin", "META-INF/NOTICE.md")
        val report = scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals(0, report.added)
        assertEquals(IgnoreReason.AndroidApp, report.ignoredFiles.single().reason)
    }

    @Test fun metaInfAndDocsInsideZipAreSkipped() = runTest {
        download.file("dl", "Jogo.zip")
        download.zipEntries["uri:dl/Jogo.zip"] = listOf("META-INF/NOTICE.md", "README.md", "Jogo (USA).gba")
        val report = scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals("GBA", store.games.values.single().system.name)
        assertTrue(report.packs.isEmpty())
    }

    @Test fun badEntriesFromOldScansAreRemoved() = runTest {
        download.file("dl", "NOTICE.md", size = 900)
        // Simula o banco de uma versão antiga, que tinha aceitado o NOTICE.md como jogo.
        store.upsertKeepingUserData(listOf(com.lucas.lpps3.feature.library.data.GameEntity(
            uri = "uri:dl/NOTICE.md", system = com.lucas.lpps3.feature.library.domain.GameSystem.MegaDrive, fileName = "NOTICE.md",
            title = "NOTICE", sortTitle = "notice", size = 900, lastModified = 1, realPath = null,
        )))
        val report = scanner.scan(listOf(ScanRoot(download, "dl")))
        assertEquals(1, report.removed)
        assertTrue(store.games.isEmpty())
    }

    @Test fun oldWrongZipIsRecheckedWhenCacheIsNotTrusted() = runTest {
        download.file("dl", "LPPS3.apk.zip", size = 50, modified = 7)
        download.zipEntries["uri:dl/LPPS3.apk.zip"] = listOf("AndroidManifest.xml", "META-INF/NOTICE.md")
        store.upsertKeepingUserData(listOf(com.lucas.lpps3.feature.library.data.GameEntity(
            uri = "uri:dl/LPPS3.apk.zip", system = com.lucas.lpps3.feature.library.domain.GameSystem.MegaDrive, fileName = "LPPS3.apk.zip",
            title = "LPPS3.apk", sortTitle = "lpps3.apk", size = 50, lastModified = 7, realPath = null,
        )))
        val report = scanner.scan(listOf(ScanRoot(download, "dl")), trustZipCache = false)
        assertEquals(1, report.removed)
        assertTrue(store.games.isEmpty())
    }
}
