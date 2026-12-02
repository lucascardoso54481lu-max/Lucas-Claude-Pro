package com.lucas.lpps3.core.ui.background

import kotlin.math.abs
import kotlin.math.exp

/**
 * Tempo das ondas com velocidade ajustável: a fase é acumulada (fase += dt × velocidade), então mudar
 * a velocidade nunca faz a onda pular. A velocidade vai até o alvo em ~300 ms (curva suave).
 */
class WaveClock(initialSpeed: Float) {
    var speed: Float = initialSpeed
        private set
    var phase: Float = 0f
        private set

    fun advance(dtSeconds: Float, target: Float) {
        val dt = dtSeconds.coerceIn(0f, 0.1f)
        speed += (target - speed) * (1f - exp(-dt / SMOOTH_S))
        if (abs(target - speed) < 0.001f) speed = target
        phase += dt * speed
    }

    /** Parou de mudar (para não redesenhar à toa quando as ondas estão pausadas). */
    fun settled(target: Float) = speed == target

    companion object {
        /** Constante da curva: ~95% do caminho em 300 ms. */
        private const val SMOOTH_S = 0.1f
        const val DEFAULT_SPEED = 1.3f
        const val MIN_SPEED = 0.25f
        const val MAX_SPEED = 2.0f

        fun label(v: Float) = when {
            v < 0.5f -> "Muito lento"
            v < 0.95f -> "Lento"
            v < 1.55f -> "Normal"
            else -> "Rápido"
        }
    }
}
