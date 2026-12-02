package com.lucas.lpps3.feature.library.saf

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import com.lucas.lpps3.feature.library.scan.RomTree
import com.lucas.lpps3.feature.library.scan.TreeReadException
import com.lucas.lpps3.feature.library.scan.TreeEntry

/** [RomTree] sobre uma pasta escolhida pelo usuário (SAF). Uma consulta por pasta: rápido. */
class SafRomTree(private val context: Context, private val treeUri: Uri) : RomTree {

    private val resolver get() = context.contentResolver

    override fun children(directoryId: String): List<TreeEntry> {
        val childrenUri = DocumentsContract.buildChildDocumentsUriUsingTree(treeUri, directoryId)
        val projection = arrayOf(
            Document.COLUMN_DOCUMENT_ID,
            Document.COLUMN_DISPLAY_NAME,
            Document.COLUMN_MIME_TYPE,
            Document.COLUMN_SIZE,
            Document.COLUMN_LAST_MODIFIED,
        )
        val out = mutableListOf<TreeEntry>()
        try {
            resolver.query(childrenUri, projection, null, null, null)?.use { c ->
                while (c.moveToNext()) {
                    val id = c.getString(0) ?: continue
                    val name = c.getString(1) ?: continue
                    out += TreeEntry(
                        id = id,
                        uri = DocumentsContract.buildDocumentUriUsingTree(treeUri, id).toString(),
                        name = name,
                        isDirectory = c.getString(2) == Document.MIME_TYPE_DIR,
                        size = if (c.isNull(3)) 0 else c.getLong(3),
                        lastModified = if (c.isNull(4)) 0 else c.getLong(4),
                    )
                }
            }
        } catch (e: Exception) {
            // Permissão perdida, cartão removido, pasta apagada: aborta o escaneamento (não apaga nada).
            throw TreeReadException(directoryId, e)
        }
        return out
    }

    override fun readText(uri: String, maxBytes: Int): String? = try {
        resolver.openInputStream(Uri.parse(uri))?.use { input ->
            val bytes = input.readNBytesCompat(maxBytes)
            String(bytes, Charsets.UTF_8)
        }
    } catch (e: Exception) {
        null
    }

    override fun realPath(entry: TreeEntry): String? = RealPath.fromTreeDocumentId(entry.id)

    override fun zipEntryNames(uri: String, max: Int): List<String> {
        // Com acesso aos arquivos, lê só o índice do fim do .zip pelo caminho real (rápido).
        val real = runCatching { RealPath.fromTreeDocumentId(DocumentsContract.getDocumentId(Uri.parse(uri))) }.getOrNull()
            ?.let { java.io.File(it) }?.takeIf { it.canRead() }
        if (real != null) {
            runCatching {
                return java.util.zip.ZipFile(real).use { z ->
                    z.entries().asSequence().filterNot { it.isDirectory }.map { it.name.substringAfterLast('/') }.take(max).toList()
                }
            }
        }
        return zipEntryNamesByStream(uri, max)
    }

    private fun zipEntryNamesByStream(uri: String, max: Int): List<String> = try {
        resolver.openInputStream(Uri.parse(uri))?.use { input ->
            java.util.zip.ZipInputStream(input.buffered()).use { zip ->
                generateSequence { zip.nextEntry }.filterNot { it.isDirectory }.map { it.name.substringAfterLast('/') }.take(max).toList()
            }
        }.orEmpty()
    } catch (e: Exception) {
        emptyList()
    }

    private fun java.io.InputStream.readNBytesCompat(max: Int): ByteArray {
        val buffer = ByteArray(max)
        var read = 0
        while (read < max) {
            val n = read(buffer, read, max - read)
            if (n < 0) break
            read += n
        }
        return buffer.copyOf(read)
    }
}
