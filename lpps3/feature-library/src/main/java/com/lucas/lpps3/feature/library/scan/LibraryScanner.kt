package com.lucas.lpps3.feature.library.scan

import com.lucas.lpps3.feature.library.data.GameEntity
import com.lucas.lpps3.feature.library.domain.DiscGrouping
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.domain.RomClassifier
import com.lucas.lpps3.feature.library.domain.RomFile
import com.lucas.lpps3.feature.library.domain.TitleCleaner

data class ScanReport(
    val added: Int,
    val updated: Int,
    val removed: Int,
    val unchanged: Int,
    /** .zip com vários jogos dentro: quem chamou extrai e lê de novo. */
    val packs: List<PackFound> = emptyList(),
    /** Arquivos que não viraram jogo, com o motivo (vai para o log). */
    val ignoredFiles: List<IgnoredFile> = emptyList(),
    val foldersRead: Int = 0,
) {
    val ignored: Int get() = ignoredFiles.size
}

/** Uma pasta a ler (escolhida pelo SAF, a Download, os jogos tirados de pacotes…). */
data class ScanRoot(val tree: RomTree, val rootId: String, val label: String = "")

data class PackFound(val tree: RomTree, val entry: TreeEntry)

/**
 * Percorre a pasta escolhida (todas as subpastas) e sincroniza o banco: só grava o que é novo
 * ou mudou (mesmo uri, tamanho e data = inalterado) e apaga o que sumiu.
 *
 * O sistema de cada arquivo vem da pasta mais próxima com nome de sistema (LPPS3/PS1, psx, snes…);
 * sem isso, de uma extensão única (.gba, .sfc, .chd…) ou do que tem dentro do .zip.
 */
class LibraryScanner(private val store: GameStore) {

    private class Found(val tree: RomTree, val entry: TreeEntry, val file: RomFile, val system: GameSystem)

    private class Walk(val existing: Map<String, GameEntity>, val knownPacks: Set<String>, val trustZipCache: Boolean) {
        val found = mutableListOf<Found>()
        val packs = mutableListOf<PackFound>()
        val ignored = mutableListOf<IgnoredFile>()
        var folders = 0
    }

    suspend fun scan(tree: RomTree, rootId: String): ScanReport = scan(listOf(ScanRoot(tree, rootId)))

    /**
     * Lê todas as [roots]. Jogos que sumiram são apagados, menos os de [keep] (pastas que não
     * puderam ser lidas agora, ex.: sem permissão). O mesmo arquivo visto por duas pastas conta uma vez
     * (vale a primeira). [knownPacks] = chaves ([packKey]) de pacotes já conhecidos: não são abertos de novo.
     */
    suspend fun scan(
        roots: List<ScanRoot>,
        keep: (String) -> Boolean = { false },
        knownPacks: Set<String> = emptySet(),
        /** false = abre de novo todo .zip (as regras mudaram desde a última leitura). */
        trustZipCache: Boolean = true,
    ): ScanReport {
        val existing = store.snapshot().associateBy { it.uri }
        val w = Walk(existing, knownPacks, trustZipCache)
        roots.forEach { walk(it.tree, it.rootId, folderSystem = null, depth = 0, w = w, path = it.label) }
        val seenPaths = HashSet<String>()
        val found = w.found.filter { f -> f.tree.realPath(f.entry)?.let(seenPaths::add) ?: true }

        // Arquivos citados por .m3u (discos) e por .cue (faixas .bin) não aparecem sozinhos.
        val m3u = found.filter { it.file.fileName.endsWith(".m3u", ignoreCase = true) }
            .associate { it.file.uri to DiscGrouping.parseM3u(it.tree.readText(it.file.uri).orEmpty()) } +
            found.filter { it.file.fileName.endsWith(".cue", ignoreCase = true) }
                .associate { it.file.uri to DiscGrouping.parseCue(it.tree.readText(it.file.uri, maxBytes = 16_000).orEmpty()) }
        val kept = DiscGrouping.dedupe(DiscGrouping.hideReferenced(found.map { it.file }, m3u)).map { it.uri }.toSet()
        val byUri = found.associateBy { it.file.uri }

        val scanned = kept.mapNotNull { uri -> byUri[uri]?.toEntity() }

        val added = scanned.filter { it.uri !in existing }
        val updated = scanned.filter { s ->
            val old = existing[s.uri] ?: return@filter false
            old.size != s.size || old.lastModified != s.lastModified || old.fileName != s.fileName || old.system != s.system
        }
        val removed = (existing.keys - scanned.map { it.uri }.toSet()).filterNot(keep)

        if (added.isNotEmpty() || updated.isNotEmpty()) store.upsertKeepingUserData(added + updated)
        if (removed.isNotEmpty()) store.deleteByUris(removed.toList())

        return ScanReport(
            added = added.size,
            updated = updated.size,
            removed = removed.size,
            unchanged = scanned.size - added.size - updated.size,
            packs = w.packs,
            ignoredFiles = w.ignored,
            foldersRead = w.folders,
        )
    }

    private fun walk(tree: RomTree, dirId: String, folderSystem: GameSystem?, depth: Int, w: Walk, path: String) {
        w.folders++
        for (entry in tree.children(dirId)) {
            val here = if (path.isEmpty()) entry.name else "$path/${entry.name}"
            if (entry.name.startsWith(".")) continue
            if (entry.isDirectory) {
                if (depth >= MAX_DEPTH || entry.name.lowercase() in SKIPPED_FOLDERS) continue
                if (entry.name.equals(GameSystem.BIOS_FOLDER, ignoreCase = true)) continue
                walk(tree, entry.id, GameSystem.byAlias(entry.name) ?: folderSystem, depth + 1, w, here)
                continue
            }
            if (isDocument(entry.name, entry.size)) {
                w.ignored += IgnoredFile(here, IgnoreReason.Document)
                continue
            }
            var system = RomClassifier.classify(folderSystem?.folder, entry.name)
            if (system == null && folderSystem == null && entry.name.endsWith(".zip", ignoreCase = true)) {
                when (val z = zipKind(tree, entry, w)) {
                    ZipKind.Pack -> { w.packs += PackFound(tree, entry); continue }
                    ZipKind.App -> { w.ignored += IgnoredFile(here, IgnoreReason.AndroidApp); continue }
                    is ZipKind.Game -> system = z.system
                }
            }
            if (system == null) {
                w.ignored += IgnoredFile(here, reasonFor(entry.name, folderSystem))
                continue
            }
            w.found += Found(tree, entry, RomFile(entry.uri, system.folder, entry.name, entry.size, entry.lastModified), system)
        }
    }

    private fun reasonFor(name: String, folderSystem: GameSystem?): IgnoreReason {
        val ext = name.substringAfterLast('.', "").lowercase()
        return when {
            ext in IMAGE_EXTENSIONS -> IgnoreReason.CoverImage
            folderSystem != null -> IgnoreReason.NotForThisSystem
            ext == "zip" -> IgnoreReason.ZipWithoutGame
            ext == "7z" -> IgnoreReason.SevenZipOutsideFolder
            ext in DISC_EXTENSIONS -> IgnoreReason.DiscNeedsSystemFolder
            ext in IMAGE_EXTENSIONS -> IgnoreReason.CoverImage
            else -> IgnoreReason.NotAGame
        }
    }

    private sealed interface ZipKind {
        data object Pack : ZipKind
        data object App : ZipKind
        data class Game(val system: GameSystem?) : ZipKind
    }

    /**
     * .zip fora de pasta de sistema: olha os arquivos de dentro. Um jogo (Jogo.gba; ou faixas e
     * discos do mesmo jogo) → o sistema dele; jogos diferentes → pacote. Arquivo que não mudou
     * desde a última leitura não é aberto de novo.
     */
    private fun zipKind(tree: RomTree, entry: TreeEntry, w: Walk): ZipKind {
        if (packKey(entry.uri, entry.size, entry.lastModified) in w.knownPacks) return ZipKind.Pack
        w.existing[entry.uri]?.takeIf { w.trustZipCache && it.size == entry.size && it.lastModified == entry.lastModified }?.let { return ZipKind.Game(it.system) }
        val paths = tree.zipEntryNames(entry.uri, max = PACK_PEEK)
        // .apk renomeado ou compactado: é aplicativo, não jogo.
        if (paths.any { it == "AndroidManifest.xml" || it == "classes.dex" }) return ZipKind.App
        val roms = paths
            .filterNot { it.startsWith("META-INF/") || it.contains("/META-INF/") }
            .map { it.substringAfterLast('/') }
            .filterNot { it.substringBeforeLast('.').lowercase() in DOC_NAMES }
            .mapNotNull { name -> RomClassifier.classify(null, name)?.let { name to it } }
        if (roms.map { gameBase(it.first) }.toSet().size >= 2) return ZipKind.Pack
        return ZipKind.Game(roms.firstOrNull()?.second)
    }

    private fun Found.toEntity(): GameEntity {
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

    companion object {
        /** Arquivos de texto comuns (README.md, NOTICE.md…): ".md" também é extensão de Mega Drive. */
        private val DOC_NAMES = setOf("readme", "notice", "license", "licence", "changelog", "contributing", "copying", "authors", "credits", "history", "leiame")

        /** Menor ROM de Mega Drive tem 128 KB; um .md menor que isso é texto (Markdown). */
        private const val MIN_MD_ROM = 128L * 1024

        internal fun isDocument(name: String, size: Long): Boolean {
            val ext = name.substringAfterLast('.', "").lowercase()
            val base = name.substringBeforeLast('.').lowercase()
            if (ext == "md" && size in 1 until MIN_MD_ROM) return true
            return base in DOC_NAMES && ext in setOf("md", "txt", "")
        }

        /** Identifica um pacote .zip: muda se o arquivo mudar. */
        fun packKey(uri: String, size: Long, lastModified: Long) = "$uri|$size|$lastModified"

        /** Nome do jogo sem extensão, faixa e disco: "Saga (Disc 2).chd" e "Saga.m3u" → "saga". */
        internal fun gameBase(name: String): String = name.substringBeforeLast('.')
            .replace(Regex("""\s*\((track|disc|disk|cd)\s*\d+[^)]*\)""", RegexOption.IGNORE_CASE), "")
            .trim().lowercase()

        private const val PACK_PEEK = 500
        private val IMAGE_EXTENSIONS = setOf("png", "jpg", "jpeg", "webp", "gif", "bmp", "heic", "heif")
        /** Extensões usadas por vários consoles de disco: precisam de pasta com o nome do console. */
        private val DISC_EXTENSIONS = setOf("cue", "chd", "iso", "bin", "img", "cso", "pbp", "gdi", "cdi", "m3u", "ccd", "mds")
        private const val MAX_DEPTH = 6

        /** Pastas do sistema que não têm ROMs (e algumas o Android 11 nem deixa ler). */
        private val SKIPPED_FOLDERS = setOf("android", "dcim", "pictures", "movies", "music", "notifications", "ringtones", "alarms", "podcasts", "screenshots")
    }
}
