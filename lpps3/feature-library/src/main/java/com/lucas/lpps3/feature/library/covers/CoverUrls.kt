package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.domain.TitleCleaner
import java.net.URLEncoder

/** Capas dos servidores do libretro (grátis, procuradas pelo nome do arquivo). */
object CoverUrls {
    private const val BASE = "https://thumbnails.libretro.com"

    fun boxart(system: GameSystem, fileName: String): String =
        "$BASE/${encode(system.libretroPlaylist)}/Named_Boxarts/${encode(TitleCleaner.thumbnailName(fileName))}.png"

    private fun encode(s: String): String = URLEncoder.encode(s, "UTF-8").replace("+", "%20")
}
