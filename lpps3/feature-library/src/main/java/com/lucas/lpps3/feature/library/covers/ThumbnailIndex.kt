package com.lucas.lpps3.feature.library.covers

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Lista de nomes de capas de um sistema, lida da API oficial do GitHub (repositórios libretro-thumbnails)
 * e guardada em cache por 14 dias.
 */
class ThumbnailIndex(private val cacheDir: File) {

    /** [folder]: "Named_Boxarts" (capas de caixa) ou "Named_Titles" (telas de título). */
    fun names(repo: String, folder: String = BOXARTS): List<String>? {
        val cache = File(cacheDir, if (folder == BOXARTS) "$repo.txt" else "$repo.$folder.txt")
        if (cache.exists() && System.currentTimeMillis() - cache.lastModified() < MAX_AGE_MS) {
            return cache.readLines().filter { it.isNotBlank() }
        }
        val fresh = runCatching {
            val root = get("https://api.github.com/repos/libretro-thumbnails/$repo/git/trees/master") ?: return@runCatching null
            val sha = folderSha(root, folder) ?: return@runCatching null
            names(get("https://api.github.com/repos/libretro-thumbnails/$repo/git/trees/$sha") ?: return@runCatching null)
        }.getOrNull()
        if (fresh != null) {
            cacheDir.mkdirs()
            cache.writeText(fresh.joinToString("\n"))
            return fresh
        }
        // Sem rede ou limite da API: usa o cache antigo, se houver.
        return cache.takeIf { it.exists() }?.readLines()?.filter { it.isNotBlank() }
    }

    private fun get(url: String): String? {
        val c = (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 10_000
            readTimeout = 30_000
            setRequestProperty("Accept", "application/vnd.github+json")
            setRequestProperty("User-Agent", "LPPS3")
        }
        return try {
            if (c.responseCode == 200) c.inputStream.bufferedReader().readText() else null
        } finally {
            c.disconnect()
        }
    }

    companion object {
        private const val MAX_AGE_MS = 14L * 24 * 60 * 60 * 1000
        const val BOXARTS = "Named_Boxarts"
        const val TITLES = "Named_Titles"
        private val json = Json { ignoreUnknownKeys = true }

        fun boxartsSha(body: String): String? = folderSha(body, BOXARTS)

        fun folderSha(body: String, folder: String): String? = runCatching {
            json.parseToJsonElement(body).jsonObject["tree"]!!.jsonArray.map { it.jsonObject }
                .firstOrNull { it["path"]?.jsonPrimitive?.contentOrNull == folder }
                ?.get("sha")?.jsonPrimitive?.contentOrNull
        }.getOrNull()

        fun names(body: String): List<String>? = runCatching {
            json.parseToJsonElement(body).jsonObject["tree"]!!.jsonArray.mapNotNull {
                it.jsonObject["path"]?.jsonPrimitive?.contentOrNull?.takeIf { p -> p.endsWith(".png") }?.removeSuffix(".png")
            }
        }.getOrNull()
    }
}
