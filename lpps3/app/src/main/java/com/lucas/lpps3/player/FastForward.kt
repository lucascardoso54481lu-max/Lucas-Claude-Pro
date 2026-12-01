package com.lucas.lpps3.player

/** Avanço rápido do jogo: desligado = 1x; ligado = [speed]x (2 a 4). */
class FastForward(speed: Int) {
    private val speed = speed.coerceIn(2, 4)

    var active: Boolean = false
        private set

    val frameSpeed: Int get() = if (active) speed else 1

    /** Liga/desliga e devolve a velocidade a aplicar no motor. */
    fun toggle(): Int {
        active = !active
        return frameSpeed
    }
}
