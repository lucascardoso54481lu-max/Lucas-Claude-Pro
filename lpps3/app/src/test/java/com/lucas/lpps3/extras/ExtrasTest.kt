package com.lucas.lpps3.extras

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File

class ExtrasTest {
    @get:Rule val tmp = TemporaryFolder()

    private val h = 3_600_000L
    private val games = listOf(
        StatGame("Mario Kart DS", "Nintendo DS", playTimeMs = 5 * h + 30 * 60_000, lastPlayedAt = 2_000, addedAt = 10),
        StatGame("Doom", "SNES", playTimeMs = 40 * 60_000, lastPlayedAt = 3_000, addedAt = 30),
        StatGame("Aladdin", "SNES", playTimeMs = 0, lastPlayedAt = null, addedAt = 20),
    )

    @Test fun statsSummarizeTheUser() {
        val lines = Stats.lines("Ana", games)
        assertEquals("Ana: 6 h 10 min jogados em 2 jogos", lines[0])
        assertTrue(lines.contains("Mais jogado: Mario Kart DS (5 h 30 min)"))
        assertTrue(lines.contains("Último jogado: Doom"))
        assertTrue(lines.contains("1. Mario Kart DS — 5 h 30 min"))
        assertEquals("Ana: 6 h 10 min jogados em 2 jogos", Stats.subtitle(games).let { "Ana: $it" })
    }

    @Test fun statsForNewUser() {
        assertEquals(listOf("Bia ainda não jogou nada."), Stats.lines("Bia", games.map { it.copy(playTimeMs = 0, lastPlayedAt = null) }))
    }

    @Test fun sortModes() {
        assertEquals(listOf("Aladdin", "Doom", "Mario Kart DS"), GameSort.Name.apply(games, { it.title }, { it.playTimeMs }, { it.addedAt }).map { it.title })
        assertEquals(listOf("Mario Kart DS", "Doom", "Aladdin"), GameSort.MostPlayed.apply(games, { it.title }, { it.playTimeMs }, { it.addedAt }).map { it.title })
        assertEquals(listOf("Doom", "Aladdin", "Mario Kart DS"), GameSort.Newest.apply(games, { it.title }, { it.playTimeMs }, { it.addedAt }).map { it.title })
    }

    @Test fun searchMatchesAllWordsIgnoringAccentsAndCase() {
        val titles = listOf("Pokémon - HeartGold Version", "Mario Kart DS", "Super Mario Kart", "Doom")
        assertEquals(listOf("Mario Kart DS", "Super Mario Kart"), titles.filter { Search.matches(it, "mario KART") })
        assertEquals(listOf("Pokémon - HeartGold Version"), titles.filter { Search.matches(it, "pokemon heart") })
        assertFalse(Search.matches("Doom", ""))
    }

    @Test fun screenFiltersPerConsole() {
        val m = ScreenFilters.decode(ScreenFilters.encode(mapOf("SNES" to ScreenFilter.Crt, "NDS" to ScreenFilter.Lcd)))
        assertEquals(ScreenFilter.Crt, m["SNES"])
        assertEquals(ScreenFilter.Lcd, m["NDS"])
        assertEquals(emptyMap<String, ScreenFilter>(), ScreenFilters.decode("lixo;;=x"))
    }

    @Test fun batterySaver() {
        assertFalse(BatterySaver.active(BatteryMode.Off, percent = 5, charging = false))
        assertTrue(BatterySaver.active(BatteryMode.Always, percent = 90, charging = true))
        assertTrue(BatterySaver.active(BatteryMode.Auto, percent = 20, charging = false))
        assertFalse(BatterySaver.active(BatteryMode.Auto, percent = 21, charging = false))
        assertFalse(BatterySaver.active(BatteryMode.Auto, percent = 10, charging = true))
    }

    @Test fun savesArchiveRoundTripAndSafety() {
        val src = tmp.newFolder("src")
        File(src, "saves/SNES/a.srm").apply { parentFile!!.mkdirs(); writeText("A") }
        File(src, "profiles/p1/states/NDS/b.state").apply { parentFile!!.mkdirs(); writeText("B") }
        File(src, "cores/x.so").apply { parentFile!!.mkdirs(); writeText("nao vai") }
        val out = ByteArrayOutputStream()
        assertEquals(2, SavesArchive.write(src, out))
        val dst = tmp.newFolder("dst")
        assertEquals(2, SavesArchive.restore(ByteArrayInputStream(out.toByteArray()), dst))
        assertEquals("A", File(dst, "saves/SNES/a.srm").readText())
        assertEquals("B", File(dst, "profiles/p1/states/NDS/b.state").readText())
        assertFalse(File(dst, "cores/x.so").exists())
    }

    @Test fun restoreRejectsPathsOutsideAndOtherFiles() {
        val bad = ByteArrayOutputStream().also { b ->
            java.util.zip.ZipOutputStream(b).use { z ->
                listOf("../fora.srm", "cores/virus.so", "saves/ok.srm").forEach { z.putNextEntry(java.util.zip.ZipEntry(it)); z.write(1); z.closeEntry() }
            }
        }
        val dst = tmp.newFolder("d2")
        assertEquals(1, SavesArchive.restore(ByteArrayInputStream(bad.toByteArray()), dst))
        assertFalse(File(tmp.root, "fora.srm").exists())
        assertTrue(File(dst, "saves/ok.srm").exists())
    }
}
