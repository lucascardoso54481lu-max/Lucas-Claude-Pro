package com.lucas.lpps3.feature.library.di

import android.content.Context
import androidx.room.Room
import com.lucas.lpps3.feature.library.DaoGameStore
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.feature.library.data.GameDao
import com.lucas.lpps3.feature.library.data.LibraryDatabase
import com.lucas.lpps3.feature.library.saf.RomFolderStore
import com.lucas.lpps3.feature.library.scan.LibraryScanner
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object LibraryModule {

    @Provides @Singleton
    fun provideDatabase(@ApplicationContext context: Context): LibraryDatabase =
        Room.databaseBuilder(context, LibraryDatabase::class.java, "library.db")
            .addMigrations(LibraryDatabase.MIGRATION_1_2)
            .build()

    @Provides
    fun provideGameDao(db: LibraryDatabase): GameDao = db.games()

    @Provides @Singleton
    fun provideRomFolderStore(@ApplicationContext context: Context): RomFolderStore = RomFolderStore(context)

    @Provides @Singleton
    fun provideLibraryRepository(
        @ApplicationContext context: Context,
        dao: GameDao,
        folderStore: RomFolderStore,
    ): LibraryRepository = LibraryRepository(
        context, dao, folderStore, LibraryScanner(DaoGameStore(dao)),
        // Capas: imagens da pasta Download do celular (usa o acesso aos arquivos que já existe).
        com.lucas.lpps3.feature.library.covers.CoverService(dao) {
            listOf(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS))
        },
        com.lucas.lpps3.feature.library.files.PackExtractor(java.io.File(context.filesDir, "packs")),
        com.lucas.lpps3.feature.library.scan.ScanLogStore(java.io.File(context.filesDir, "scan-log")),
    )
}
