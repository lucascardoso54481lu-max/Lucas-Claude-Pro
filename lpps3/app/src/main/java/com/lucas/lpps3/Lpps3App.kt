package com.lucas.lpps3

import android.app.Application
import androidx.hilt.work.HiltWorkerFactory
import androidx.work.Configuration
import com.lucas.lpps3.feature.library.work.RescanWorker
import dagger.hilt.android.HiltAndroidApp
import javax.inject.Inject
import kotlinx.coroutines.flow.first

@HiltAndroidApp
class Lpps3App : Application(), Configuration.Provider {

    @Inject lateinit var workerFactory: HiltWorkerFactory
    @Inject lateinit var library: com.lucas.lpps3.feature.library.LibraryRepository
    @Inject lateinit var settings: com.lucas.lpps3.feature.settings.SettingsStore
    @Inject lateinit var profiles: com.lucas.lpps3.core.profile.ProfileRegistry

    override val workManagerConfiguration: Configuration
        get() = Configuration.Builder().setWorkerFactory(workerFactory).build()

    override fun onCreate() {
        super.onCreate()
        // Volta para o último perfil usado antes de qualquer tela ler configurações (arquivo pequeno, rápido).
        kotlinx.coroutines.runBlocking { runCatching { profiles.load() } }
        // Reescaneia a pasta de ROMs ao abrir e a cada 12 h.
        RescanWorker.schedule(this)
    }

}
