package com.lucas.lpps3.core.input.di

import android.content.Context
import com.lucas.lpps3.core.input.DataStoreInputSettingsStore
import com.lucas.lpps3.core.input.DataStoreProfileStore
import com.lucas.lpps3.core.input.InputSettingsStore
import com.lucas.lpps3.core.input.ProfileStore
import com.lucas.lpps3.core.input.inputDataStore
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object InputModule {

    @Provides @Singleton
    fun provideProfileStore(@ApplicationContext context: Context): ProfileStore =
        DataStoreProfileStore(context.inputDataStore)

    @Provides @Singleton
    fun provideInputSettingsStore(@ApplicationContext context: Context): InputSettingsStore =
        DataStoreInputSettingsStore(context.inputDataStore)
}
