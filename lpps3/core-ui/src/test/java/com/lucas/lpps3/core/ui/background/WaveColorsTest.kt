package com.lucas.lpps3.core.ui.background

import androidx.compose.ui.graphics.Color
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WaveColorsTest {
    @Test fun noon_isDayBlue() = assertEquals(Color(0xFF1E4FA8), WaveColors.forTime(12, 0))

    @Test fun midnight_isDawnBlue() = assertEquals(Color(0xFF0B1A3A), WaveColors.forTime(0, 0))

    @Test fun transitionIsBetween() {
        val morning = Color(0xFF0F6E8C)
        val day = Color(0xFF1E4FA8)
        val c = WaveColors.forTime(10, 30)
        assertNotEquals(morning, c)
        assertNotEquals(day, c)
        assertTrue(c.blue > morning.blue && c.blue < day.blue)
    }

    @Test fun allHoursValid() {
        for (h in 0..23) for (m in listOf(0, 30, 59)) {
            val c = WaveColors.forTime(h, m)
            assertTrue(c.alpha == 1f)
        }
    }
}
