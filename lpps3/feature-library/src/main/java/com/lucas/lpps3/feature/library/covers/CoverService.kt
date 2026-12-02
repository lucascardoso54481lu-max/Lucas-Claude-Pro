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
class CoverService(private val dao: GameDao, private val imageRoots: () -> List<File>) {

    suspend fun matchCovers(@Suppress("UNUSED_PARAMETER") all: Boolean = false): CoverReport = withContext(Dispatchers.IO) {
        val roots = imageRoots().filter { it.isDirectory && it.canRead() }
        val games = dao.snapshot().filter { it.customCoverUri == null }
        if (roots.isEmpty()) return@withContext CoverReport(0, games.size, 0, noAccess = true)
        val images = LocalCovers.scan(roots)
        val matches = LocalCovers.match(games.map { it.fileName to it.system }, images)
        var found = 0
        games.zip(matches).forEach { (game, image) ->
            val uri = image?.let { FileRomTree.uriOf(File(it.path)) } ?: ""
            if (image != null) found++
            if (game.matchedCoverUrl != uri) dao.setMatchedCover(game.uri, uri)
        }
        CoverReport(found, games.size - found, images.size)
    }
}
