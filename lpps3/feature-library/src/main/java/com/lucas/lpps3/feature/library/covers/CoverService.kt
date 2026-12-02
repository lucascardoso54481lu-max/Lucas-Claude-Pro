package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.data.GameDao
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

data class CoverReport(val found: Int, val missing: Int, val unavailableSystems: Int, val titleScreens: Int = 0)

/**
 * Procura a capa de cada jogo pelo nome e grava no banco: primeiro a capa da caixa;
 * sem caixa no catálogo, a tela de título oficial. Não mexe nas capas escolhidas pelo usuário.
 */
class CoverService(private val dao: GameDao, private val index: ThumbnailIndex, private val stateDir: java.io.File? = null) {

    /** [all] = procura de novo também os que não foram achados antes. */
    suspend fun matchCovers(all: Boolean = false): CoverReport = withContext(Dispatchers.IO) {
        // Regras de busca novas: procura de novo uma vez os jogos que ficaram sem capa antes.
        val versionFile = stateDir?.let { java.io.File(it, "cover-matcher-version") }
        val outdated = versionFile != null && versionFile.takeIf { it.exists() }?.readText() != MATCHER_VERSION
        val retryAll = all || outdated
        val games = dao.snapshot().filter { it.customCoverUri == null && (retryAll || it.matchedCoverUrl.isNullOrEmpty()) && (retryAll || it.matchedCoverUrl == null) }
        var found = 0
        var missing = 0
        var titles = 0
        var unavailable = 0
        games.groupBy { it.system }.forEach { (system, list) ->
            val repo = CoverUrls.repo(system)
            val boxarts = index.names(repo)?.let(CoverMatcher::prepare)
            if (boxarts == null) {
                unavailable++
                return@forEach
            }
            val notFound = mutableListOf<com.lucas.lpps3.feature.library.data.GameEntity>()
            list.forEach { game ->
                val name = CoverMatcher.match(game.fileName, boxarts)
                if (name != null) {
                    dao.setMatchedCover(game.uri, CoverUrls.boxartByName(system, name))
                    found++
                } else {
                    notFound += game
                }
            }
            if (notFound.isEmpty()) return@forEach
            // Só pede a lista de telas de título se algum jogo ficou sem capa (poupa a API do GitHub).
            val titleIndex = index.names(repo, ThumbnailIndex.TITLES)?.let(CoverMatcher::prepare)
            notFound.forEach { game ->
                val name = titleIndex?.let { CoverMatcher.match(game.fileName, it) }
                if (name != null) {
                    dao.setMatchedCover(game.uri, CoverUrls.byName(system, ThumbnailIndex.TITLES, name))
                    titles++
                } else {
                    dao.setMatchedCover(game.uri, "")
                    missing++
                }
            }
        }
        if (versionFile != null && unavailable == 0) {
            versionFile.parentFile?.mkdirs()
            versionFile.writeText(MATCHER_VERSION)
        }
        CoverReport(found, missing, unavailable, titles)
    }

    private companion object {
        /** Mude quando as regras do CoverMatcher mudarem. */
        const val MATCHER_VERSION = "2"
    }
}
