package com.lucas.lpps3.ui.status

import com.lucas.lpps3.core.input.model.GamepadFamily
import org.junit.Assert.assertEquals
import org.junit.Test

class ButtonGlyphsTest {
    @Test fun psGlyphs() {
        assertEquals("✕", ButtonGlyphs.confirm(GamepadFamily.PlayStation))
        assertEquals("◯", ButtonGlyphs.back(GamepadFamily.PlayStation))
    }

    @Test fun xboxGlyphs() {
        assertEquals("A", ButtonGlyphs.confirm(GamepadFamily.Xbox))
        assertEquals("B", ButtonGlyphs.back(GamepadFamily.Xbox))
    }

    @Test fun genericGlyphs() = assertEquals("A", ButtonGlyphs.confirm(GamepadFamily.Generic))
}
