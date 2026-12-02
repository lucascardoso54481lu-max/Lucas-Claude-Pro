package com.lucas.lpps3.feature.library.files

import com.lucas.lpps3.feature.library.scan.RomTree
import com.lucas.lpps3.feature.library.scan.TreeEntry
import com.lucas.lpps3.feature.library.scan.TreeReadException
import java.io.File
import java.util.zip.ZipFile

/**
 * [RomTree] sobre pastas comuns (caminho real): a pasta Download, com "Acesso a todos os arquivos",
 * e os jogos tirados de pacotes .zip. O id é o caminho absoluto; o uri é file:///… (com %20 etc.).
 */
class FileRomTree : RomTree {

    override fun children(directoryId: String): List<TreeEntry> {
        val dir = File(directoryId)
        // Pasta sumiu ou sem permissão: aborta o escaneamento (não apaga nada).
        val files = dir.listFiles() ?: throw TreeReadException(directoryId, IllegalStateException("não deu para ler"))
        return files.map { f ->
            TreeEntry(
                id = f.absolutePath,
                uri = uriOf(f),
                name = f.name,
                isDirectory = f.isDirectory,
                size = if (f.isDirectory) 0 else f.length(),
                lastModified = f.lastModified(),
            )
        }
    }

    override fun readText(uri: String, maxBytes: Int): String? = runCatching {
        fileOf(uri).inputStream().use { input ->
            val buffer = ByteArray(maxBytes)
            var read = 0
            while (read < maxBytes) {
                val n = input.read(buffer, read, maxBytes - read)
                if (n < 0) break
                read += n
            }
            String(buffer, 0, read, Charsets.UTF_8)
        }
    }.getOrNull()

    override fun realPath(entry: TreeEntry): String = entry.id

    /** Lê só o índice do fim do .zip: rápido mesmo com arquivo grande. */
    override fun zipEntryNames(uri: String, max: Int): List<String> = runCatching {
        ZipFile(fileOf(uri)).use { zip ->
            zip.entries().asSequence().filterNot { it.isDirectory }.map { it.name.substringAfterLast('/') }.take(max).toList()
        }
    }.getOrDefault(emptyList())

    companion object {
        fun uriOf(f: File): String = f.absoluteFile.toURI().toString().replaceFirst("file:/", "file:///").replace("file:////", "file:///")
        fun fileOf(uri: String): File = File(java.net.URI(uri))
        fun isFileUri(uri: String) = uri.startsWith("file:")
    }
}
