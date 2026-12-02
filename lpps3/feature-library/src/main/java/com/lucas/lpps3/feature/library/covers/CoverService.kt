package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.data.GameDao
import com.lucas.lpps3.feature.library.files.FileRomTree
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** [noAccess] = não deu para ler nenhuma pasta de imagens (sem o acesso aos arquivos). */
data class CoverReport(val found: Int, val missing: Int, val images: Int, val noAccess: Boolean = false)

/**
 * Capas a partir das imagens do celular (pasta Download e subpastas), casadas pelo nome do jogo.
 * Nada da internet. Não mexe nas capas escolhidas pelo usuário. Roda a cada busca de jogos, então
 * uma imagem baixada depois vira capa sozinha.
 */
class CoverService(
    private val dao: GameDao,
    /** Imagens disponíveis agora (pasta escolhida ou Download); null = sem acesso a nenhuma pasta. */
    private val images: suspend () -> List<LocalImage>?,
) {
    suspend fun matchCovers(@Suppress("UNUSED_PARAMETER") all: Boolean = false): CoverReport = withContext(Dispatchers.IO) {
        val games = dao.snapshot().filter { it.customCoverUri == null }
        val images = runCatching { images() }.getOrNull() ?: return@withContext CoverReport(0, games.size, 0, noAccess = true)
        val matches = LocalCovers.match(games.map { it.fileName to it.system }, images)
        var found = 0
        games.zip(matches).forEach { (game, image) ->
            val uri = image?.let { if (it.path.startsWith("content:")) it.path else FileRomTree.uriOf(File(it.path)) } ?: ""
            if (image != null) found++
            if (game.matchedCoverUrl != uri) dao.setMatchedCover(game.uri, uri)
        }
        CoverReport(found, games.size - found, images.size)
    }
}
