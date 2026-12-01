package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.data.GameDao
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

data class CoverReport(val found: Int, val missing: Int, val unavailableSystems: Int)

/** Procura a capa de cada jogo pelo nome e grava no banco. Não mexe nas capas escolhidas pelo usuário. */
class CoverService(private val dao: GameDao, private val index: ThumbnailIndex) {

    /** [all] = procura de novo também os que não foram achados antes. */
    suspend fun matchCovers(all: Boolean = false): CoverReport = withContext(Dispatchers.IO) {
        val games = dao.snapshot().filter { it.customCoverUri == null && (all || it.matchedCoverUrl == null) }
        var found = 0
        var missing = 0
        var unavailable = 0
        games.groupBy { it.system }.forEach { (system, list) ->
            val names = index.names(CoverUrls.repo(system))
            if (names == null) {
                unavailable++
                return@forEach
            }
            list.forEach { game ->
                val name = CoverMatcher.match(game.fileName, names)
                dao.setMatchedCover(game.uri, name?.let { CoverUrls.boxartByName(system, it) } ?: "")
                if (name != null) found++ else missing++
            }
        }
        CoverReport(found, missing, unavailable)
    }
}
