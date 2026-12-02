package com.lucas.lpps3.feature.library.files

import com.lucas.lpps3.feature.library.data.GameEntity
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.scan.GameStore
import com.lucas.lpps3.feature.library.scan.LibraryScanner
import com.lucas.lpps3.feature.library.scan.ScanRoot
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

/** Download com jogos soltos e um .zip com vários jogos, em arquivos de verdade. */
class DownloadPackFlowTest {
    @get:Rule val tmp = TemporaryFolder()

    private class Store : GameStore {
        val games = linkedMapOf<String, GameEntity>()
        override suspend fun snapshot() = games.values.toList()
        override suspend fun upsertKeepingUserData(games: List<GameEntity>) { games.forEach { this.games[it.uri] = it } }
        override suspend fun deleteByUris(uris: List<String>) { uris.forEach { games.remove(it) } }
    }

    @Test fun downloadedGamesAndPackGamesAppear() = runTest {
        val download = tmp.newFolder("Download")
        File(download, "Corrida (USA).gba").writeBytes(ByteArray(64))
        File(download, "foto.jpg").writeBytes(ByteArray(8))
        ZipOutputStream(File(download, "Colecao NES.zip").outputStream()).use { z ->
            listOf("Mario.nes", "Zelda.nes", "leia.txt").forEach { z.putNextEntry(ZipEntry(it)); z.write(ByteArray(16)); z.closeEntry() }
        }
        val packs = PackExtractor(File(tmp.root, "packs")).apply { root.mkdirs() }
        val store = Store()
        val scanner = LibraryScanner(store)
        val tree = FileRomTree()
        val roots = listOf(ScanRoot(tree, download.absolutePath), ScanRoot(tree, packs.root.absolutePath))

        val first = scanner.scan(roots)
        assertEquals(1, first.added)
        val pack = first.packs.single().entry
        packs.extract(LibraryScanner.packKey(pack.uri, pack.size, pack.lastModified)) { File(download, pack.name).inputStream() }
        val second = scanner.scan(roots, knownPacks = packs.knownKeys())

        assertEquals(2, second.added)
        assertEquals(setOf("Corrida", "Mario", "Zelda"), store.games.values.map { it.title }.toSet())
        assertEquals(2, store.games.values.count { it.system == GameSystem.entries.first { s -> s.folder == "NES" } })
        // Lê de novo sem mudanças: nada novo, o pacote não é reaberto.
        assertEquals(0, scanner.scan(roots, knownPacks = packs.knownKeys()).added)
    }
}
