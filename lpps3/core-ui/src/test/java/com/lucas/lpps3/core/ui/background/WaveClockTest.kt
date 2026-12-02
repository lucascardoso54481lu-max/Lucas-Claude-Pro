package com.lucas.lpps3.core.ui.background

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WaveClockTest {
    private fun run(c: WaveClock, seconds: Float, target: Float) {
        repeat((seconds * 60).toInt()) { c.advance(1f / 60, target) }
    }

    @Test fun steadySpeedAdvancesPhase() {
        val c = WaveClock(initialSpeed = 1.3f)
        run(c, 1f, 1.3f)
        assertEquals(1.3f, c.phase, 0.02f)
    }

    @Test fun changeIsSmoothAndReachesTargetIn300ms() {
        val c = WaveClock(initialSpeed = 1f)
        c.advance(1f / 60, 2f)
        assertTrue("sem pulo: ${c.speed}", c.speed < 1.3f)
        run(c, 0.3f, 2f)
        assertTrue("chegou: ${c.speed}", c.speed > 1.9f)
    }

    @Test fun phaseNeverJumpsBackward() {
        val c = WaveClock(initialSpeed = 2f)
        run(c, 1f, 2f)
        val before = c.phase
        c.advance(1f / 60, 0.25f)
        assertTrue(c.phase >= before)
        assertTrue(c.phase - before < 0.05f)
    }

    @Test fun pausedStops() {
        val c = WaveClock(initialSpeed = 1.3f)
        run(c, 1f, 0f)
        assertTrue(c.settled(0f))
        val p = c.phase
        run(c, 1f, 0f)
        assertEquals(p, c.phase, 0.0001f)
    }

    @Test fun labels() {
        assertEquals("Muito lento", WaveClock.label(0.3f))
        assertEquals("Lento", WaveClock.label(0.7f))
        assertEquals("Normal", WaveClock.label(1.3f))
        assertEquals("Rápido", WaveClock.label(1.8f))
    }
}
