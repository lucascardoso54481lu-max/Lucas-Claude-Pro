package com.lucas.lpps3.core.input.di

import android.content.Context
import android.os.SystemClock
import com.lucas.lpps3.core.input.AndroidGamepadSource
import com.lucas.lpps3.core.input.DataStoreInputSettingsStore
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.InputRouter
import com.lucas.lpps3.core.input.DataStoreProfileStore
import com.lucas.lpps3.core.input.InputSettingsStore
import com.lucas.lpps3.core.input.KeyCapture
import com.lucas.lpps3.core.input.ProfileStore
import com.lucas.lpps3.core.input.inputDataStore
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob

@Module
@InstallIn(SingletonComponent::class)
object InputModule {

    @Provides @Singleton
    fun provideProfileStore(@ApplicationContext context: Context): ProfileStore =
        DataStoreProfileStore(context.inputDataStore)

    @Provides @Singleton
    fun provideInputSettingsStore(@ApplicationContext context: Context, active: com.lucas.lpps3.core.profile.ActiveProfile): InputSettingsStore =
        DataStoreInputSettingsStore(context.inputDataStore, active.id)

    @Provides @Singleton
    fun provideAnalogSettings(@ApplicationContext context: Context, active: com.lucas.lpps3.core.profile.ActiveProfile): com.lucas.lpps3.core.input.analog.AnalogSettingsStore =
        com.lucas.lpps3.core.input.analog.AnalogSettingsStore(context.inputDataStore, active.id)

    @Provides @Singleton
    fun provideAnalogLog(@ApplicationContext context: Context): com.lucas.lpps3.core.input.analog.AnalogLog =
        com.lucas.lpps3.core.input.analog.AnalogLog(java.io.File(context.filesDir, "analog"))

    @Provides @Singleton
    fun provideGamepadManager(@ApplicationContext context: Context): GamepadManager =
        GamepadManager(AndroidGamepadSource(context))

    @Provides @Singleton
    fun provideInputRouter(
        manager: GamepadManager,
        profiles: ProfileStore,
        settings: InputSettingsStore,
    ): InputRouter = InputRouter(
        manager = manager,
        profiles = profiles,
        settings = settings,
        scope = CoroutineScope(SupervisorJob() + Dispatchers.Default),
        clock = SystemClock::uptimeMillis,
    )

    @Provides
    fun provideKeyCapture(router: InputRouter): KeyCapture = router
}
