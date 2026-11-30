package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.coroutines.channels.BufferOverflow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import javax.inject.Inject
import javax.inject.Singleton

/** Canal único de ações para a interface. */
@Singleton
class InputBus @Inject constructor() {
    private val _actions = MutableSharedFlow<LauncherAction>(
        extraBufferCapacity = 16,
        onBufferOverflow = BufferOverflow.DROP_OLDEST,
    )
    val actions: SharedFlow<LauncherAction> = _actions.asSharedFlow()

    fun emit(action: LauncherAction) {
        _actions.tryEmit(action)
    }
}
