package com.lucas.lpps3.ui.xmb

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ItemLayoutTest {
    private val row = 72f
    private val gap = 120f

    @Test fun focusedSitsOnAnchor() = assertEquals(0f, ItemLayout.offset(index = 5, position = 5f, rowHeight = row, gapAbove = gap), 0.001f)

    @Test fun nextIsOneRowBelow() = assertEquals(row, ItemLayout.offset(6, 5f, row, gap), 0.001f)

    @Test fun previousJumpsAboveCategoryBar() = assertEquals(-row - gap, ItemLayout.offset(4, 5f, row, gap), 0.001f)

    @Test fun continuousWhileScrolling() {
        // Durante a animação de 4 → 5, o item 4 sobe suave (sem salto).
        val a = ItemLayout.offset(4, 4.49f, row, gap)
        val b = ItemLayout.offset(4, 4.51f, row, gap)
        assertTrue(kotlin.math.abs(a - b) < 5f)
    }

    @Test fun visibleRangeClamped() {
        assertEquals(0..8, ItemLayout.visibleRange(focused = 0, count = 100, above = 6, below = 8))
        assertEquals(44..49, ItemLayout.visibleRange(focused = 49, count = 50, above = 5, below = 8))
        assertEquals(IntRange.EMPTY, ItemLayout.visibleRange(focused = 0, count = 0, above = 6, below = 8))
    }
}
