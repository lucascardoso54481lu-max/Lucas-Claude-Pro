package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.Direction
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class DirectionDeduperTest {
    @Test fun sameDirectionSameDeviceWithinWindow_rejected() {
        val d = DirectionDeduper(30)
        assertTrue(d.accept(5, Direction.Up, 1000))
        assertFalse(d.accept(5, Direction.Up, 1020))
    }

    @Test fun afterWindow_accepted() {
        val d = DirectionDeduper(30)
        d.accept(5, Direction.Up, 1000)
        assertTrue(d.accept(5, Direction.Up, 1031))
    }

    @Test fun otherDevice_accepted() {
        val d = DirectionDeduper(30)
        d.accept(5, Direction.Up, 1000)
        assertTrue(d.accept(6, Direction.Up, 1010))
    }
}
