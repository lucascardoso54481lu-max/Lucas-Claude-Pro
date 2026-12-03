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

    /** Select + L1 tira uma foto da tela (o L1 não vai para o núcleo). */
    fun isScreenshotCombo(keyCode: Int, down: Boolean): Boolean =
        down && keyCode == KeyEvent.KEYCODE_BUTTON_L1 && KeyEvent.KEYCODE_BUTTON_SELECT in held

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

/** Menu de pausa pelo eixo da setinha (hat) ou pelo analógico: um passo por empurrão, sem repetir segurando. */
class MenuStick(private val threshold: Float = 0.5f) {
    private var held = 0

    /** -1 = sobe, 1 = desce, 0 = nada novo. */
    fun update(hatY: Float, stickY: Float): Int {
        val y = if (kotlin.math.abs(hatY) >= threshold) hatY else stickY
        val dir = when {
            y >= threshold -> 1
            y <= -threshold -> -1
            else -> 0
        }
        val step = if (dir != 0 && dir != held) dir else 0
        held = dir
        return step
    }
}

/**
 * Só manda a setinha ao núcleo quando ela muda: mandar (0,0) a cada movimento de outro eixo
 * soltaria a direção apertada pelos botões da setinha.
 */
class DpadChanges {
    private var lastX = Float.NaN
    private var lastY = Float.NaN

    fun changed(x: Float, y: Float): Boolean {
        if (x == lastX && y == lastY) return false
        lastX = x
        lastY = y
        return true
    }
}
