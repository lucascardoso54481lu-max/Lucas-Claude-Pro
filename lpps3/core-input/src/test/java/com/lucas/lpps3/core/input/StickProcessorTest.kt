package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.Direction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class StickProcessorTest {
    private fun snap(x: Float = 0f, y: Float = 0f, hatX: Float = 0f, hatY: Float = 0f) =
        AxisSnapshot(x, y, hatX, hatY, 0f, 0f)

    @Test fun insideDeadzone_null() = assertNull(StickProcessor(0.25f).direction(snap(0.2f, 0.1f)))
    @Test fun rightStick_right() = assertEquals(Direction.Right, StickProcessor(0.25f).direction(snap(0.8f, 0.1f)))
    @Test fun dominantAxisWins() = assertEquals(Direction.Down, StickProcessor(0.25f).direction(snap(0.4f, 0.9f)))
    @Test fun hatBeatsStick() = assertEquals(Direction.Up, StickProcessor(0.25f).direction(snap(x = 0.9f, hatY = -1f)))
    @Test fun radialDeadzone() = assertNull(StickProcessor(0.25f).direction(snap(0.17f, 0.17f))) // magnitude ~0.24
}
