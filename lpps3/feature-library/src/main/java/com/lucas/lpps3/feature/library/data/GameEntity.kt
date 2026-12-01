package com.lucas.lpps3.feature.library.data

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import androidx.room.TypeConverter
import com.lucas.lpps3.feature.library.domain.GameSystem

@Entity(
    tableName = "games",
    indices = [Index("system"), Index("sortTitle"), Index("favorite"), Index("lastPlayedAt")],
)
data class GameEntity(
    @PrimaryKey val uri: String,
    val system: GameSystem,
    val fileName: String,
    val title: String,
    val sortTitle: String,
    val size: Long,
    val lastModified: Long,
    /** Caminho real (/storage/...) quando dá para saber; o RetroArch precisa dele. */
    val realPath: String? = null,
    val favorite: Boolean = false,
    val lastPlayedAt: Long? = null,
    val playTimeMs: Long = 0,
    val customCoverUri: String? = null,
    val emulatorOverride: String? = null,
    /** Capa achada pelo nome do jogo ("" = procurada e não achada). */
    val matchedCoverUrl: String? = null,
)

class Converters {
    @TypeConverter fun systemToString(system: GameSystem): String = system.name
    @TypeConverter fun stringToSystem(name: String): GameSystem = GameSystem.valueOf(name)
}
