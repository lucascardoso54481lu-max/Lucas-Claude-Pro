package com.lucas.lpps3.di

import android.content.Context
import android.os.SystemClock
import com.lucas.lpps3.core.ui.sound.SoundPlayer
import com.lucas.lpps3.feature.emulators.android.EmulatorRepository
import com.lucas.lpps3.feature.emulators.android.PrefsSessionStore
import com.lucas.lpps3.feature.emulators.launch.PlaySession
import com.lucas.lpps3.feature.emulators.launch.SessionStore
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.feature.library.saf.RomFolderStore
import com.lucas.lpps3.feature.settings.SettingsStore
import com.lucas.lpps3.feature.settings.settingsDataStore
import com.lucas.lpps3.launch.GameLauncher
import com.lucas.lpps3.launch.GameMode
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

    @Provides @Singleton
    fun provideBackupService(
        @ApplicationContext context: Context,
        library: LibraryRepository,
        settings: SettingsStore,
        inputSettings: com.lucas.lpps3.core.input.InputSettingsStore,
        emulators: EmulatorRepository,
    ): com.lucas.lpps3.backup.BackupService = com.lucas.lpps3.backup.BackupService(context, library, settings, inputSettings, emulators)

    @Provides @Singleton
    fun provideAppManager(@ApplicationContext context: Context): com.lucas.lpps3.feature.emulators.apps.AppManager =
        com.lucas.lpps3.feature.emulators.apps.AppManager(context.cacheDir, com.lucas.lpps3.feature.emulators.apps.ApkInstaller(context))

    @Provides @Singleton
    fun provideCoreManager(@ApplicationContext context: Context): com.lucas.lpps3.feature.emulators.cores.CoreManager =
        com.lucas.lpps3.feature.emulators.cores.CoreManager(java.io.File(context.filesDir, "cores"))

    @Provides @Singleton
    fun provideSettingsStore(@ApplicationContext context: Context, active: com.lucas.lpps3.core.profile.ActiveProfile): SettingsStore {
        // Cada perfil tem o próprio arquivo de configurações; o primeiro continua com o antigo.
        val stores = java.util.concurrent.ConcurrentHashMap<String, androidx.datastore.core.DataStore<androidx.datastore.preferences.core.Preferences>>()
        return SettingsStore(
            { id ->
                if (id == com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID) context.settingsDataStore
                else stores.getOrPut(id) {
                    androidx.datastore.preferences.core.PreferenceDataStoreFactory.create {
                        java.io.File(context.filesDir, "datastore/settings_$id.preferences_pb")
                    }
                }
            },
            active.id,
        )
    }

    @Provides @Singleton
    fun provideEmulatorRepository(@ApplicationContext context: Context, folderStore: RomFolderStore): EmulatorRepository =
        EmulatorRepository(context, folderStore)

    @Provides @Singleton
    fun provideGameLauncher(
        @ApplicationContext context: Context,
        emulators: EmulatorRepository,
        library: LibraryRepository,
        sessionStore: SessionStore,
        settings: SettingsStore,
        cores: com.lucas.lpps3.feature.emulators.cores.CoreManager,
        analog: com.lucas.lpps3.core.input.analog.AnalogSettingsStore,
        analogLog: com.lucas.lpps3.core.input.analog.AnalogLog,
    ): GameLauncher = GameLauncher(
        emulators,
        library,
        PlaySession(SystemClock::elapsedRealtime, sessionStore),
        System::currentTimeMillis,
        GameMode(context, settings),
        cores,
        analog,
        analogLog,
    )

    @Provides @Singleton
    fun provideSessionStore(@ApplicationContext context: Context): SessionStore = PrefsSessionStore(context)

    @Provides @Singleton
    fun provideWeatherService(@ApplicationContext context: Context, settings: SettingsStore): com.lucas.lpps3.weather.WeatherService =
        com.lucas.lpps3.weather.WeatherService(context, settings)

    @Provides
    fun provideAssistantTools(
        @ApplicationContext context: Context,
        library: com.lucas.lpps3.feature.library.LibraryRepository,
        weather: com.lucas.lpps3.weather.WeatherService,
        cores: com.lucas.lpps3.feature.emulators.cores.CoreManager,
        gamepads: com.lucas.lpps3.core.input.GamepadManager,
        profiles: com.lucas.lpps3.core.input.ProfileStore,
        analog: com.lucas.lpps3.core.input.analog.AnalogSettingsStore,
        analogLog: com.lucas.lpps3.core.input.analog.AnalogLog,
        inputSettings: com.lucas.lpps3.core.input.InputSettingsStore,
    ): com.lucas.lpps3.assistant.AppAssistantTools =
        com.lucas.lpps3.assistant.AppAssistantTools(context, library, weather, cores, gamepads, profiles, analog, analogLog, inputSettings)
}
