package com.lucas.lpps3.feature.emulators.apps

import com.lucas.lpps3.feature.emulators.download.Downloader
import com.lucas.lpps3.feature.emulators.download.Progress
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import java.io.File
import java.util.concurrent.ConcurrentHashMap

sealed interface AppState {
    data object Unknown : AppState
    data class Available(val version: String, val size: Long?) : AppState
    data class Downloading(val progress: Progress?) : AppState
    data class Installed(val version: String?) : AppState
    data class UpdateAvailable(val installed: String?, val available: String, val size: Long?) : AppState
    data class Error(val message: String) : AppState
    data object Incompatible : AppState
    /** Fora do GitHub: abre a página oficial ou a Play Store. */
    data class External(val installed: String?) : AppState
}

/** Estado, download e instalação dos apps externos. */
class AppManager(
    private val cacheDir: File,
    private val installer: ApkInstaller,
    private val downloader: Downloader = Downloader(),
) {
    private val states = ConcurrentHashMap<String, AppState>()
    private val latest = ConcurrentHashMap<String, ReleaseAsset>()
    private val cancelled = ConcurrentHashMap.newKeySet<String>()
    private val _flow = MutableStateFlow<Map<String, AppState>>(emptyMap())
    val flow: StateFlow<Map<String, AppState>> = _flow.asStateFlow()

    /** Consulta as fontes oficiais (GitHub) e o que está instalado. */
    suspend fun refresh() = withContext(Dispatchers.IO) {
        AppCatalog.all.forEach { app ->
            val installed = installer.installedVersion(app.packageName)
            val state = when (val src = app.source) {
                is AppSource.GitHub -> {
                    val rel = GithubReleases.fetchLatest(src.repo, src.assetPattern)?.also { latest[app.id] = it }
                    when {
                        rel == null && installed != null -> AppState.Installed(installed)
                        rel == null -> AppState.Error("Não consegui consultar o GitHub agora.")
                        installed == null -> AppState.Available(rel.tag, rel.size)
                        GithubReleases.isNewer(rel.tag, installed) -> AppState.UpdateAvailable(installed, rel.tag, rel.size)
                        else -> AppState.Installed(installed)
                    }
                }
                is AppSource.Page, is AppSource.PlayStore -> AppState.External(installed)
            }
            if (states[app.id] !is AppState.Downloading) states[app.id] = state
        }
        publish()
    }

    /** Baixa e confere o APK; se estiver tudo certo, chama o instalador do Android. */
    suspend fun downloadAndInstall(id: String): String? = withContext(Dispatchers.IO) {
        val app = AppCatalog.byId(id) ?: return@withContext "App desconhecido."
        val rel = latest[id] ?: return@withContext "Atualize a lista antes de baixar."
        if (!installer.canInstall()) {
            installer.openPermissionSettings()
            return@withContext "Libere \"Instalar apps desconhecidos\" para o LPPS3 e toque em Baixar de novo."
        }
        cancelled.remove(id)
        set(id, AppState.Downloading(null))
        val file = File(cacheDir, "apks/${app.id}.apk")
        val result = downloader.download(rel.url, file, { set(id, AppState.Downloading(it)) }, { id in cancelled })
        result.exceptionOrNull()?.let {
            set(id, if (id in cancelled) AppState.Available(rel.tag, rel.size) else AppState.Error(it.message ?: "Falha no download."))
            return@withContext it.message
        }
        installer.check(file, app.packageName, rel.sha256)?.let { problem ->
            file.delete()
            set(id, if (problem.contains("Android mais novo")) AppState.Incompatible else AppState.Error(problem))
            return@withContext problem
        }
        runCatching { installer.install(file) }.onFailure {
            set(id, AppState.Error("O instalador do Android recusou: ${it.message}"))
            return@withContext "Não consegui abrir o instalador do Android."
        }
        set(id, AppState.Available(rel.tag, rel.size))
        null
    }

    fun cancel(id: String) {
        cancelled += id
    }

    private fun set(id: String, state: AppState) {
        states[id] = state
        publish()
    }

    private fun publish() {
        _flow.value = AppCatalog.all.associate { it.id to (states[it.id] ?: AppState.Unknown) }
    }
}
