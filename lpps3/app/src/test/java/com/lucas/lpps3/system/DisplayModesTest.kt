package com.lucas.lpps3.system

import org.junit.Assert.assertEquals
import org.junit.Test

class DisplayModesTest {
    private val m60 = ModeInfo(1, 2340, 1080, 60f)
    private val m90 = ModeInfo(2, 2340, 1080, 90f)
    private val small120 = ModeInfo(3, 1560, 720, 120f)

    @Test fun picksHighestSameSize() = assertEquals(2, pickHighestRefresh(listOf(m60, m90), m60))

    @Test fun ignoresOtherResolutions() = assertEquals(2, pickHighestRefresh(listOf(m60, m90, small120), m60))

    @Test fun tieKeepsCurrent() = assertEquals(1, pickHighestRefresh(listOf(m60, ModeInfo(4, 2340, 1080, 60f)), m60))

    @Test fun onlyCurrent() = assertEquals(1, pickHighestRefresh(listOf(m60), m60))
}
