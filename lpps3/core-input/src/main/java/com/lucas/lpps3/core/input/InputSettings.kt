package com.lucas.lpps3.core.input

import kotlinx.coroutines.flow.Flow

interface InputSettingsStore {
    /** Zona morta do analógico, de [MIN_DEADZONE] a [MAX_DEADZONE]. */
    val deadzone: Flow<Float>
    suspend fun setDeadzone(value: Float)

    companion object {
        const val DEFAULT_DEADZONE = 0.25f
        const val MIN_DEADZONE = 0.05f
        const val MAX_DEADZONE = 0.6f
    }
}
