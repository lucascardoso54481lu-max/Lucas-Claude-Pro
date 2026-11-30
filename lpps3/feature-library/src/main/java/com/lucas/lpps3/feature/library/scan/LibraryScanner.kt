package com.lucas.lpps3.feature.library.scan

import com.lucas.lpps3.feature.library.data.GameEntity
import com.lucas.lpps3.feature.library.domain.DiscGrouping
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.domain.RomClassifier
import com.lucas.lpps3.feature.library.domain.RomFile
import com.lucas.lpps3.feature.library.domain.TitleCleaner

data class ScanReport(val added: Int, val updated: Int, val removed: Int, val unchanged: Int)

/**
 * Percorre a pasta LPPS3 e sincroniza o banco: só grava o que é novo ou mudou
 * (mesmo uri, tamanho e data = inalterado) e apaga o que sumiu.
 */
class LibraryScanner(private val store: GameStore) {

    private class Found(val entry: TreeEntry, val file: RomFile)

    suspend fun scan(tree: RomTree, rootId: String): ScanReport {
        val found = mutableListOf<Found>()
        walk(tree, rootId, topFolder = null, depth = 0, out = found)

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
        )
    }

    private fun walk(tree: RomTree, dirId: String, topFolder: String?, depth: Int, out: MutableList<Found>) {
        for (entry in tree.children(dirId)) {
            if (entry.name.startsWith(".")) continue
            if (entry.isDirectory) {
                if (depth < MAX_DEPTH) walk(tree, entry.id, topFolder ?: entry.name, depth + 1, out)
                continue
            }
            // A pasta de primeiro nível (ex.: PS1) decide o sistema, mesmo dentro de subpastas.
            if (RomClassifier.classify(topFolder, entry.name) == null) continue
            out += Found(entry, RomFile(entry.uri, topFolder, entry.name, entry.size, entry.lastModified))
        }
    }

    private fun Found.toEntity(tree: RomTree): GameEntity? {
        val system: GameSystem = RomClassifier.classify(file.parentFolder, file.fileName) ?: return null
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
        const val MAX_DEPTH = 3
    }
}
