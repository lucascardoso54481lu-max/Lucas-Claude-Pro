package com.lucas.lpps3.core.input

import android.view.KeyEvent
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test

class ButtonProfileTest {
    @Test fun rebind_removesOldKeyForSameAction() {
        val p = ButtonProfile(mapOf(KeyEvent.KEYCODE_BUTTON_A to LauncherAction.Confirm))
        val q = p.rebind(KeyEvent.KEYCODE_BUTTON_X, LauncherAction.Confirm)
        assertNull(q.actionFor(KeyEvent.KEYCODE_BUTTON_A))
        assertEquals(LauncherAction.Confirm, q.actionFor(KeyEvent.KEYCODE_BUTTON_X))
    }

    @Test fun rebind_overwritesKeyUsedByOtherAction() {
        val p = ButtonProfile(mapOf(KeyEvent.KEYCODE_BUTTON_A to LauncherAction.Confirm))
        val q = p.rebind(KeyEvent.KEYCODE_BUTTON_A, LauncherAction.Back)
        assertEquals(LauncherAction.Back, q.actionFor(KeyEvent.KEYCODE_BUTTON_A))
        assertFalse(q.bindings.containsValue(LauncherAction.Confirm))
    }

    @Test fun json_roundTrip() {
        val p = DefaultProfiles.forFamily(GamepadFamily.PlayStation)
        assertEquals(p, Json.decodeFromString<ButtonProfile>(Json.encodeToString(p)))
    }

    // Revisão final, item 3: teclas de segurança (BACK, ENTER, DPAD_CENTER) continuam valendo após remapear.
    @Test fun rebind_keepsFallbackKeys() {
        val p = DefaultProfiles.forFamily(GamepadFamily.Generic)
        val q = p.rebind(KeyEvent.KEYCODE_BUTTON_X, LauncherAction.Back)
        assertNull(q.actionFor(KeyEvent.KEYCODE_BUTTON_B))
        assertEquals(LauncherAction.Back, q.actionFor(KeyEvent.KEYCODE_BACK))
        assertEquals(LauncherAction.Back, q.actionFor(KeyEvent.KEYCODE_BUTTON_X))
    }
}
