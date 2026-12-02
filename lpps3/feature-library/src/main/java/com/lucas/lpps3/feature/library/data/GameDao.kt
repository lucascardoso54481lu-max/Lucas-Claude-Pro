package com.lucas.lpps3.feature.library.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import com.lucas.lpps3.feature.library.domain.GameSystem
import kotlinx.coroutines.flow.Flow

@Dao
interface GameDao {
    @Query("SELECT * FROM games ORDER BY sortTitle")
    fun observeAll(): Flow<List<GameEntity>>

    @Query("SELECT * FROM games WHERE system = :system ORDER BY sortTitle")
    fun observeBySystem(system: GameSystem): Flow<List<GameEntity>>

    @Query("SELECT * FROM games WHERE favorite = 1 ORDER BY sortTitle")
    fun observeFavorites(): Flow<List<GameEntity>>

    @Query("SELECT * FROM games WHERE lastPlayedAt IS NOT NULL ORDER BY lastPlayedAt DESC LIMIT :limit")
    fun observeRecent(limit: Int = 30): Flow<List<GameEntity>>

    @Query("SELECT * FROM games WHERE uri = :uri")
    suspend fun byUri(uri: String): GameEntity?

    @Query("SELECT * FROM games")
    suspend fun snapshot(): List<GameEntity>

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertIgnore(games: List<GameEntity>)

    @Query(
        "UPDATE games SET fileName = :fileName, title = :title, sortTitle = :sortTitle, size = :size, " +
            "lastModified = :lastModified, realPath = :realPath, system = :system WHERE uri = :uri",
    )
    suspend fun updateFileInfo(
        uri: String, system: GameSystem, fileName: String, title: String, sortTitle: String,
        size: Long, lastModified: Long, realPath: String?,
    )

    /** Insere novos e, nos existentes, atualiza só dados do arquivo (mantém favorito, tempo, capa). */
    @Transaction
    suspend fun upsertKeepingUserData(games: List<GameEntity>) {
        insertIgnore(games)
        games.forEach {
            updateFileInfo(it.uri, it.system, it.fileName, it.title, it.sortTitle, it.size, it.lastModified, it.realPath)
        }
    }

    @Query("DELETE FROM games WHERE uri IN (:uris)")
    suspend fun deleteByUris(uris: List<String>)

    @Query("UPDATE games SET favorite = :value WHERE uri = :uri")
    suspend fun setFavorite(uri: String, value: Boolean)

    @Query("UPDATE games SET lastPlayedAt = :at, playTimeMs = playTimeMs + :addedMs WHERE uri = :uri")
    suspend fun recordPlay(uri: String, at: Long, addedMs: Long)

    @Query("UPDATE games SET customCoverUri = :cover WHERE uri = :uri")
    suspend fun setCustomCover(uri: String, cover: String?)

    @Query(
        "UPDATE games SET favorite = :favorite, playTimeMs = :playTimeMs, lastPlayedAt = :lastPlayedAt, " +
            "emulatorOverride = :emulatorOverride, customCoverUri = :customCover WHERE uri = :uri",
    )
    suspend fun applyUserData(
        uri: String, favorite: Boolean, playTimeMs: Long, lastPlayedAt: Long?, emulatorOverride: String?, customCover: String?,
    )

    @Query("UPDATE games SET matchedCoverUrl = :url WHERE uri = :uri")
    suspend fun setMatchedCover(uri: String, url: String?)

    // ---- Dados por perfil (perfis que não são o primeiro) ----------------------------------------

    @Query("SELECT * FROM profile_games WHERE profileId = :profileId")
    fun observeProfileData(profileId: String): Flow<List<ProfileGameData>>

    @Query("SELECT * FROM profile_games WHERE profileId = :profileId AND uri = :uri")
    suspend fun profileData(profileId: String, uri: String): ProfileGameData?

    @androidx.room.Insert(onConflict = androidx.room.OnConflictStrategy.REPLACE)
    suspend fun putProfileData(data: ProfileGameData)

    @Query("DELETE FROM profile_games WHERE profileId = :profileId")
    suspend fun deleteProfileData(profileId: String)

    @Query("UPDATE games SET emulatorOverride = :id WHERE uri = :uri")
    suspend fun setEmulatorOverride(uri: String, id: String?)
}
