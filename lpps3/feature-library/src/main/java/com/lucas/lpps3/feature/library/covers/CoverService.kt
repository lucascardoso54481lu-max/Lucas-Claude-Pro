package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.data.GameDao
import com.lucas.lpps3.feature.library.files.FileRomTree
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** [noAccess] = não deu para ler nenhuma pasta de imagens (sem o acesso aos arquivos). */
data class CoverReport(val found: Int, val missing: Int, val images: Int, val noAccess: Boolean = false, val byReading: Int = 0)

/**
 * Capas a partir das imagens do celular (pasta Download e subpastas), casadas pelo nome do jogo.
 * Nada da internet. Não mexe nas capas escolhidas pelo usuário. Roda a cada busca de jogos, então
 * uma imagem baixada depois vira capa sozinha.
 */
class CoverService(
    private val dao: GameDao,
    /** Imagens disponíveis agora (pasta escolhida ou Download); null = sem acesso a nenhuma pasta. */
    private val images: suspend () -> List<LocalImage>?,
    /** Lê o texto das capas com nome sem sentido ("image (3).jpg") para achar o jogo. Null = só pelo nome. */
    private val reader: CoverReader? = null,
) {
    suspend fun matchCovers(@Suppress("UNUSED_PARAMETER") all: Boolean = false): CoverReport = withContext(Dispatchers.IO) {
        val games = dao.snapshot().filter { it.customCoverUri == null }
        val images = runCatching { images() }.getOrNull() ?: return@withContext CoverReport(0, games.size, 0, noAccess = true)
        val matches = LocalCovers.match(games.map { it.fileName to it.system }, images)
        val chosen = games.zip(matches).associate { (g, img) -> g.uri to img }.toMutableMap()
        // Imagens que não casaram pelo nome: lê o texto da capa e procura o jogo entre os que ficaram sem capa.
        var byReading = 0
        if (reader != null) {
            val used = chosen.values.filterNotNull().map { it.path }.toSet()
            val pool = games.filter { chosen[it.uri] == null }.map { OcrGame(it.uri, it.fileName, it.system) }.toMutableList()
            try {
                for (img in images.filter { it.path !in used }) {
                    if (pool.isEmpty()) break
                    val text = runCatching { reader.read(img) }.getOrNull() ?: continue
                    val uri = CoverOcr.identify(text, pool) ?: continue
                    chosen[uri] = img
                    pool.removeAll { it.uri == uri }
                    byReading++
                }
            } finally {
                reader.close()
            }
        }
        var found = 0
        games.forEach { game ->
            val image = chosen[game.uri]
            val uri = image?.let { if (it.path.startsWith("content:")) it.path else FileRomTree.uriOf(File(it.path)) } ?: ""
            if (image != null) found++
            if (game.matchedCoverUrl != uri) dao.setMatchedCover(game.uri, uri)
        }
        CoverReport(found, games.size - found, images.size, byReading = byReading)
    }
}
