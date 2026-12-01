package com.lucas.lpps3.feature.emulators.cores

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CoreCatalogTest {
    private val systems = listOf(
        "NES", "SNES", "GB", "GBC", "GBA", "NDS", "N3DS", "N64", "PS1", "PSP",
        "SG1000", "MasterSystem", "GameGear", "MegaDrive", "SegaCD", "Sega32X", "Saturn", "Dreamcast",
    )

    @Test fun everySystemHasACore() = systems.forEach { assertTrue("sem núcleo: $it", CoreCatalog.forSystem(it).isNotEmpty()) }

    @Test fun urlsAreOfficial() = CoreCatalog.all.forEach {
        assertEquals("https://buildbot.libretro.com/nightly/android/latest/arm64-v8a/${it.id}_libretro_android.so.zip", it.url)
    }

    @Test fun recommendedFirst() {
        assertEquals("swanstation", CoreCatalog.forSystem("PS1").first().id)
        assertEquals("genesis_plus_gx", CoreCatalog.forSystem("MegaDrive").first().id)
        assertEquals("picodrive", CoreCatalog.forSystem("Sega32X").first().id)
        assertEquals("yabasanshiro", CoreCatalog.forSystem("Saturn").first().id)
        assertEquals("melondsds", CoreCatalog.forSystem("NDS").first().id)
        assertEquals("gambatte", CoreCatalog.forSystem("GB").first().id)
    }

    @Test fun ps1SwanstationNeedsBiosPcsxDoesNot() {
        assertTrue(CoreCatalog.byId("swanstation")!!.biosFor("PS1").any { it.required })
        assertFalse(CoreCatalog.byId("pcsx_rearmed")!!.biosFor("PS1").any { it.required })
    }

    @Test fun segaCdNeedsBiosButMegaDriveDoesNot() {
        val gpgx = CoreCatalog.byId("genesis_plus_gx")!!
        assertTrue(gpgx.biosFor("SegaCD").any { it.required })
        assertTrue(gpgx.biosFor("MegaDrive").isEmpty())
    }

    @Test fun heavyMarkedPartial() {
        assertEquals(Fit.Partial, CoreCatalog.byId("citra")!!.fit)
        assertEquals(Fit.Partial, CoreCatalog.byId("mednafen_saturn")!!.fit)
        assertEquals(Fit.Good, CoreCatalog.byId("snes9x")!!.fit)
    }

    // DS na horizontal (telas lado a lado), com as chaves conferidas no código de cada núcleo.
    @Test fun dsCoresStartSideBySide() {
        assertEquals(
            mapOf("melonds_number_of_screen_layouts" to "1", "melonds_screen_layout1" to "left-right"),
            CoreCatalog.byId("melondsds")!!.variables,
        )
        assertEquals(mapOf("melonds_screen_layout" to "Left/Right"), CoreCatalog.byId("melonds")!!.variables)
        assertEquals(emptyMap<String, String>(), CoreCatalog.byId("snes9x")!!.variables)
    }
}
