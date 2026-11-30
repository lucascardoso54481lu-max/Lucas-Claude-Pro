package com.lucas.lpps3.feature.library.domain

/**
 * Sistemas suportados. [folder] é o nome da pasta em LPPS3/; [libretroPlaylist] é o nome
 * usado pelo servidor de capas do libretro.
 */
enum class GameSystem(
    val folder: String,
    val displayName: String,
    val libretroPlaylist: String,
    /** Extensões que só este sistema usa: valem mesmo fora da pasta dele. */
    val uniqueExtensions: Set<String>,
    /** Extensões aceitas dentro da pasta dele (inclui as únicas). */
    val folderExtensions: Set<String>,
) {
    NES("NES", "NES", "Nintendo - Nintendo Entertainment System", setOf("nes"), setOf("nes")),
    SNES("SNES", "SNES", "Nintendo - Super Nintendo Entertainment System", setOf("sfc", "smc"), setOf("sfc", "smc")),
    GB("GB", "Game Boy", "Nintendo - Game Boy", setOf("gb"), setOf("gb")),
    GBC("GBC", "Game Boy Color", "Nintendo - Game Boy Color", setOf("gbc"), setOf("gbc")),
    GBA("GBA", "Game Boy Advance", "Nintendo - Game Boy Advance", setOf("gba"), setOf("gba")),
    MegaDrive("MegaDrive", "Mega Drive", "Sega - Mega Drive - Genesis", setOf("md", "gen"), setOf("md", "gen", "bin")),
    MasterSystem("MasterSystem", "Master System", "Sega - Master System - Mark III", setOf("sms"), setOf("sms")),
    N64("N64", "Nintendo 64", "Nintendo - Nintendo 64", setOf("n64", "z64", "v64"), setOf("n64", "z64", "v64")),
    NDS("NDS", "Nintendo DS", "Nintendo - Nintendo DS", setOf("nds"), setOf("nds")),
    PS1("PS1", "PlayStation", "Sony - PlayStation", setOf("cue", "chd", "m3u"), setOf("cue", "chd", "m3u", "pbp", "bin")),
    PSP("PSP", "PSP", "Sony - PlayStation Portable", setOf("cso"), setOf("iso", "cso", "pbp")),
    ;

    companion object {
        const val BIOS_FOLDER = "BIOS"
        const val ROOT_FOLDER = "LPPS3"
        val ARCHIVE_EXTENSIONS = setOf("zip", "7z")

        fun byFolder(name: String?): GameSystem? = name?.let { n -> entries.firstOrNull { it.folder.equals(n, ignoreCase = true) } }
    }
}
