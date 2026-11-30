package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.Direction

/**
 * Repetição ao segurar uma direção: emite na hora, espera [initialDelayMs]
 * e depois emite a cada [intervalMs]. Soltar (null) para tudo.
 */
class RepeatController(val initialDelayMs: Long = 400, val intervalMs: Long = 120) {
    private var current: Direction? = null
    private var nextEmitAt: Long = 0

    fun update(direction: Direction?, nowMs: Long): Direction? {
        if (direction == null) {
            reset()
            return null
        }
        if (direction != current) {
            current = direction
            nextEmitAt = nowMs + initialDelayMs
            return direction
        }
        if (nowMs >= nextEmitAt) {
            nextEmitAt = nowMs + intervalMs
            return direction
        }
        return null
    }

    fun reset() {
        current = null
        nextEmitAt = 0
    }
}
