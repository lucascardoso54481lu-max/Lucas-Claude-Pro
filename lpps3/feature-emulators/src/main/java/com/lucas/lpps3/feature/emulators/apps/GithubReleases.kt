package com.lucas.lpps3.feature.emulators.apps

import com.lucas.lpps3.feature.emulators.download.Verify
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.longOrNull
import java.net.HttpURLConnection
import java.net.URL

data class ReleaseAsset(val tag: String, val name: String, val url: String, val size: Long?, val sha256: String?)

object GithubReleases {
    private val json = Json { ignoreUnknownKeys = true }

    /** Lê a resposta de `/repos/{repo}/releases/latest` e escolhe o APK pelo padrão. */
    fun parseLatest(body: String, assetPattern: Regex): ReleaseAsset? = runCatching {
        val root = json.parseToJsonElement(body).jsonObject
        val tag = root["tag_name"]?.jsonPrimitive?.contentOrNull ?: return null
        root["assets"]?.jsonArray?.map { it.jsonObject }?.firstNotNullOfOrNull { a -> asset(tag, a, assetPattern) }
    }.getOrNull()

    private fun asset(tag: String, a: JsonObject, pattern: Regex): ReleaseAsset? {
        val name = a["name"]?.jsonPrimitive?.contentOrNull ?: return null
        if (!pattern.matches(name)) return null
        val url = a["browser_download_url"]?.jsonPrimitive?.contentOrNull ?: return null
        if (!Verify.isOfficialUrl(url)) return null
        val digest = a["digest"]?.jsonPrimitive?.contentOrNull
        return ReleaseAsset(tag, name, url, a["size"]?.jsonPrimitive?.longOrNull, digest?.removePrefix("sha256:")?.takeIf { digest.startsWith("sha256:") })
    }

    /** Consulta a API oficial do GitHub. */
    fun fetchLatest(repo: String, assetPattern: Regex): ReleaseAsset? = runCatching {
        val c = (URL("https://api.github.com/repos/$repo/releases/latest").openConnection() as HttpURLConnection).apply {
            connectTimeout = 10_000
            readTimeout = 15_000
            setRequestProperty("Accept", "application/vnd.github+json")
            setRequestProperty("User-Agent", "LPPS3")
        }
        try {
            if (c.responseCode != 200) return null
            parseLatest(c.inputStream.bufferedReader().readText(), assetPattern)
        } finally {
            c.disconnect()
        }
    }.getOrNull()

    /** Compara números da tag com o versionName instalado (ignora "v" e sufixos). */
    fun isNewer(remoteTag: String, installedVersionName: String?): Boolean {
        if (installedVersionName == null) return true
        val r = numbers(remoteTag)
        val i = numbers(installedVersionName)
        for (k in 0 until maxOf(r.size, i.size)) {
            val a = r.getOrElse(k) { 0 }
            val b = i.getOrElse(k) { 0 }
            if (a != b) return a > b
        }
        return false
    }

    private fun numbers(v: String) = Regex("""\d+""").findAll(v.substringBefore('-').substringBefore(' ')).map { it.value.toLong() }.toList()
}
