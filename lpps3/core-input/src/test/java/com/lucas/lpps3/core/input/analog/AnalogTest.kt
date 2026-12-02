package com.lucas.lpps3.core.input.analog

import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class AnalogTest {
    @get:Rule val tmp = TemporaryFolder()

    @Test fun defaultsPerSystem() {
        listOf("NES", "SNES", "GB", "GBC", "GBA", "MegaDrive", "MasterSystem", "NDS", "Saturn").forEach {
            assertEquals(it, AnalogMode.Dpad, AnalogDefaults.forSystem(it))
        }
        listOf("N64", "PSP", "Dreamcast", "N3DS").forEach { assertEquals(it, AnalogMode.Native, AnalogDefaults.forSystem(it)) }
        assertEquals(AnalogMode.Both, AnalogDefaults.forSystem("PS1"))
    }

    @Test fun gameBeatsSystemBeatsGlobalBeatsDefault() {
        assertEquals(AnalogMode.Native, AnalogResolver.resolve(game = AnalogMode.Native, system = AnalogMode.Dpad, global = AnalogMode.Both, systemId = "NDS"))
        assertEquals(AnalogMode.Dpad, AnalogResolver.resolve(game = null, system = AnalogMode.Dpad, global = AnalogMode.Both, systemId = "N64"))
        assertEquals(AnalogMode.Both, AnalogResolver.resolve(game = null, system = null, global = AnalogMode.Both, systemId = "N64"))
        assertEquals(AnalogMode.Native, AnalogResolver.resolve(game = null, system = null, global = null, systemId = "N64"))
    }

    @Test fun stickInsideDeadzoneIsCentered() {
        assertEquals(0f to 0f, StickToDpad.convert(0.2f, -0.1f, deadzone = 0.25f, eightWay = true))
    }

    @Test fun eightWayKeepsDiagonals() {
        assertEquals(1f to -1f, StickToDpad.convert(0.7f, -0.7f, deadzone = 0.25f, eightWay = true))
        assertEquals(-1f to 0f, StickToDpad.convert(-0.9f, 0.1f, deadzone = 0.25f, eightWay = true))
    }

    @Test fun fourWayPicksTheStrongerAxis() {
        assertEquals(1f to 0f, StickToDpad.convert(0.8f, -0.6f, deadzone = 0.25f, eightWay = false))
        assertEquals(0f to 1f, StickToDpad.convert(0.3f, 0.9f, deadzone = 0.25f, eightWay = false))
    }

    @Test fun hatWinsOverStick() {
        assertEquals(0f to -1f, StickToDpad.merge(hatX = 0f, hatY = -1f, stick = 1f to 0f))
        assertEquals(1f to 0f, StickToDpad.merge(hatX = 0f, hatY = 0f, stick = 1f to 0f))
    }

    @Test fun cyclesThroughModes() {
        assertEquals(AnalogMode.Native, AnalogMode.Dpad.next())
        assertEquals(AnalogMode.Both, AnalogMode.Native.next())
        assertEquals(AnalogMode.Dpad, AnalogMode.Both.next())
    }

    private fun TestScope.store() = AnalogSettingsStore(PreferenceDataStoreFactory.create(scope = backgroundScope) { tmp.newFile("a.preferences_pb").also { it.delete() } })

    @Test fun storePersistsAllLevels() = runTest(UnconfinedTestDispatcher()) {
        val s = store()
        assertEquals(AnalogMode.Dpad, s.modeFor("content://x/Mario Kart DS.nds", "NDS"))
        s.setGlobal(AnalogMode.Native)
        assertEquals(AnalogMode.Native, s.modeFor("g1", "NDS"))
        s.setSystem("NDS", AnalogMode.Both)
        assertEquals(AnalogMode.Both, s.modeFor("g1", "NDS"))
        s.setGame("g1", AnalogMode.Dpad)
        assertEquals(AnalogMode.Dpad, s.modeFor("g1", "NDS"))
        assertEquals(AnalogMode.Both, s.modeFor("g2", "NDS"))
        s.setGame("g1", null)
        assertEquals(AnalogMode.Both, s.modeFor("g1", "NDS"))
        assertEquals(true, s.eightWay.first())
        s.setEightWay(false)
        assertEquals(false, s.eightWay.first())
    }
}

class AnalogProfilesTest {
    @get:Rule val tmp = TemporaryFolder()

    @Test fun eachProfileHasItsOwnAnalog() = runTest(UnconfinedTestDispatcher()) {
        val current = kotlinx.coroutines.flow.MutableStateFlow("p0")
        val s = AnalogSettingsStore(PreferenceDataStoreFactory.create(scope = backgroundScope) { tmp.newFile("b.preferences_pb").also { it.delete() } }, current)
        s.setGame("g1", AnalogMode.Native)
        current.value = "p1"
        assertEquals(AnalogMode.Dpad, s.modeFor("g1", "NDS"))
        current.value = "p0"
        assertEquals(AnalogMode.Native, s.modeFor("g1", "NDS"))
    }
}

class AnalogLogTest {
    @get:Rule val tmp = TemporaryFolder()

    @Test fun keepsEntries() {
        val log = AnalogLog(tmp.root)
        log.add(AnalogLogEntry(1, "Mario Kart DS", "NDS", "Motor embutido (melonDS DS)", AnalogMode.Dpad, "analógico enviado como setinha"))
        assertEquals("Mario Kart DS", log.entries().single().game)
        assertEquals(AnalogMode.Dpad, log.entries().single().mode)
    }
}
