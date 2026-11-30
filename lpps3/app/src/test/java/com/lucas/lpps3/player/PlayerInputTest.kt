package com.lucas.lpps3.player

import android.view.KeyEvent
import org.junit.Assert.assertEquals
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

    // Revisão etapa 8, importante 4: o LibretroDroid espera A/B e X/Y trocados (como faz no onKeyDown dele).
    @Test fun faceButtonsSwappedForCore() {
        assertEquals(KeyEvent.KEYCODE_BUTTON_B, PlayerInput.forCore(KeyEvent.KEYCODE_BUTTON_A))
        assertEquals(KeyEvent.KEYCODE_BUTTON_A, PlayerInput.forCore(KeyEvent.KEYCODE_BUTTON_B))
        assertEquals(KeyEvent.KEYCODE_BUTTON_Y, PlayerInput.forCore(KeyEvent.KEYCODE_BUTTON_X))
        assertEquals(KeyEvent.KEYCODE_BUTTON_X, PlayerInput.forCore(KeyEvent.KEYCODE_BUTTON_Y))
        assertEquals(KeyEvent.KEYCODE_BUTTON_START, PlayerInput.forCore(KeyEvent.KEYCODE_BUTTON_START))
    }

    @Test fun heldButtonsReleasedWhenMenuOpens() {
        val i = PlayerInput()
        i.onKey(KeyEvent.KEYCODE_BUTTON_SELECT, down = true)
        i.onKey(KeyEvent.KEYCODE_BUTTON_START, down = true)
        assertEquals(setOf(KeyEvent.KEYCODE_BUTTON_SELECT, KeyEvent.KEYCODE_BUTTON_START), i.held())
    }
}
