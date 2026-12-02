package com.lucas.lpps3.feature.library.data

import androidx.room.Entity

/**
 * Favorito, tempo jogado e último jogo de um perfil que não é o primeiro
 * (o primeiro perfil continua nas colunas de [GameEntity], então os dados antigos são dele).
 */
@Entity(tableName = "profile_games", primaryKeys = ["profileId", "uri"])
data class ProfileGameData(
    val profileId: String,
    val uri: String,
    val favorite: Boolean = false,
    val playTimeMs: Long = 0,
    val lastPlayedAt: Long? = null,
)

/** Junta a biblioteca (igual para todos) com os dados de um perfil. */
object ProfileOverlay {
    const val RECENT_LIMIT = 30

    fun apply(games: List<GameEntity>, data: List<ProfileGameData>): List<GameEntity> {
        val byUri = data.associateBy { it.uri }
        return games.map { g ->
            val d = byUri[g.uri]
            g.copy(favorite = d?.favorite ?: false, playTimeMs = d?.playTimeMs ?: 0, lastPlayedAt = d?.lastPlayedAt)
        }
    }

    fun favorites(view: List<GameEntity>) = view.filter { it.favorite }.sortedBy { it.sortTitle }
    fun recent(view: List<GameEntity>) = view.filter { it.lastPlayedAt != null }.sortedByDescending { it.lastPlayedAt }.take(RECENT_LIMIT)
}
