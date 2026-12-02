package com.lucas.lpps3.launch

import com.lucas.lpps3.core.input.analog.AnalogMode
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ExternalAnalogTest {
    @Test fun retroArchNeedsNoGuide() {
        val p = ExternalAnalog.plan("com.retroarch.aarch64", "RetroArch", AnalogMode.Dpad)
        assertFalse(p.needsGuide)
        assertTrue(p.how, p.how.contains("input_player1_analog_dpad_mode"))
    }

    @Test fun nativeModeNeedsNoGuide() {
        assertFalse(ExternalAnalog.plan("me.magnum.melonds", "melonDS", AnalogMode.Native).needsGuide)
    }

    @Test fun melonDsAndDrasticGetAGuide() {
        for (pkg in listOf("me.magnum.melonds", "com.dsemu.drastic", "com.github.stenzek.duckstation", "x.y.z")) {
            val p = ExternalAnalog.plan(pkg, "Emu", AnalogMode.Dpad)
            assertTrue(pkg, p.needsGuide)
            assertTrue(pkg, p.steps.size >= 3)
        }
    }
}
