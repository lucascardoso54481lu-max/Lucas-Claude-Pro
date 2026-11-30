package com.lucas.lpps3.feature.emulators.download

import java.io.File
import java.io.IOException
import java.net.URI
import java.security.MessageDigest
import java.util.zip.ZipFile

/** Conferências antes de usar qualquer arquivo baixado. */
object Verify {
    private val officialHosts = setOf("buildbot.libretro.com", "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com")

    /** Só HTTPS de domínios oficiais conhecidos. */
    fun isOfficialUrl(url: String): Boolean {
        val uri = runCatching { URI(url) }.getOrNull() ?: return false
        return uri.scheme == "https" && uri.host in officialHosts
    }

    fun sha256(file: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buf = ByteArray(64 * 1024)
            while (true) {
                val n = input.read(buf)
                if (n < 0) break
                md.update(buf, 0, n)
            }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    /** ELF de 64 bits, little-endian, máquina AArch64 (183): o que o Mi 9T Pro executa. */
    fun isArm64Elf(header: ByteArray): Boolean {
        if (header.size < 20) return false
        val magic = header[0] == 0x7F.toByte() && header[1] == 'E'.code.toByte() && header[2] == 'L'.code.toByte() && header[3] == 'F'.code.toByte()
        val is64 = header[4] == 2.toByte()
        val little = header[5] == 1.toByte()
        val machine = (header[18].toInt() and 0xFF) or ((header[19].toInt() and 0xFF) shl 8)
        return magic && is64 && little && machine == 183
    }

    /** Tira o único .so do zip do núcleo (o ZipFile confere o CRC) e confirma que é ARM64. */
    fun extractSingleSo(zip: File, dest: File): Result<File> = runCatching {
        ZipFile(zip).use { z ->
            val entry = z.entries().asSequence().singleOrNull { !it.isDirectory && it.name.endsWith(".so") }
                ?: throw IOException("O pacote não tem o núcleo esperado.")
            val tmp = File(dest.parentFile, dest.name + ".tmp")
            z.getInputStream(entry).use { input -> tmp.outputStream().use { input.copyTo(it) } }
            val header = tmp.inputStream().use { it.readNBytesCompat(64) }
            if (!isArm64Elf(header)) {
                tmp.delete()
                throw IOException("O núcleo não é para este celular (ARM64).")
            }
            if (dest.exists()) dest.delete()
            if (!tmp.renameTo(dest)) throw IOException("Não consegui salvar o núcleo.")
            dest
        }
    }

    private fun java.io.InputStream.readNBytesCompat(n: Int): ByteArray {
        val buf = ByteArray(n)
        var read = 0
        while (read < n) {
            val r = read(buf, read, n - read)
            if (r < 0) break
            read += r
        }
        return buf.copyOf(read)
    }
}
