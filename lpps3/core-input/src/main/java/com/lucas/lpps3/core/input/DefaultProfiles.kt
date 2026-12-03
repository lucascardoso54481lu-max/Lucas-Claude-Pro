package com.lucas.lpps3.core.input

import android.view.KeyEvent
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.LauncherAction

object DefaultProfiles {

    private val common: Map<Int, LauncherAction> = mapOf(
        KeyEvent.KEYCODE_BACK to LauncherAction.Back,
        KeyEvent.KEYCODE_DPAD_CENTER to LauncherAction.Confirm,
        KeyEvent.KEYCODE_ENTER to LauncherAction.Confirm,
        KeyEvent.KEYCODE_BUTTON_START to LauncherAction.Options,
        KeyEvent.KEYCODE_BUTTON_SELECT to LauncherAction.Search,
        KeyEvent.KEYCODE_BUTTON_L1 to LauncherAction.PrevCategory,
        KeyEvent.KEYCODE_BUTTON_R1 to LauncherAction.NextCategory,
        KeyEvent.KEYCODE_BUTTON_THUMBL to LauncherAction.Assistant,
        KeyEvent.KEYCODE_BUTTON_Y to LauncherAction.Voice,
        KeyEvent.KEYCODE_BUTTON_X to LauncherAction.Favorite,
        KeyEvent.KEYCODE_BUTTON_R2 to LauncherAction.Sort,
        KeyEvent.KEYCODE_DPAD_UP to LauncherAction.Up,
        KeyEvent.KEYCODE_DPAD_DOWN to LauncherAction.Down,
        KeyEvent.KEYCODE_DPAD_LEFT to LauncherAction.Left,
        KeyEvent.KEYCODE_DPAD_RIGHT to LauncherAction.Right,
    )

    private val standard = ButtonProfile(
        common + mapOf(
            KeyEvent.KEYCODE_BUTTON_A to LauncherAction.Confirm,
            KeyEvent.KEYCODE_BUTTON_B to LauncherAction.Back,
        ),
    )

    // Layout Nintendo: o botão da direita confirma.
    private val nintendo = ButtonProfile(
        common + mapOf(
            KeyEvent.KEYCODE_BUTTON_B to LauncherAction.Confirm,
            KeyEvent.KEYCODE_BUTTON_A to LauncherAction.Back,
        ),
    )

    fun forFamily(family: GamepadFamily): ButtonProfile = when (family) {
        GamepadFamily.Nintendo -> nintendo
        GamepadFamily.Xbox, GamepadFamily.PlayStation, GamepadFamily.Generic -> standard
    }
}
