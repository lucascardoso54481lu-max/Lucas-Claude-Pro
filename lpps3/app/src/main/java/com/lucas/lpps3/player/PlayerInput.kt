package com.lucas.lpps3.player

import android.view.KeyEvent

/** Decide quando abrir o menu do jogo: Select+Start juntos, ou Voltar. O resto vai para o núcleo. */
class PlayerInput {
    private val held = mutableSetOf<Int>()

    /** Devolve true se deve abrir o menu. */
    fun onKey(keyCode: Int, down: Boolean): Boolean {
        if (down) held += keyCode else held -= keyCode
        if (!down) return false
        if (keyCode == KeyEvent.KEYCODE_BACK) return true
        return KeyEvent.KEYCODE_BUTTON_SELECT in held && KeyEvent.KEYCODE_BUTTON_START in held
    }

    fun clear() = held.clear()
}
