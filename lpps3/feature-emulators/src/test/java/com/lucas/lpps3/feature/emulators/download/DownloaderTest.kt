package com.lucas.lpps3.feature.emulators.download

import org.junit.After
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.net.ServerSocket
import kotlin.concurrent.thread

class DownloaderTest {
    @get:Rule val tmp = TemporaryFolder()
    private val content = ByteArray(200_000) { (it % 251).toByte() }
    private lateinit var server: ServerSocket
    @Volatile private var lastRange: String? = null
    private val base get() = "http://127.0.0.1:${server.localPort}"

    /** Servidor HTTP mínimo: /file (com Range) e /missing (404). */
    @Before fun start() {
        server = ServerSocket(0)
        thread(isDaemon = true) {
            while (!server.isClosed) {
                val socket = runCatching { server.accept() }.getOrNull() ?: break
                thread(isDaemon = true) {
                    socket.use { s ->
                        val reader = s.getInputStream().bufferedReader()
                        val requestLine = reader.readLine() ?: return@use
                        var range: String? = null
                        while (true) {
                            val line = reader.readLine() ?: break
                            if (line.isEmpty()) break
                            if (line.startsWith("Range:", ignoreCase = true)) range = line.substringAfter(':').trim()
                        }
                        val out = s.getOutputStream()
                        if (requestLine.contains("/missing")) {
                            out.write("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".toByteArray())
                            return@use
                        }
                        lastRange = range
                        val from = range?.removePrefix("bytes=")?.substringBefore('-')?.toInt() ?: 0
                        if (from >= content.size) {
                            out.write("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".toByteArray())
                            return@use
                        }
                        val head = if (from > 0) {
                            "HTTP/1.1 206 Partial Content\r\nContent-Range: bytes $from-${content.size - 1}/${content.size}\r\n"
                        } else {
                            "HTTP/1.1 200 OK\r\n"
                        } + "Content-Length: ${content.size - from}\r\nConnection: close\r\n\r\n"
                        out.write(head.toByteArray())
                        runCatching { out.write(content, from, content.size - from); out.flush() }
                    }
                }
            }
        }
    }

    @After fun stop() = server.close()

    @Test fun downloadsWhole() {
        val dest = tmp.root.resolve("a.bin")
        val r = Downloader(allowPlainHttp = true).download("$base/file", dest, onProgress = {}, isCancelled = { false })
        assertTrue(r.isSuccess)
        assertArrayEquals(content, dest.readBytes())
    }

    @Test fun resumesFromPartial() {
        val dest = tmp.root.resolve("b.bin")
        dest.resolveSibling("b.bin.part").writeBytes(content.copyOf(80_000))
        val r = Downloader(allowPlainHttp = true).download("$base/file", dest, onProgress = {}, isCancelled = { false })
        assertTrue(r.isSuccess)
        assertEquals("bytes=80000-", lastRange)
        assertArrayEquals(content, dest.readBytes())
    }

    @Test fun cancelKeepsPartNotFinal() {
        val dest = tmp.root.resolve("c.bin")
        var calls = 0
        val r = Downloader(allowPlainHttp = true).download("$base/file", dest, onProgress = {}, isCancelled = { ++calls > 1 })
        assertTrue(r.isFailure)
        assertFalse(dest.exists())
        assertTrue(dest.resolveSibling("c.bin.part").exists())
    }

    @Test fun httpErrorFails() {
        val dest = tmp.root.resolve("d.bin")
        val r = Downloader(allowPlainHttp = true).download("$base/missing", dest, onProgress = {}, isCancelled = { false })
        assertTrue(r.isFailure)
        assertFalse(dest.exists())
    }

    @Test fun progressReportsTotal() {
        val dest = tmp.root.resolve("e.bin")
        var last: Progress? = null
        Downloader(allowPlainHttp = true).download("$base/file", dest, onProgress = { last = it }, isCancelled = { false })
        assertEquals(content.size.toLong(), last!!.total)
        assertEquals(content.size.toLong(), last!!.bytes)
        assertEquals(100, last!!.percent)
    }

    @Test fun plainHttpRefusedByDefault() =
        assertTrue(Downloader().download("$base/file", tmp.root.resolve("f.bin"), {}, { false }).isFailure)

    // Revisão etapa 8, importante 6: .part maior que o arquivo novo (versão trocada) → apaga e baixa de novo.
    @Test fun rangeNotSatisfiableRestartsClean() {
        val dest = tmp.root.resolve("g.bin")
        dest.resolveSibling("g.bin.part").writeBytes(ByteArray(content.size + 10))
        val first = Downloader(allowPlainHttp = true).download("$base/file", dest, {}, { false })
        val result = if (first.isSuccess) first else Downloader(allowPlainHttp = true).download("$base/file", dest, {}, { false })
        assertTrue(result.isSuccess)
        assertArrayEquals(content, dest.readBytes())
    }
}
