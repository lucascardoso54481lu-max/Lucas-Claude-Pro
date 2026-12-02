package com.lucas.lpps3.feature.assistant

import java.text.Normalizer

internal object Text {
    /** Minúsculas, sem acento nem pontuação, com espaço nas pontas (para casar começo de palavra). */
    fun normalize(s: String): String {
        val noAccents = Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{M}+"), "")
        return " " + noAccents.replace(Regex("[^a-z0-9]+"), " ").trim() + " "
    }

    /** Quantas palavras-chave aparecem (cada chave casa com o começo de uma palavra). */
    fun hits(normalized: String, keywords: List<String>): Int = keywords.count { k -> normalized.contains(" " + normalize(k).trim()) }

    private val systems: List<Pair<String, String>> = listOf(
        "playstation portable" to "PSP", "psp" to "PSP",
        "playstation 1" to "PS1", "playstation one" to "PS1", "ps one" to "PS1", "ps1" to "PS1", "psx" to "PS1", "psone" to "PS1",
        "3ds" to "N3DS", "nintendo ds" to "NDS", "nds" to "NDS", "ds" to "NDS",
        "game boy advance" to "GBA", "gba" to "GBA", "game boy color" to "GBC", "gbc" to "GBC", "game boy" to "GB", "gameboy" to "GB",
        "super nintendo" to "SNES", "snes" to "SNES", "nintendinho" to "NES", "nes" to "NES",
        "nintendo 64" to "N64", "n64" to "N64",
        "mega drive" to "MegaDrive", "megadrive" to "MegaDrive", "genesis" to "MegaDrive",
        "master system" to "MasterSystem", "game gear" to "GameGear", "sega cd" to "SegaCD", "mega cd" to "SegaCD",
        "32x" to "Sega32X", "sg 1000" to "SG1000", "saturn" to "Saturn", "dreamcast" to "Dreamcast",
    )

    /** Console citado na frase (nome do GameSystem), ou null. */
    fun system(normalized: String): String? = systems.firstOrNull { (alias, _) -> normalized.contains(" $alias ") }?.second
}
