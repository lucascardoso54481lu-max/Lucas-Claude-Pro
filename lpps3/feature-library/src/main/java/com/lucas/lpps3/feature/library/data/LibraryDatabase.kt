package com.lucas.lpps3.feature.library.data

import androidx.room.Database
import androidx.room.RoomDatabase
import androidx.room.TypeConverters

@Database(entities = [GameEntity::class], version = 2, exportSchema = true)
@TypeConverters(Converters::class)
abstract class LibraryDatabase : RoomDatabase() {
    abstract fun games(): GameDao

    companion object {
        /** v2: capa achada pelo nome. Só adiciona a coluna; nada é apagado. */
        val MIGRATION_1_2 = object : androidx.room.migration.Migration(1, 2) {
            override fun migrate(db: androidx.sqlite.db.SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE games ADD COLUMN matchedCoverUrl TEXT")
            }
        }
    }
}
