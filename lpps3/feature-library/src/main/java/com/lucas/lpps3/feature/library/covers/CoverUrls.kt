package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.domain.TitleCleaner
import java.net.URLEncoder

/**
 * Capas oficiais do libretro, servidas pelo GitHub (repositórios libretro-thumbnails).
 * O servidor thumbnails.libretro.com respondia 404 (conferido em 2026-12-01).
 */
object CoverUrls {
    private const val BASE = "https://raw.githubusercontent.com/libretro-thumbnails"

    /** Nome do repositório: o nome da playlist com espaços trocados por "_". */
    fun repo(system: GameSystem): String = system.libretroPlaylist.replace(' ', '_')

    /** Capa pelo nome exato do arquivo (padrão No-Intro/Redump). */
    fun boxart(system: GameSystem, fileName: String): String = boxartByName(system, TitleCleaner.thumbnailName(fileName))

    /** Capa por um nome da lista de capas (sem ".png"). */
    fun boxartByName(system: GameSystem, name: String): String = byName(system, "Named_Boxarts", name)

    /** Imagem de uma pasta do catálogo (Named_Boxarts, Named_Titles…) pelo nome. */
    fun byName(system: GameSystem, folder: String, name: String): String =
        "$BASE/${repo(system)}/master/$folder/${encode(name)}.png"

    private fun encode(s: String): String = URLEncoder.encode(s, "UTF-8").replace("+", "%20")
}
