package com.lucas.lpps3.photos

import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import android.provider.MediaStore
import com.lucas.lpps3.ui.xmb.PhotoRow
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Fotos tiradas nos jogos: ficam na Galeria, em Imagens/LPPS3.
 * O app só lista as fotos que ele mesmo salvou (não precisa de permissão).
 */
@Singleton
class PhotoStore @Inject constructor(@ApplicationContext private val context: Context) {

    private val _photos = MutableStateFlow<List<PhotoRow>>(emptyList())
    val photos: StateFlow<List<PhotoRow>> = _photos.asStateFlow()

    suspend fun refresh() = withContext(Dispatchers.IO) {
        _photos.value = runCatching { query(context) }.getOrDefault(emptyList())
    }

    companion object {
        const val FOLDER = "LPPS3"

        private fun query(context: Context): List<PhotoRow> {
            val collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI
            val projection = arrayOf(MediaStore.Images.Media._ID, MediaStore.Images.Media.DISPLAY_NAME, MediaStore.Images.Media.DATE_ADDED)
            val selection = "${MediaStore.Images.Media.RELATIVE_PATH} LIKE ?"
            val args = arrayOf("%Pictures/$FOLDER%")
            val out = mutableListOf<PhotoRow>()
            context.contentResolver.query(collection, projection, selection, args, "${MediaStore.Images.Media.DATE_ADDED} DESC")?.use { c ->
                val id = c.getColumnIndexOrThrow(MediaStore.Images.Media._ID)
                val name = c.getColumnIndexOrThrow(MediaStore.Images.Media.DISPLAY_NAME)
                val date = c.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_ADDED)
                while (c.moveToNext()) {
                    val uri = Uri.withAppendedPath(collection, c.getLong(id).toString())
                    out += PhotoRow(uri.toString(), titleOf(c.getString(name) ?: ""), c.getLong(date) * 1000)
                }
            }
            return out
        }

        /** "lpps3_Super Mario World_20261203_101500.png" → "Super Mario World". */
        fun titleOf(fileName: String): String =
            fileName.removePrefix("lpps3_").substringBeforeLast('.').replace(Regex("_\\d{8}_\\d{6}$"), "").ifBlank { "Foto" }

        fun fileName(gameTitle: String, at: Long): String {
            val safe = gameTitle.replace(Regex("[\\\\/:*?\"<>|]"), " ").trim().take(60).ifEmpty { "Jogo" }
            val stamp = java.text.SimpleDateFormat("yyyyMMdd_HHmmss", java.util.Locale.ROOT).format(java.util.Date(at))
            return "lpps3_${safe}_$stamp.png"
        }

        /** Salva a imagem na Galeria. Devolve true se deu certo. */
        fun save(context: Context, bitmap: Bitmap, gameTitle: String): Boolean = runCatching {
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, fileName(gameTitle, System.currentTimeMillis()))
                put(MediaStore.Images.Media.MIME_TYPE, "image/png")
                put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/$FOLDER")
                put(MediaStore.Images.Media.IS_PENDING, 1)
            }
            val resolver = context.contentResolver
            val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return false
            resolver.openOutputStream(uri)?.use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) } ?: return false
            resolver.update(uri, ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }, null, null)
            true
        }.getOrDefault(false)
    }
}
