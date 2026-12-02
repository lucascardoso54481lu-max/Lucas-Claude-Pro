package com.lucas.lpps3.feature.library.covers

import org.junit.Assert.assertEquals
import org.junit.Test

/** Nomes de arquivo comuns contra as listas reais de capas do libretro (SNES, GBA, PS1). */
class CoverMatcherRealDataTest {
    private fun load(name: String) = javaClass.classLoader!!.getResource(name)!!.readText().lines().filter { it.isNotBlank() }
    private val snes = load("snes-boxarts.txt")
    private val gba = load("gba-boxarts.txt")
    private val psx = load("psx-boxarts.txt")

    private val cases: List<Triple<List<String>, String, String?>> = listOf(
        Triple(snes, "Super Mario World.smc", "Super Mario World (USA)"),
        Triple(snes, "Super Mario Kart (U) [!].smc", "Super Mario Kart (USA)"),
        Triple(snes, "Donkey Kong Country 2.sfc", "Donkey Kong Country 2 - Diddy's Kong Quest (USA) (En,Fr)"),
        Triple(snes, "Zelda - A Link to the Past.sfc", "Legend of Zelda, The - A Link to the Past (USA)"),
        Triple(snes, "Mega Man X 2.sfc", "Mega Man X2 (USA)"),
        Triple(snes, "Super Metroid (JU) [!].smc", "Super Metroid (Japan, USA) (En,Ja)"),
        Triple(snes, "chrono_trigger.sfc", "Chrono Trigger (USA)"),
        Triple(snes, "Super Mario RPG.sfc", "Super Mario RPG - Legend of the Seven Stars (USA)"),
        Triple(snes, "Earthbound.sfc", "EarthBound (USA)"),
        Triple(snes, "Kirby Super Star.sfc", "Kirby Super Star (USA)"),
        Triple(gba, "Pokemon Fire Red.gba", "Pokemon - FireRed Version (USA)"),
        Triple(gba, "Pokemon - Emerald.gba", "Pokemon - Emerald Version (USA, Europe)"),
        Triple(gba, "1986 - Pokemon Emerald (U)(TrashMan).gba", "Pokemon - Emerald Version (USA, Europe)"),
        Triple(gba, "Zelda Minish Cap.gba", "Legend of Zelda, The - The Minish Cap (USA)"),
        Triple(gba, "Metroid Fusion.gba", "Metroid Fusion (USA)"),
        Triple(gba, "Mario Kart Super Circuit.gba", "Mario Kart - Super Circuit (USA)"),
        Triple(gba, "Castlevania Aria of Sorrow.gba", "Castlevania - Aria of Sorrow (USA)"),
        Triple(psx, "Crash Bandicoot.cue", "Crash Bandicoot (USA)"),
        Triple(psx, "Final Fantasy VII (Disc 1).cue", "Final Fantasy VII (USA) (Disc 1)"),
        Triple(psx, "Final Fantasy VII (Disc 2).chd", "Final Fantasy VII (USA) (Disc 2)"),
        Triple(psx, "Castlevania Symphony of the Night.chd", "Castlevania - Symphony of the Night (USA)"),
        Triple(psx, "Spyro the Dragon.chd", "Spyro the Dragon (USA)"),
        Triple(psx, "Tekken 3.chd", "Tekken 3 (USA)"),
        Triple(psx, "Metal Gear Solid.m3u", "Metal Gear Solid (USA)"),
        Triple(gba, "Pokemon Ruby.gba", "Pokemon - Ruby Version (USA)"),
        Triple(snes, "Tekken.sfc", null),
    )

    @Test fun commonFileNamesFindTheirCover() {
        val wrong = cases.mapNotNull { (index, file, expected) ->
            val got = CoverMatcher.match(file, index)
            if (got == expected) null else "$file → $got (esperado: $expected)"
        }
        assertEquals("Capas erradas ou não achadas:\n" + wrong.joinToString("\n"), emptyList<String>(), wrong)
    }
}
