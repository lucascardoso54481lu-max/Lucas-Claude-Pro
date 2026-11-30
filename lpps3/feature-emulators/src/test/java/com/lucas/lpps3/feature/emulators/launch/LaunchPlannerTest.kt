package com.lucas.lpps3.feature.emulators.launch

import com.lucas.lpps3.feature.emulators.config.ConfigParser
import com.lucas.lpps3.feature.emulators.config.EmulatorDef
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class LaunchPlannerTest {
    private val config = ConfigParser.parse(File("src/main/assets/emulators.json").readText()).getOrThrow()
    private fun emu(system: String, id: String): EmulatorDef = config.forSystem(system).first { it.id == id }

    private val snesUri = "content://com.android.externalstorage.documents/tree/primary%3AROMs/document/primary%3AROMs%2FLPPS3%2FSNES%2FJogo.sfc"
    private val snes = GameRef(snesUri, "/storage/emulated/0/ROMs/LPPS3/SNES/Jogo.sfc", "SNES", "Jogo.sfc")

    @Test fun retroarchUsesRealPathAndCore() {
        val spec = (LaunchPlanner.plan(snes, emu("SNES", "retroarch")) as LaunchPlan.Ready).spec
        assertEquals("com.retroarch.aarch64", spec.packageName)
        assertEquals("/storage/emulated/0/ROMs/LPPS3/SNES/Jogo.sfc", spec.extras["ROM"])
        assertEquals("/data/data/com.retroarch.aarch64/cores/snes9x_libretro_android.so", spec.extras["LIBRETRO"])
        assertEquals("/storage/emulated/0/Android/data/com.retroarch.aarch64/files/retroarch.cfg", spec.extras["CONFIGFILE"])
        assertNull(spec.dataUri)
        assertTrue(spec.grantUris.isEmpty())
    }

    @Test fun retroarchWithoutPath_needsRealPath() =
        assertTrue(LaunchPlanner.plan(snes.copy(realPath = null), emu("SNES", "retroarch")) is LaunchPlan.NeedsRealPath)

    @Test fun ppssppUsesDataUri_grantsRead() {
        val game = GameRef("content://x/y.iso", null, "PSP", "y.iso")
        val spec = (LaunchPlanner.plan(game, emu("PSP", "ppsspp")) as LaunchPlan.Ready).spec
        assertEquals("content://x/y.iso", spec.dataUri)
        assertEquals(listOf("content://x/y.iso"), spec.grantUris)
        assertEquals("org.ppsspp.ppsspp.PpssppActivity", spec.activity)
    }

    @Test fun duckstationExtraUri_grantsRead() {
        val game = GameRef("content://x/z.chd", null, "PS1", "z.chd")
        val spec = (LaunchPlanner.plan(game, emu("PS1", "duckstation")) as LaunchPlan.Ready).spec
        assertEquals("content://x/z.chd", spec.extras["bootPath"])
        assertEquals(listOf("content://x/z.chd"), spec.grantUris)
        assertNull(spec.dataUri)
    }

    @Test fun specialCharsUntouched() {
        val game = snes.copy(realPath = "/storage/emulated/0/ROMs/LPPS3/SNES/Ação & Cia (USA) [!].sfc")
        val spec = (LaunchPlanner.plan(game, emu("SNES", "retroarch")) as LaunchPlan.Ready).spec
        assertEquals("/storage/emulated/0/ROMs/LPPS3/SNES/Ação & Cia (USA) [!].sfc", spec.extras["ROM"])
    }

    @Test fun placeholdersReplacedInExtras() {
        val spec = (LaunchPlanner.plan(snes, emu("SNES", "retroarch")) as LaunchPlan.Ready).spec
        assertTrue(spec.extras.values.none { it.contains("{") })
        assertEquals("/data/data/com.retroarch.aarch64", spec.extras["DATADIR"])
    }

    // Revisão da etapa 5, item 4: .cue/.m3u no DuckStation vão por caminho (ele precisa abrir os .bin ao lado).
    @Test fun duckstationCueUsesRealPathWhenAvailable() {
        val game = GameRef("content://x/j.cue", "/storage/emulated/0/ROMs/LPPS3/PS1/j.cue", "PS1", "j.cue")
        val spec = (LaunchPlanner.plan(game, emu("PS1", "duckstation")) as LaunchPlan.Ready).spec
        assertEquals("/storage/emulated/0/ROMs/LPPS3/PS1/j.cue", spec.extras["bootPath"])
        assertTrue(spec.grantUris.isEmpty())
    }

    @Test fun duckstationChdStillUsesUri() {
        val game = GameRef("content://x/j.chd", "/storage/emulated/0/ROMs/LPPS3/PS1/j.chd", "PS1", "j.chd")
        assertEquals("content://x/j.chd", (LaunchPlanner.plan(game, emu("PS1", "duckstation")) as LaunchPlan.Ready).spec.extras["bootPath"])
    }

    @Test fun ndsHasRetroarchFallback() = assertEquals("melonds", emu("NDS", "retroarch").core)
}
