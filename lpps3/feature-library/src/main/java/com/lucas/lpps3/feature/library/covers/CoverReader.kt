package com.lucas.lpps3.feature.library.covers

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.TextRecognizer
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import kotlinx.coroutines.suspendCancellableCoroutine
import java.io.File
import java.io.InputStream
import kotlin.coroutines.resume

/**
 * Lê o texto escrito numa capa (nome do jogo, faixa do console) no próprio celular, sem internet
 * (Google ML Kit, modelo embutido). O resultado de cada imagem fica guardado: cada uma é lida uma vez só.
 */
class CoverReader(private val context: Context, private val cacheFile: File) {
    private var recognizer: TextRecognizer? = null
    private val cache: MutableMap<String, String> by lazy { load() }

    suspend fun read(image: LocalImage): String? {
        val key = "${image.path}|${image.stamp}"
        cache[key]?.let { return it }
        val bitmap = decode(image.path) ?: return null
        val text = try {
            recognize(bitmap)
        } finally {
            bitmap.recycle()
        }
        if (text != null) {
            cache[key] = text
            save()
        }
        return text
    }

    /** Solta o modelo da memória (chamado no fim de cada busca de capas). */
    fun close() {
        recognizer?.close()
        recognizer = null
    }

    private suspend fun recognize(bitmap: Bitmap): String? = suspendCancellableCoroutine { cont ->
        val r = recognizer ?: TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).also { recognizer = it }
        r.process(InputImage.fromBitmap(bitmap, 0))
            .addOnSuccessListener { cont.resume(it.text) }
            .addOnFailureListener { cont.resume(null) }
    }

    /** Abre reduzida (~1200 px no lado maior): lê bem o texto e gasta pouca memória. */
    private fun decode(path: String): Bitmap? = runCatching {
        fun open(): InputStream? = if (path.startsWith("content:")) context.contentResolver.openInputStream(Uri.parse(path)) else File(path).inputStream()
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        open()?.use { BitmapFactory.decodeStream(it, null, bounds) }
        var sample = 1
        while (maxOf(bounds.outWidth, bounds.outHeight) / (sample * 2) >= MAX_SIDE) sample *= 2
        open()?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) }
    }.getOrNull()

    private fun load(): MutableMap<String, String> = runCatching {
        cacheFile.readLines().mapNotNull { l -> l.split('\t', limit = 2).takeIf { it.size == 2 }?.let { it[0] to it[1].replace("\\n", "\n") } }.toMap().toMutableMap()
    }.getOrDefault(mutableMapOf())

    private fun save() = runCatching {
        cacheFile.parentFile?.mkdirs()
        cacheFile.writeText(cache.entries.joinToString("") { "${it.key.replace('\t', ' ')}\t${it.value.replace("\n", "\\n").replace('\t', ' ')}\n" })
    }

    private companion object { const val MAX_SIDE = 1200 }
}
