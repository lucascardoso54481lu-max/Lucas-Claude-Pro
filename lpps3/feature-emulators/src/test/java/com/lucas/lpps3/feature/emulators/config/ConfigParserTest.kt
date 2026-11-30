package com.lucas.lpps3.feature.emulators.config

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class ConfigParserTest {
    private val bundled = File("src/main/assets/emulators.json").readText()
    private val systems = listOf("NES", "SNES", "GB", "GBC", "GBA", "MegaDrive", "MasterSystem", "N64", "NDS", "PS1", "PSP")

    @Test fun bundledConfigParses() = assertTrue(ConfigParser.parse(bundled).isSuccess)

    @Test fun everySystemHasDefault() {
        val config = ConfigParser.parse(bundled).getOrThrow()
        systems.forEach { assertTrue("sem emulador para $it", config.forSystem(it).isNotEmpty()) }
    }

    @Test fun defaultsMatchConstraints() {
        val c = ConfigParser.parse(bundled).getOrThrow()
        assertEquals("duckstation", c.forSystem("PS1").first().id)
        assertEquals("ppsspp", c.forSystem("PSP").first().id)
        assertEquals("melonds", c.forSystem("NDS").first().id)
        assertEquals("mupen64plus-fz", c.forSystem("N64").first().id)
        listOf("NES", "SNES", "GB", "GBC", "GBA", "MegaDrive", "MasterSystem").forEach {
            assertEquals("retroarch", c.forSystem(it).first().id)
            assertEquals("com.retroarch.aarch64", c.forSystem(it).first().packageName)
        }
        assertEquals("snes9x", c.forSystem("SNES").first().core)
        assertEquals("swanstation", c.forSystem("PS1").first { it.id == "retroarch" }.core)
    }

    @Test fun invalidJson_isFailure() = assertTrue(ConfigParser.parse("{ systems: [ oops").isFailure)

    @Test fun unknownKeysIgnored() {
        val json = """{"version":1,"novoCampo":true,"systems":[{"system":"NES","emulators":[
            {"id":"x","name":"X","packageName":"a.b","rom":{"mode":"DataUri"},"cor":"azul"}]}]}"""
        assertEquals("x", ConfigParser.parse(json).getOrThrow().forSystem("NES").single().id)
    }

    // Revisão da etapa 5, item 3: cópia nunca editada recebe a versão nova do app.
    @Test fun upgradeWhenUserFileUnedited() {
        val old = "{v1}"
        assertTrue(ConfigUpgrade.shouldReplace(userText = old, copiedHash = ConfigUpgrade.hash(old), bundledText = "{v2}"))
    }

    @Test fun keepEditedUserFile() =
        assertTrue(!ConfigUpgrade.shouldReplace(userText = "{editado}", copiedHash = ConfigUpgrade.hash("{v1}"), bundledText = "{v2}"))

    @Test fun noUpgradeWhenSame() =
        assertTrue(!ConfigUpgrade.shouldReplace(userText = "{v2}", copiedHash = ConfigUpgrade.hash("{v2}"), bundledText = "{v2}"))
}
