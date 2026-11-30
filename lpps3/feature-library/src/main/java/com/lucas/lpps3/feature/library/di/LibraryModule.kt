package com.lucas.lpps3.feature.library.di

import android.content.Context
import androidx.room.Room
import com.lucas.lpps3.feature.library.data.GameDao
import com.lucas.lpps3.feature.library.data.LibraryDatabase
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
        Room.databaseBuilder(context, LibraryDatabase::class.java, "library.db").build()

    @Provides
    fun provideGameDao(db: LibraryDatabase): GameDao = db.games()
}
