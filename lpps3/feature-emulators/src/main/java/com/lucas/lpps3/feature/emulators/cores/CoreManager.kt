package com.lucas.lpps3.feature.emulators.cores

import com.lucas.lpps3.feature.emulators.download.Downloader
import com.lucas.lpps3.feature.emulators.download.Progress
import com.lucas.lpps3.feature.emulators.download.Verify
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ConcurrentHashMap

sealed interface CoreState {
    data object NotInstalled : CoreState
    data class Downloading(val progress: Progress?) : CoreState
    data class Installed(val version: String?) : CoreState
    data class UpdateAvailable(val installed: String?, val available: String) : CoreState
    data class Error(val message: String) : CoreState
}

/** Versão (Last-Modified) e tamanho do arquivo no servidor. */
data class RemoteInfo(val lastModified: String?, val size: Long?)

fun interface CoreFetcher {
    fun fetch(url: String, dest: File, onProgress: (Progress) -> Unit, isCancelled: () -> Boolean): Result<File>
}

fun interface CoreRemote {
    fun info(url: String): RemoteInfo
}

/** Busca no servidor oficial com HEAD (sem baixar o arquivo). */
class HttpCoreRemote : CoreRemote {
    override fun info(url: String): RemoteInfo = runCatching {
        val c = (URL(url).openConnection() as HttpURLConnection).apply {
            requestMethod = "HEAD"
            connectTimeout = 10_000
            readTimeout = 10_000
            setRequestProperty("User-Agent", "LPPS3")
        }
        try {
            RemoteInfo(c.getHeaderField("Last-Modified"), c.contentLengthLong.takeIf { it > 0 })
        } finally {
            c.disconnect()
        }
    }.getOrDefault(RemoteInfo(null, null))
}

/**
 * Núcleos instalados em [dir] (memória do app). Cada núcleo: `<id>_libretro_android.so`
 * e `<id>.version` com o Last-Modified de quando foi baixado.
 */
class CoreManager(
    private val dir: File,
    private val fetcher: CoreFetcher = CoreFetcher { url, dest, p, c -> Downloader().download(url, dest, p, c) },
    private val remote: CoreRemote = HttpCoreRemote(),
) {
    private val transient = ConcurrentHashMap<String, CoreState>()
    private val cancelled = ConcurrentHashMap.newKeySet<String>()
    private val _states = MutableStateFlow<Map<String, CoreState>>(emptyMap())
    val states: StateFlow<Map<String, CoreState>> = _states.asStateFlow()

    init {
        dir.mkdirs()
        publish()
    }

    fun corePath(id: String): File? {
        val def = CoreCatalog.byId(id) ?: return null
        return File(dir, def.fileName).takeIf { it.exists() }
    }

    fun state(id: String): CoreState = transient[id] ?: localState(id)

    private fun localState(id: String): CoreState =
        if (corePath(id) != null) CoreState.Installed(versionFile(id).takeIf { it.exists() }?.readText()) else CoreState.NotInstalled

    private fun versionFile(id: String) = File(dir, "$id.version")

    suspend fun install(id: String): Result<File> = withContext(Dispatchers.IO) {
        val def = CoreCatalog.byId(id) ?: return@withContext Result.failure(IOException("Núcleo desconhecido."))
        if (!Verify.isOfficialUrl(def.url)) return@withContext Result.failure(IOException("Fonte não oficial."))
        cancelled.remove(id)
        set(id, CoreState.Downloading(null))
        val info = remote.info(def.url)
        val zip = File(dir, "downloads/$id.zip").also { it.parentFile?.mkdirs() }
        val result = fetcher.fetch(def.url, zip, { set(id, CoreState.Downloading(it)) }, { id in cancelled })
            .mapCatching { Verify.extractSingleSo(it, File(dir, def.fileName)).getOrThrow() }
        result.onSuccess {
            zip.delete()
            versionFile(id).writeText(info.lastModified ?: "")
            transient.remove(id)
            publish()
        }.onFailure { e ->
            if (id in cancelled) transient.remove(id) else transient[id] = CoreState.Error(e.message ?: "Falha no download.")
            publish()
        }
        result
    }

    fun cancel(id: String) {
        cancelled += id
    }

    /** Compara o Last-Modified salvo com o do servidor. */
    suspend fun checkUpdates() = withContext(Dispatchers.IO) {
        CoreCatalog.all.forEach { def ->
            if (corePath(def.id) == null) return@forEach
            val installed = versionFile(def.id).takeIf { it.exists() }?.readText()?.ifEmpty { null }
            val available = remote.info(def.url).lastModified ?: return@forEach
            if (installed != available) transient[def.id] = CoreState.UpdateAvailable(installed, available) else transient.remove(def.id)
        }
        publish()
    }

    suspend fun update(id: String) = install(id)

    fun remove(id: String) {
        CoreCatalog.byId(id)?.let { File(dir, it.fileName).delete() }
        versionFile(id).delete()
        transient.remove(id)
        publish()
    }

    /** Tamanho do download (do servidor), para mostrar antes de baixar. */
    suspend fun downloadSize(id: String): Long? = withContext(Dispatchers.IO) {
        CoreCatalog.byId(id)?.let { remote.info(it.url).size }
    }

    private fun set(id: String, state: CoreState) {
        transient[id] = state
        publish()
    }

    private fun publish() {
        _states.value = CoreCatalog.all.associate { it.id to state(it.id) }
    }
}
