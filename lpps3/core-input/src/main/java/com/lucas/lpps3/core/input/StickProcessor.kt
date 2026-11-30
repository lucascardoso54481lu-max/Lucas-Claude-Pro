package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.Direction
import kotlin.math.abs
import kotlin.math.sqrt

/** Transforma analógico e D-pad em HAT numa direção, com zona morta radial. */
class StickProcessor(var deadzone: Float = 0.25f) {

    fun direction(snapshot: AxisSnapshot): Direction? {
        // D-pad em HAT tem prioridade sobre o analógico.
        if (abs(snapshot.hatX) >= HAT_THRESHOLD || abs(snapshot.hatY) >= HAT_THRESHOLD) {
            return dominant(snapshot.hatX, snapshot.hatY)
        }
        val magnitude = sqrt(snapshot.x * snapshot.x + snapshot.y * snapshot.y)
        if (magnitude < deadzone) return null
        return dominant(snapshot.x, snapshot.y)
    }

    private fun dominant(x: Float, y: Float): Direction =
        if (abs(x) > abs(y)) {
            if (x > 0) Direction.Right else Direction.Left
        } else {
            if (y > 0) Direction.Down else Direction.Up
        }

    private companion object {
        const val HAT_THRESHOLD = 0.5f
    }
}
