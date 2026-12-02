package com.lucas.lpps3.feature.library.files

import java.io.File
import java.io.InputStream
import java.security.MessageDigest
import java.util.zip.ZipInputStream

/**
 * Tira os jogos de um .zip com vários jogos para [root]/p-<hash>/ (uma vez por arquivo).
 * O original nunca é tocado. Extrai numa pasta temporária e só marca como pronto no fim:
 * extração pela metade nunca vira jogo.
 */
class PackExtractor(val root: File) {

    fun dirFor(key: String): File = File(root, "p-" + hash(key))

    /** Chaves dos pacotes já extraídos. */
    fun knownKeys(): Set<String> =
        root.listFiles().orEmpty().mapNotNull { d -> File(d, MARKER).takeIf { it.isFile }?.readText() }.toSet()

    fun extract(key: String, open: () -> InputStream?): Boolean {
        val dir = dirFor(key)
        val tmp = File(root, dir.name + ".tmp")
        tmp.deleteRecursively()
        if (!tmp.mkdirs()) return false
        val ok = runCatching {
            val input = open() ?: error("não abriu")
            val base = tmp.canonicalPath + File.separator
            ZipInputStream(input.buffered()).use { zip ->
                generateSequence { zip.nextEntry }.filterNot { it.isDirectory }.forEach { entry ->
                    val out = File(tmp, entry.name.trimStart('/', '\\'))
                    // Caminho que sai da pasta (../): ignora.
                    if (!out.canonicalPath.startsWith(base) || out.exists()) return@forEach
                    if (entry.size > 0 && tmp.usableSpace < entry.size + FREE_MARGIN) error("sem espaço")
                    out.parentFile?.mkdirs()
                    out.outputStream().use { zip.copyTo(it) }
                }
            }
            File(tmp, MARKER).writeText(key)
            dir.deleteRecursively()
            tmp.renameTo(dir) || error("não renomeou")
        }.isSuccess
        if (!ok) tmp.deleteRecursively()
        return ok
    }

    /** Apaga pacotes extraídos cujo .zip sumiu ou mudou. */
    fun removeExcept(keys: Set<String>) {
        root.listFiles().orEmpty().forEach { d ->
            val key = File(d, MARKER).takeIf { it.isFile }?.readText()
            if (key == null || key !in keys) d.deleteRecursively()
        }
    }

    private fun hash(key: String) = MessageDigest.getInstance("SHA-1").digest(key.toByteArray())
        .take(8).joinToString("") { "%02x".format(it) }

    companion object {
        const val MARKER = ".lpps3-pack"
        private const val FREE_MARGIN = 200L * 1024 * 1024
    }
}
