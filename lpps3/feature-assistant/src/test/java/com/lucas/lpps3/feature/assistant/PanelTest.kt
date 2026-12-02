package com.lucas.lpps3.feature.assistant

import org.junit.Assert.assertEquals
import org.junit.Test

class PanelTest {
    @Test fun gridMovesAndClamps() {
        var g = FocusGrid(listOf(2, 4, 3))
        g = g.move(Dir.Down).move(Dir.Right).move(Dir.Right).move(Dir.Right).move(Dir.Right)
        assertEquals(1 to 3, g.row to g.col)
        g = g.move(Dir.Down)
        assertEquals(2 to 2, g.row to g.col)
        g = g.move(Dir.Up).move(Dir.Up).move(Dir.Up)
        assertEquals(0 to 1, g.row to g.col)
    }

    @Test fun emptyRowsAreSkipped() {
        val g = FocusGrid(listOf(0, 3)).move(Dir.Up)
        assertEquals(1, g.row)
    }

    @Test fun keyboardTypesDeletesAndSends() {
        var k = Keyboard()
        k = k.press("O").press("L").press("A").press(Keyboard.SPACE).press("?")
        assertEquals("OLA ?", k.text)
        k = k.press(Keyboard.DELETE).press(Keyboard.DELETE)
        assertEquals("OLA", k.text)
        assertEquals(true, Keyboard.SEND in Keyboard.rows.last())
    }
}
