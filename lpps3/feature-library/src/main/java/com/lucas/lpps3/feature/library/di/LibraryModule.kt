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
import kotlinx.coroutines.flow.first

@Module
@InstallIn(SingletonComponent::class)
object LibraryModule {

    @Provides @Singleton
    fun provideDatabase(@ApplicationContext context: Context): LibraryDatabase =
        Room.databaseBuilder(context, LibraryDatabase::class.java, "library.db")
            .addMigrations(LibraryDatabase.MIGRATION_1_2, LibraryDatabase.MIGRATION_2_3)
            .build()

    @Provides
    fun provideGameDao(db: LibraryDatabase): GameDao = db.games()

    @Provides @Singleton
    fun provideActiveProfile(): com.lucas.lpps3.core.profile.ActiveProfile = com.lucas.lpps3.core.profile.ActiveProfile()

    @Provides @Singleton
    fun provideProfileRegistry(
        @ApplicationContext context: Context,
        active: com.lucas.lpps3.core.profile.ActiveProfile,
    ): com.lucas.lpps3.core.profile.ProfileRegistry =
        com.lucas.lpps3.core.profile.ProfileRegistry(
            androidx.datastore.preferences.core.PreferenceDataStoreFactory.create {
                java.io.File(context.filesDir, "datastore/profiles.preferences_pb")
            },
            active,
        )

    @Provides @Singleton
    fun provideRomFolderStore(@ApplicationContext context: Context): RomFolderStore = RomFolderStore(context)

    @Provides @Singleton
    fun provideLibraryRepository(
        @ApplicationContext context: Context,
        dao: GameDao,
        folderStore: RomFolderStore,
        active: com.lucas.lpps3.core.profile.ActiveProfile,
    ): LibraryRepository = LibraryRepository(
        context, dao, folderStore, LibraryScanner(DaoGameStore(dao)),
        // Capas: imagens da pasta escolhida em "Pasta de capas"; sem escolha, da pasta Download.
        com.lucas.lpps3.feature.library.covers.CoverService(dao) {
            val chosen = folderStore.coverUri.first()
            if (chosen != null) {
                if (!folderStore.hasPermission(chosen)) null
                else com.lucas.lpps3.feature.library.covers.LocalCovers.scan(
                    com.lucas.lpps3.feature.library.saf.SafRomTree(context, chosen),
                    android.provider.DocumentsContract.getTreeDocumentId(chosen),
                )
            } else {
                listOf(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS))
                    .filter { it.isDirectory && it.canRead() }
                    .takeIf { it.isNotEmpty() }
                    ?.let { roots -> com.lucas.lpps3.feature.library.covers.LocalCovers.scan(roots) }
            }
        },
        com.lucas.lpps3.feature.library.files.PackExtractor(java.io.File(context.filesDir, "packs")),
        com.lucas.lpps3.feature.library.scan.ScanLogStore(java.io.File(context.filesDir, "scan-log")),
        active.id,
    )
}
