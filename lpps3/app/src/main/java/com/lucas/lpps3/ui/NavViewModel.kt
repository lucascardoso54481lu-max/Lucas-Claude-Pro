package com.lucas.lpps3.ui

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.backup.BackupService
import com.lucas.lpps3.update.SelfUpdater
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
    @dagger.hilt.android.qualifiers.ApplicationContext context: android.content.Context,
    bus: InputBus,
    manager: GamepadManager,
    private val backup: BackupService,
    private val weather: com.lucas.lpps3.weather.WeatherService,
) : ViewModel() {

    /** Depois de liberar a localização ou digitar a cidade (espera a configuração ser gravada). */
    fun refreshWeather() = viewModelScope.launch {
        kotlinx.coroutines.delay(400)
        runCatching { weather.refresh(force = true) }
    }

    val actions: SharedFlow<LauncherAction> = bus.actions
    val gamepads: StateFlow<List<GamepadInfo>> = manager.gamepads

    private val updater = SelfUpdater(context)

    init {
        // Ao abrir: avisa se há versão nova (sem baixar nada).
        viewModelScope.launch {
            updater.check()?.let { updateNotices.tryEmit("Nova versão do LPPS3 (${it.tag}). Vá em Configurações → Atualizar LPPS3.") }
        }
    }

    val updateNotices = kotlinx.coroutines.flow.MutableSharedFlow<String>(replay = 1, extraBufferCapacity = 4)

    fun selfUpdate(onMessage: (String) -> Unit) = viewModelScope.launch {
        onMessage("Procurando a versão nova…")
        val asset = updater.check()
        if (asset == null) {
            onMessage("Você já tem a versão mais nova (${updater.currentVersion}).")
            return@launch
        }
        onMessage("Baixando o LPPS3 ${asset.tag}…")
        onMessage(updater.update(asset) {})
    }

    fun exportBackup(target: Uri, onDone: (String) -> Unit) = viewModelScope.launch { onDone(backup.export(target)) }

    fun restoreBackup(source: Uri, onDone: (String) -> Unit) = viewModelScope.launch { onDone(backup.restore(source)) }
}
