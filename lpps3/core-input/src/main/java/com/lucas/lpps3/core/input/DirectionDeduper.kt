package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.Direction

/**
 * Alguns controles mandam o mesmo aperto do D-pad duas vezes (como tecla e como eixo HAT).
 * Ignora a mesma direção do mesmo controle dentro de [windowMs].
 */
class DirectionDeduper(val windowMs: Long = 30) {
    private val last = HashMap<Int, Pair<Direction, Long>>()

    fun accept(deviceId: Int, direction: Direction, nowMs: Long): Boolean {
        val previous = last[deviceId]
        last[deviceId] = direction to nowMs
        return !(previous != null && previous.first == direction && nowMs - previous.second <= windowMs)
    }
}
