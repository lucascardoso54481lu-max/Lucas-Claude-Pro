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
    SG1000("SG1000", "SG-1000", "Sega - SG-1000", setOf("sg"), setOf("sg", "bin")),
    GameGear("GameGear", "Game Gear", "Sega - Game Gear", setOf("gg"), setOf("gg")),
    SegaCD("SegaCD", "Sega CD", "Sega - Mega-CD - Sega CD", emptySet(), setOf("cue", "chd", "iso", "bin", "m3u")),
    Sega32X("32X", "Sega 32X", "Sega - 32X", setOf("32x"), setOf("32x", "bin")),
    Saturn("Saturn", "Sega Saturn", "Sega - Saturn", emptySet(), setOf("cue", "chd", "iso", "bin", "ccd", "m3u")),
    Dreamcast("Dreamcast", "Dreamcast", "Sega - Dreamcast", setOf("gdi", "cdi"), setOf("gdi", "cdi", "chd", "m3u")),
    N3DS("3DS", "Nintendo 3DS", "Nintendo - Nintendo 3DS", setOf("3ds", "cci", "cxi"), setOf("3ds", "cci", "cxi", "app", "3dsx")),
    ;

    companion object {
        const val BIOS_FOLDER = "BIOS"
        const val ROOT_FOLDER = "LPPS3"
        val ARCHIVE_EXTENSIONS = setOf("zip", "7z")

        fun byFolder(name: String?): GameSystem? = name?.let { n -> entries.firstOrNull { it.folder.equals(n, ignoreCase = true) } }

        private val aliases: Map<String, GameSystem> = mapOf(
            NES to listOf("nes", "famicom", "fc", "nintendo", "nintendoentertainmentsystem"),
            SNES to listOf("snes", "sfc", "superfamicom", "supernintendo", "supernes"),
            GB to listOf("gb", "gameboy"),
            GBC to listOf("gbc", "gameboycolor", "gameboycolour"),
            GBA to listOf("gba", "gameboyadvance"),
            MegaDrive to listOf("megadrive", "md", "genesis", "segagenesis", "segamegadrive"),
            MasterSystem to listOf("mastersystem", "sms", "segamastersystem"),
            N64 to listOf("n64", "nintendo64"),
            NDS to listOf("nds", "ds", "nintendods"),
            PS1 to listOf("ps1", "psx", "ps", "playstation", "playstation1", "psone"),
            PSP to listOf("psp", "playstationportable"),
            SG1000 to listOf("sg1000", "sg", "segasg1000"),
            GameGear to listOf("gamegear", "gg", "segagamegear"),
            SegaCD to listOf("segacd", "megacd", "scd"),
            Sega32X to listOf("32x", "sega32x"),
            Saturn to listOf("saturn", "segasaturn", "ss"),
            Dreamcast to listOf("dreamcast", "dc", "segadreamcast"),
            N3DS to listOf("3ds", "n3ds", "nintendo3ds"),
        ).flatMap { (system, names) -> names.map { it to system } }.toMap()

        /** Sistema pelo nome de uma pasta (ex.: "psx", "Game Boy Advance", "Super_Nintendo"). */
        fun byAlias(folderName: String): GameSystem? =
            aliases[folderName.lowercase().filter { it.isLetterOrDigit() }]
    }
}
