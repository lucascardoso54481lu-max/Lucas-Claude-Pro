package com.lucas.lpps3.core.input

import android.view.KeyEvent
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.LauncherAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class DefaultProfilesTest {
    @Test fun generic_basics() {
        val p = DefaultProfiles.forFamily(GamepadFamily.Generic)
        assertEquals(LauncherAction.Confirm, p.actionFor(KeyEvent.KEYCODE_BUTTON_A))
        assertEquals(LauncherAction.Back, p.actionFor(KeyEvent.KEYCODE_BUTTON_B))
        assertEquals(LauncherAction.Back, p.actionFor(KeyEvent.KEYCODE_BACK))
        assertEquals(LauncherAction.Confirm, p.actionFor(KeyEvent.KEYCODE_DPAD_CENTER))
        assertEquals(LauncherAction.Options, p.actionFor(KeyEvent.KEYCODE_BUTTON_START))
        assertEquals(LauncherAction.Search, p.actionFor(KeyEvent.KEYCODE_BUTTON_SELECT))
        assertEquals(LauncherAction.PrevCategory, p.actionFor(KeyEvent.KEYCODE_BUTTON_L1))
        assertEquals(LauncherAction.NextCategory, p.actionFor(KeyEvent.KEYCODE_BUTTON_R1))
        assertEquals(LauncherAction.Up, p.actionFor(KeyEvent.KEYCODE_DPAD_UP))
    }

    @Test fun nintendo_swapsConfirmBack() {
        val p = DefaultProfiles.forFamily(GamepadFamily.Nintendo)
        assertEquals(LauncherAction.Confirm, p.actionFor(KeyEvent.KEYCODE_BUTTON_B))
        assertEquals(LauncherAction.Back, p.actionFor(KeyEvent.KEYCODE_BUTTON_A))
    }

    @Test fun volumeNeverBound() {
        GamepadFamily.entries.forEach { f ->
            assertNull(DefaultProfiles.forFamily(f).actionFor(KeyEvent.KEYCODE_VOLUME_UP))
        }
    }

    @Test fun squareFavoritesAndTriangleTalks() {
        val p = DefaultProfiles.forFamily(com.lucas.lpps3.core.input.model.GamepadFamily.PlayStation)
        assertEquals(LauncherAction.Favorite, p.actionFor(android.view.KeyEvent.KEYCODE_BUTTON_X))
        assertEquals(LauncherAction.Voice, p.actionFor(android.view.KeyEvent.KEYCODE_BUTTON_Y))
    }
}
