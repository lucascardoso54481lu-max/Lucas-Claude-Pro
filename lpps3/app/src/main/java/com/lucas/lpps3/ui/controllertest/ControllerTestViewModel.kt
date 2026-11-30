package com.lucas.lpps3.ui.controllertest

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.core.input.AxisSnapshot
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.RawInputLog
import com.lucas.lpps3.core.input.RawKey
import com.lucas.lpps3.core.input.model.GamepadInfo
import com.lucas.lpps3.core.input.model.LauncherAction
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ControllerTestViewModel @Inject constructor(
    manager: GamepadManager,
    rawInputLog: RawInputLog,
    bus: InputBus,
) : ViewModel() {

    val gamepads: StateFlow<List<GamepadInfo>> = manager.gamepads
    val lastKey: StateFlow<RawKey?> = rawInputLog.lastKey
    val axes: StateFlow<AxisSnapshot?> = rawInputLog.axes

    private val _actionCount = MutableStateFlow(0)
    val actionCount: StateFlow<Int> = _actionCount.asStateFlow()

    private val _remapRequests = MutableSharedFlow<String>(extraBufferCapacity = 1)

    /** Start (Opções) pede o remapeamento do primeiro controle conectado. */
    val remapRequests: SharedFlow<String> = _remapRequests

    private val _lastAction = MutableStateFlow<LauncherAction?>(null)
    val lastAction: StateFlow<LauncherAction?> = _lastAction.asStateFlow()

    init {
        viewModelScope.launch {
            bus.actions.collect {
                _lastAction.value = it
                _actionCount.value += 1
                if (it == LauncherAction.Options) {
                    gamepads.value.firstOrNull()?.let { pad -> _remapRequests.tryEmit(pad.descriptor) }
                }
            }
        }
    }
}
