package com.lucas.lpps3

import android.app.Application
import androidx.hilt.work.HiltWorkerFactory
import androidx.work.Configuration
import coil.ImageLoader
import coil.ImageLoaderFactory
import coil.disk.DiskCache
import coil.memory.MemoryCache
import com.lucas.lpps3.feature.library.work.RescanWorker
import dagger.hilt.android.HiltAndroidApp
import javax.inject.Inject
import kotlinx.coroutines.flow.first

@HiltAndroidApp
class Lpps3App : Application(), ImageLoaderFactory, Configuration.Provider {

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
        // Capas desligadas (padrão): a busca de jogos não carrega as listas de capas na memória.
        library.coversEnabled = { settings.settings.first().showCovers }
        // Reescaneia a pasta de ROMs ao abrir e a cada 12 h.
        RescanWorker.schedule(this)
    }

    /** Capas em cache com limite de 200 MB (não lota o armazenamento). */
    override fun newImageLoader(): ImageLoader =
        ImageLoader.Builder(this)
            .memoryCache { MemoryCache.Builder(this).maxSizePercent(0.10).build() }
            .diskCache {
                DiskCache.Builder()
                    .directory(cacheDir.resolve("covers"))
                    .maxSizeBytes(COVER_CACHE_BYTES)
                    .build()
            }
            .crossfade(true)
            .build()

    /** O Android pediu memória (ou a launcher foi para o fundo): solta o cache de imagens. */
    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (level >= android.content.ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN) {
            runCatching { coil.Coil.imageLoader(this).memoryCache?.clear() }
        }
    }

    private companion object {
        const val COVER_CACHE_BYTES = 200L * 1024 * 1024
    }
}
