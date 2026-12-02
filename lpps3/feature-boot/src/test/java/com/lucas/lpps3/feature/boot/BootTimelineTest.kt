package com.lucas.lpps3.feature.boot

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class BootTimelineTest {

    private fun peakOf(mode: BootMode, f: (Float) -> Float): Float {
        val total = BootTimeline.durationMs(mode) / 1000f
        return (0..2000).map { it * total / 2000 }.maxBy { f(BootTimeline.at(mode, it).flash) }
    }

    @Test fun fullLastsBetween5And7Seconds() {
        assertTrue(BootTimeline.durationMs(BootMode.Full) in 5_000..7_000)
    }

    @Test fun shortLastsAbout2Seconds() {
        assertTrue(BootTimeline.durationMs(BootMode.Short) in 1_700..2_300)
    }

    @Test fun startsBlackAndEndsShowingTheWaves() {
        for (mode in listOf(BootMode.Full, BootMode.Short)) {
            assertEquals(1f, BootTimeline.at(mode, 0f).blackout, 0.001f)
            val end = BootTimeline.at(mode, BootTimeline.durationMs(mode) / 1000f)
            assertEquals(0f, end.blackout, 0.001f)
            assertEquals(0f, end.logo, 0.001f)
        }
    }

    @Test fun flashPeakMatchesSoundPeak() {
        for (mode in listOf(BootMode.Full, BootMode.Short)) {
            val visualPeakMs = peakOf(mode) { it } * 1000
            val soundPeakMs = BootTimeline.SOUND_PEAK_MS - BootTimeline.soundOffsetMs(mode)
            assertEquals("modo $mode", soundPeakMs.toFloat(), visualPeakMs, 60f)
        }
    }

    @Test fun logoIsFullyVisibleAfterThePeak() {
        val f = BootTimeline.at(BootMode.Full, 4.4f)
        assertEquals(1f, f.logo, 0.01f)
    }

    @Test fun valuesStayInRange() {
        for (mode in listOf(BootMode.Full, BootMode.Short)) {
            val total = BootTimeline.durationMs(mode) / 1000f
            for (i in 0..500) {
                val p = BootTimeline.at(mode, i * total / 500)
                listOf(p.blackout, p.beam, p.particles, p.flash, p.logo).forEach { assertTrue(it in 0f..1f) }
            }
        }
    }
}
