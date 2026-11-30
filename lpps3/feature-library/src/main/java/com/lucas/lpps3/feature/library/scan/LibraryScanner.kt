package com.lucas.lpps3.feature.library.scan

import com.lucas.lpps3.feature.library.data.GameEntity
import com.lucas.lpps3.feature.library.domain.DiscGrouping
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.domain.RomClassifier
import com.lucas.lpps3.feature.library.domain.RomFile
import com.lucas.lpps3.feature.library.domain.TitleCleaner

data class ScanReport(val added: Int, val updated: Int, val removed: Int, val unchanged: Int, val ignored: Int = 0)

/**
 * Percorre a pasta escolhida (todas as subpastas) e sincroniza o banco: só grava o que é novo
 * ou mudou (mesmo uri, tamanho e data = inalterado) e apaga o que sumiu.
 *
 * O sistema de cada arquivo vem da pasta mais próxima com nome de sistema (LPPS3/PS1, psx, snes…);
 * sem isso, de uma extensão única (.gba, .sfc, .chd…) ou do que tem dentro do .zip.
 */
class LibraryScanner(private val store: GameStore) {

    private class Found(val entry: TreeEntry, val file: RomFile, val system: GameSystem)

    suspend fun scan(tree: RomTree, rootId: String): ScanReport {
        val found = mutableListOf<Found>()
        val ignored = IntArray(1)
        walk(tree, rootId, folderSystem = null, depth = 0, out = found, ignored = ignored)

        // Arquivos citados por .m3u (discos) e por .cue (faixas .bin) não aparecem sozinhos.
        val m3u = found.filter { it.file.fileName.endsWith(".m3u", ignoreCase = true) }
            .associate { it.file.uri to DiscGrouping.parseM3u(tree.readText(it.file.uri).orEmpty()) } +
            found.filter { it.file.fileName.endsWith(".cue", ignoreCase = true) }
                .associate { it.file.uri to DiscGrouping.parseCue(tree.readText(it.file.uri, maxBytes = 16_000).orEmpty()) }
        val kept = DiscGrouping.dedupe(DiscGrouping.hideReferenced(found.map { it.file }, m3u)).map { it.uri }.toSet()
        val byUri = found.associateBy { it.file.uri }

        val scanned = kept.mapNotNull { uri -> byUri[uri]?.toEntity(tree) }
        val existing = store.snapshot().associateBy { it.uri }

        val added = scanned.filter { it.uri !in existing }
        val updated = scanned.filter { s ->
            val old = existing[s.uri] ?: return@filter false
            old.size != s.size || old.lastModified != s.lastModified || old.fileName != s.fileName || old.system != s.system
        }
        val removed = existing.keys - scanned.map { it.uri }.toSet()

        if (added.isNotEmpty() || updated.isNotEmpty()) store.upsertKeepingUserData(added + updated)
        if (removed.isNotEmpty()) store.deleteByUris(removed.toList())

        return ScanReport(
            added = added.size,
            updated = updated.size,
            removed = removed.size,
            unchanged = scanned.size - added.size - updated.size,
            ignored = ignored[0],
        )
    }

    private fun walk(tree: RomTree, dirId: String, folderSystem: GameSystem?, depth: Int, out: MutableList<Found>, ignored: IntArray) {
        for (entry in tree.children(dirId)) {
            if (entry.name.startsWith(".")) continue
            if (entry.isDirectory) {
                if (depth >= MAX_DEPTH || entry.name.lowercase() in SKIPPED_FOLDERS) continue
                if (entry.name.equals(GameSystem.BIOS_FOLDER, ignoreCase = true)) continue
                walk(tree, entry.id, GameSystem.byAlias(entry.name) ?: folderSystem, depth + 1, out, ignored)
                continue
            }
            val system = RomClassifier.classify(folderSystem?.folder, entry.name)
                ?: zipSystem(tree, entry).takeIf { folderSystem == null }
            if (system == null) {
                ignored[0]++
                continue
            }
            out += Found(entry, RomFile(entry.uri, system.folder, entry.name, entry.size, entry.lastModified), system)
        }
    }

    /** .zip fora de pasta de sistema: olha o arquivo de dentro (ex.: Jogo.gba → GBA). */
    private fun zipSystem(tree: RomTree, entry: TreeEntry): GameSystem? {
        if (!entry.name.endsWith(".zip", ignoreCase = true)) return null
        return tree.zipEntryNames(entry.uri).firstNotNullOfOrNull { RomClassifier.classify(null, it) }
    }

    private fun Found.toEntity(tree: RomTree): GameEntity {
        val title = TitleCleaner.display(file.fileName)
        return GameEntity(
            uri = file.uri,
            system = system,
            fileName = file.fileName,
            title = title,
            sortTitle = TitleCleaner.sortKey(title),
            size = file.size,
            lastModified = file.lastModified,
            realPath = tree.realPath(entry),
        )
    }

    private companion object {
        const val MAX_DEPTH = 6

        /** Pastas do sistema que não têm ROMs (e algumas o Android 11 nem deixa ler). */
        val SKIPPED_FOLDERS = setOf("android", "dcim", "pictures", "movies", "music", "notifications", "ringtones", "alarms", "podcasts", "screenshots")
    }
}
