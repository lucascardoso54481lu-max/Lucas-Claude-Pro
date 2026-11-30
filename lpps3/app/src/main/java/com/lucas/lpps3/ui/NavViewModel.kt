package com.lucas.lpps3.ui

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.backup.BackupService
import kotlinx.coroutines.launch
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.model.GamepadInfo
import com.lucas.lpps3.core.input.model.LauncherAction
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject

/** Acesso da navegação às ações do controle e aos controles conectados. */
@HiltViewModel
class NavViewModel @Inject constructor(
    bus: InputBus,
    manager: GamepadManager,
    private val backup: BackupService,
) : ViewModel() {
    val actions: SharedFlow<LauncherAction> = bus.actions
    val gamepads: StateFlow<List<GamepadInfo>> = manager.gamepads

    fun exportBackup(target: Uri, onDone: (String) -> Unit) = viewModelScope.launch { onDone(backup.export(target)) }

    fun restoreBackup(source: Uri, onDone: (String) -> Unit) = viewModelScope.launch { onDone(backup.restore(source)) }
}
