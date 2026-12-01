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

    /** Select + R1 liga/desliga o avanço rápido (o R1 não vai para o núcleo). */
    fun isFastForwardCombo(keyCode: Int, down: Boolean): Boolean =
        down && keyCode == KeyEvent.KEYCODE_BUTTON_R1 && KeyEvent.KEYCODE_BUTTON_SELECT in held

    /** Botões apertados agora (para soltá-los no núcleo quando o menu abre). */
    fun held(): Set<Int> = held.toSet()

    companion object {
        /**
         * O LibretroDroid espera A↔B e X↔Y trocados em relação ao KeyEvent do Android
         * (é o que o onKeyDown dele faz); sem isso o botão de baixo vira o da direita.
         */
        fun forCore(keyCode: Int): Int = when (keyCode) {
            KeyEvent.KEYCODE_BUTTON_A -> KeyEvent.KEYCODE_BUTTON_B
            KeyEvent.KEYCODE_BUTTON_B -> KeyEvent.KEYCODE_BUTTON_A
            KeyEvent.KEYCODE_BUTTON_X -> KeyEvent.KEYCODE_BUTTON_Y
            KeyEvent.KEYCODE_BUTTON_Y -> KeyEvent.KEYCODE_BUTTON_X
            else -> keyCode
        }
    }
}
