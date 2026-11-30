package com.lucas.lpps3.ui.status

import androidx.lifecycle.ViewModel
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.model.GamepadInfo
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject

@HiltViewModel
class StatusViewModel @Inject constructor(manager: GamepadManager) : ViewModel() {
    val gamepads: StateFlow<List<GamepadInfo>> = manager.gamepads
}
