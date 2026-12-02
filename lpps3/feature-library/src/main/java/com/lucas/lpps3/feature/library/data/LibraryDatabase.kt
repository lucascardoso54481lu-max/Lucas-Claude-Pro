package com.lucas.lpps3.feature.library.data

import androidx.room.Database
import androidx.room.RoomDatabase
import androidx.room.TypeConverters

@Database(entities = [GameEntity::class, ProfileGameData::class], version = 3, exportSchema = true)
@TypeConverters(Converters::class)
abstract class LibraryDatabase : RoomDatabase() {
    abstract fun games(): GameDao

    companion object {
        /** v3: dados de cada perfil (favoritos, tempo jogado, recentes). Só cria a tabela; nada é apagado. */
        val MIGRATION_2_3 = object : androidx.room.migration.Migration(2, 3) {
            override fun migrate(db: androidx.sqlite.db.SupportSQLiteDatabase) {
                db.execSQL(
                    "CREATE TABLE IF NOT EXISTS `profile_games` (`profileId` TEXT NOT NULL, `uri` TEXT NOT NULL, " +
                        "`favorite` INTEGER NOT NULL, `playTimeMs` INTEGER NOT NULL, `lastPlayedAt` INTEGER, PRIMARY KEY(`profileId`, `uri`))",
                )
            }
        }

        /** v2: capa achada pelo nome. Só adiciona a coluna; nada é apagado. */
        val MIGRATION_1_2 = object : androidx.room.migration.Migration(1, 2) {
            override fun migrate(db: androidx.sqlite.db.SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE games ADD COLUMN matchedCoverUrl TEXT")
            }
        }
    }
}
