package com.lucas.lpps3.feature.emulators.download

import java.io.File
import java.io.IOException
import java.io.RandomAccessFile
import java.net.HttpURLConnection
import java.net.URL

data class Progress(val bytes: Long, val total: Long?, val bytesPerSecond: Long) {
    val percent: Int? get() = total?.takeIf { it > 0 }?.let { ((bytes * 100) / it).toInt().coerceIn(0, 100) }
}

class DownloadCancelled : IOException("Download cancelado")

/**
 * Baixa para `<destino>.part` e só renomeia no fim: um arquivo pela metade nunca é usado.
 * Se o `.part` existir, retoma com Range (quando o servidor aceita).
 */
class Downloader(private val allowPlainHttp: Boolean = false) {

    fun download(url: String, dest: File, onProgress: (Progress) -> Unit, isCancelled: () -> Boolean): Result<File> = runCatching {
        if (!allowPlainHttp) require(url.startsWith("https://")) { "Só downloads seguros (https)." }
        dest.parentFile?.mkdirs()
        val part = File(dest.parentFile, dest.name + ".part")
        var have = if (part.exists()) part.length() else 0L

        val conn = (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 15_000
            readTimeout = 30_000
            instanceFollowRedirects = true
            setRequestProperty("User-Agent", "LPPS3")
            if (have > 0) setRequestProperty("Range", "bytes=$have-")
        }
        try {
            val code = conn.responseCode
            if (code !in 200..299) throw IOException("O servidor respondeu $code.")
            if (code == HttpURLConnection.HTTP_OK && have > 0) {
                // Servidor ignorou o Range: começa do zero.
                have = 0
                part.delete()
            }
            val remaining = conn.contentLengthLong.takeIf { it >= 0 }
            val total = remaining?.let { it + have }

            RandomAccessFile(part, "rw").use { raf ->
                raf.seek(have)
                conn.inputStream.use { input ->
                    val buffer = ByteArray(BUFFER)
                    var done = have
                    val started = System.nanoTime()
                    var sinceStart = 0L
                    if (isCancelled()) throw DownloadCancelled()
                    while (true) {
                        val n = input.read(buffer)
                        if (n < 0) break
                        raf.write(buffer, 0, n)
                        done += n
                        sinceStart += n
                        val seconds = (System.nanoTime() - started) / 1e9
                        onProgress(Progress(done, total, if (seconds > 0) (sinceStart / seconds).toLong() else 0))
                        if (isCancelled()) throw DownloadCancelled()
                    }
                    if (total != null && done != total) throw IOException("Download incompleto.")
                    onProgress(Progress(done, total ?: done, 0))
                }
            }
            if (dest.exists()) dest.delete()
            if (!part.renameTo(dest)) throw IOException("Não consegui salvar o arquivo.")
            dest
        } finally {
            conn.disconnect()
        }
    }

    private companion object {
        const val BUFFER = 64 * 1024
    }
}
