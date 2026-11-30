package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject
import javax.inject.Singleton

data class RawKey(
    val deviceName: String,
    val keyCode: Int,
    val keyName: String,
    val isDown: Boolean,
    val mapped: LauncherAction?,
)

/** Último evento cru de cada tipo, para a tela de teste do controle. */
@Singleton
class RawInputLog @Inject constructor() {
    private val _lastKey = MutableStateFlow<RawKey?>(null)
    val lastKey: StateFlow<RawKey?> = _lastKey.asStateFlow()

    private val _axes = MutableStateFlow<AxisSnapshot?>(null)
    val axes: StateFlow<AxisSnapshot?> = _axes.asStateFlow()

    fun recordKey(key: RawKey) {
        _lastKey.value = key
    }

    fun recordAxes(snapshot: AxisSnapshot) {
        _axes.value = snapshot
    }
}
