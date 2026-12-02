package com.lucas.lpps3.ui.status

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class StatusFormatTest {
    @Test fun clockPads() = assertEquals("09:05", formatClock(9, 5))
    @Test fun clockAfternoon() = assertEquals("21:30", formatClock(21, 30))
    @Test fun batteryInvalid_null() {
        assertNull(batteryPercent(-1, 100))
        assertNull(batteryPercent(50, 0))
    }
    @Test fun battery_percent() = assertEquals(73, batteryPercent(73, 100))
    @Test fun battery_scaled() = assertEquals(50, batteryPercent(128, 256))

    @Test fun dateTimeLikeTheConsole() = assertEquals("2/12 9:40", formatDateTime(day = 2, month = 12, hour = 9, minute = 40))
    @Test fun dateTimePadsMinutes() = assertEquals("15/1 21:05", formatDateTime(day = 15, month = 1, hour = 21, minute = 5))
}
