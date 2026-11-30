package com.lucas.lpps3.feature.emulators.launch

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class PlaySessionTest {
    private var now = 0L
    private val session = PlaySession { now }

    @Test fun normalSessionCounted() {
        now = 1_000; assertTrue(session.start("g1"))
        now = 61_000
        assertEquals("g1" to 60_000L, session.finish())
    }

    @Test fun shortSessionNotCounted() {
        now = 1_000; session.start("g1")
        now = 5_999
        assertNull(session.finish())
    }

    @Test fun doubleStartRejected() {
        now = 1_000; assertTrue(session.start("g1"))
        now = 1_500; assertFalse(session.start("g1"))
        now = 4_000; assertTrue(session.start("g2"))
    }

    @Test fun finishWithoutStart_null() = assertNull(session.finish())

    @Test fun finishClears() {
        now = 0; session.start("g1")
        now = 10_000; session.finish()
        assertNull(session.finish())
    }

    @Test fun isActiveWhilePlaying() {
        assertFalse(session.isActive)
        session.start("g1")
        assertTrue(session.isActive)
    }
}
