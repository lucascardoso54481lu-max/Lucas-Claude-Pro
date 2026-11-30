package com.lucas.lpps3.di

import android.content.Context
import com.lucas.lpps3.core.ui.sound.SoundPlayer
import com.lucas.lpps3.core.ui.sound.UiSoundSink
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides @Singleton
    fun provideSoundPlayer(@ApplicationContext context: Context): SoundPlayer = SoundPlayer(context)

    @Provides
    fun provideUiSoundSink(player: SoundPlayer): UiSoundSink = player
}
