package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import java.io.File

/**
 * Imagem no celular que pode ser capa: caminho (ou link content:// da pasta escolhida), nome sem extensão
 * e o console da pasta (se a pasta tiver nome de console).
 */
data class LocalImage(val path: String, val baseName: String, val system: GameSystem?, val stamp: Long = 0)

/** Capas das pastas do celular (Download e subpastas), casadas pelo nome do jogo. Nada da internet. */
object LocalCovers {
    /** Tipos de imagem aceitos (o GIF mostra o primeiro quadro). */
    val IMAGE_EXTENSIONS = setOf("png", "jpg", "jpeg", "webp", "gif", "bmp", "heic", "heif")
    private const val MAX_DEPTH = 6
    private val SKIPPED = setOf("android", "dcim", "screenshots", "movies", "music", "notifications", "ringtones", "alarms", "podcasts")

    fun scan(roots: List<File>): List<LocalImage> {
        val out = mutableListOf<LocalImage>()
        fun walk(dir: File, depth: Int, system: GameSystem?) {
            for (f in dir.listFiles().orEmpty()) {
                if (f.name.startsWith(".")) continue
                if (f.isDirectory) {
                    if (depth < MAX_DEPTH && f.name.lowercase() !in SKIPPED) walk(f, depth + 1, GameSystem.byAlias(f.name) ?: system)
                } else if (f.extension.lowercase() in IMAGE_EXTENSIONS) {
                    out += LocalImage(f.absolutePath, f.nameWithoutExtension, system, f.length() * 31 + f.lastModified())
                }
            }
        }
        roots.filter { it.isDirectory }.forEach { walk(it, 0, null) }
        return out
    }

    /** Mesma busca numa pasta escolhida pelo seletor do Android (SAF). */
    fun scan(tree: com.lucas.lpps3.feature.library.scan.RomTree, rootId: String): List<LocalImage> {
        val out = mutableListOf<LocalImage>()
        fun walk(dirId: String, depth: Int, system: GameSystem?) {
            for (e in tree.children(dirId)) {
                if (e.name.startsWith(".")) continue
                if (e.isDirectory) {
                    if (depth < MAX_DEPTH && e.name.lowercase() !in SKIPPED) walk(e.id, depth + 1, GameSystem.byAlias(e.name) ?: system)
                } else if (e.name.substringAfterLast('.', "").lowercase() in IMAGE_EXTENSIONS) {
                    out += LocalImage(e.uri, e.name.substringBeforeLast('.'), system, e.size * 31 + e.lastModified)
                }
            }
        }
        walk(rootId, 0, null)
        return out
    }

    /**
     * Para cada jogo (nome do arquivo, console), a imagem com o nome mais parecido (regras do [CoverMatcher]).
     * Imagens numa pasta do mesmo console têm prioridade; depois, as soltas. Null = sem imagem.
     */
    fun match(games: List<Pair<String, GameSystem>>, images: List<LocalImage>): List<LocalImage?> {
        val loose = images.filter { it.system == null }
        val looseIndex = CoverMatcher.prepare(loose.map { it.baseName })
        val bySystem = images.filter { it.system != null }.groupBy { it.system }
        val systemIndex = bySystem.mapValues { (_, list) -> CoverMatcher.prepare(list.map { it.baseName }) }
        return games.map { (fileName, system) ->
            val own = bySystem[system]
            val fromFolder = own?.let { list -> CoverMatcher.match(fileName, systemIndex.getValue(system))?.let { n -> list.first { it.baseName == n } } }
            fromFolder ?: CoverMatcher.match(fileName, looseIndex)?.let { n -> loose.first { it.baseName == n } }
        }
    }
}
