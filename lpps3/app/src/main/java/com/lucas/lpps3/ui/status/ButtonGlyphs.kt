package com.lucas.lpps3.ui.status

import com.lucas.lpps3.core.input.model.GamepadFamily

/** Símbolos dos botões na tela, conforme o tipo de controle conectado. */
object ButtonGlyphs {
    fun confirm(family: GamepadFamily): String = when (family) {
        GamepadFamily.PlayStation -> "✕"
        GamepadFamily.Xbox, GamepadFamily.Nintendo, GamepadFamily.Generic -> "A"
    }

    fun favorite(family: GamepadFamily): String = when (family) {
        GamepadFamily.PlayStation -> "□"
        GamepadFamily.Xbox, GamepadFamily.Nintendo, GamepadFamily.Generic -> "X"
    }

    fun back(family: GamepadFamily): String = when (family) {
        GamepadFamily.PlayStation -> "◯"
        GamepadFamily.Xbox, GamepadFamily.Nintendo, GamepadFamily.Generic -> "B"
    }
}
