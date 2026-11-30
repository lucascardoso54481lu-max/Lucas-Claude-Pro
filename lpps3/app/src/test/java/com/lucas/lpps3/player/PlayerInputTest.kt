package com.lucas.lpps3.player

import android.view.KeyEvent
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PlayerInputTest {
    @Test fun menuComboDetected() {
        val held = PlayerInput()
        held.onKey(KeyEvent.KEYCODE_BUTTON_SELECT, down = true)
        assertTrue(held.onKey(KeyEvent.KEYCODE_BUTTON_START, down = true))
    }

    @Test fun startAloneGoesToGame() = assertFalse(PlayerInput().onKey(KeyEvent.KEYCODE_BUTTON_START, down = true))

    @Test fun releaseClearsCombo() {
        val held = PlayerInput()
        held.onKey(KeyEvent.KEYCODE_BUTTON_SELECT, down = true)
        held.onKey(KeyEvent.KEYCODE_BUTTON_SELECT, down = false)
        assertFalse(held.onKey(KeyEvent.KEYCODE_BUTTON_START, down = true))
    }

    @Test fun backOpensMenu() = assertTrue(PlayerInput().onKey(KeyEvent.KEYCODE_BACK, down = true))
}
