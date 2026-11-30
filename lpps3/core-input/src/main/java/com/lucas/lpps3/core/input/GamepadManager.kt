package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.GamepadInfo
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.concurrent.CopyOnWriteArrayList

sealed interface GamepadEvent {
    data class Connected(val info: GamepadInfo) : GamepadEvent
    data class Disconnected(val info: GamepadInfo) : GamepadEvent
}

/** Lista de controles conectados, atualizada em tempo real. */
class GamepadManager(private val source: GamepadSource) {

    private val _gamepads = MutableStateFlow<List<GamepadInfo>>(emptyList())
    val gamepads: StateFlow<List<GamepadInfo>> = _gamepads.asStateFlow()

    private val _events = MutableSharedFlow<GamepadEvent>(extraBufferCapacity = 8)
    val events: SharedFlow<GamepadEvent> = _events.asSharedFlow()

    private val listeners = CopyOnWriteArrayList<(GamepadEvent) -> Unit>()
    private var handle: AutoCloseable? = null

    /** Aviso síncrono (usado pelo InputRouter para parar a repetição na hora). */
    fun addListener(listener: (GamepadEvent) -> Unit) {
        listeners += listener
    }

    fun start() {
        if (handle != null) return
        // Publica o que mudou enquanto estava parado (e anuncia os controles já presentes).
        val before = _gamepads.value
        val now = source.current()
        _gamepads.value = now
        before.filter { old -> now.none { it.deviceId == old.deviceId } }
            .forEach { publish(GamepadEvent.Disconnected(it)) }
        now.filter { new -> before.none { it.deviceId == new.deviceId } }
            .forEach { publish(GamepadEvent.Connected(it)) }
        handle = source.listen(onAdded = ::onAdded, onRemoved = ::onRemoved)
    }

    fun stop() {
        handle?.close()
        handle = null
    }

    fun byDeviceId(id: Int): GamepadInfo? = _gamepads.value.firstOrNull { it.deviceId == id }

    private fun onAdded(info: GamepadInfo) {
        val existing = byDeviceId(info.deviceId)
        _gamepads.value = _gamepads.value.filterNot { it.deviceId == info.deviceId } + info
        if (existing == null) publish(GamepadEvent.Connected(info))
    }

    private fun onRemoved(deviceId: Int) {
        val info = byDeviceId(deviceId) ?: return
        _gamepads.value = _gamepads.value.filterNot { it.deviceId == deviceId }
        publish(GamepadEvent.Disconnected(info))
    }

    private fun publish(event: GamepadEvent) {
        listeners.forEach { it(event) }
        _events.tryEmit(event)
    }
}
