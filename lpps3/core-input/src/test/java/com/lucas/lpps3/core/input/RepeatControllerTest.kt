package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.Direction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RepeatControllerTest {
    @Test fun firstPress_emitsImmediately() {
        val r = RepeatController(400, 120)
        assertEquals(Direction.Down, r.update(Direction.Down, 0))
    }

    @Test fun holding_waitsInitialDelay() {
        val r = RepeatController(400, 120)
        r.update(Direction.Down, 0)
        assertNull(r.update(Direction.Down, 399))
        assertEquals(Direction.Down, r.update(Direction.Down, 400))
    }

    @Test fun holding_thenInterval() {
        val r = RepeatController(400, 120)
        r.update(Direction.Down, 0)
        r.update(Direction.Down, 400)
        assertNull(r.update(Direction.Down, 519))
        assertEquals(Direction.Down, r.update(Direction.Down, 520))
    }

    @Test fun release_stops() {
        val r = RepeatController(400, 120)
        r.update(Direction.Down, 0)
        assertNull(r.update(null, 100))
        assertNull(r.update(null, 1000))
    }

    @Test fun changeDirection_emitsImmediately() {
        val r = RepeatController(400, 120)
        r.update(Direction.Down, 0)
        assertEquals(Direction.Left, r.update(Direction.Left, 50))
    }
}
