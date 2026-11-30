package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.GamepadInfo
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map

class FakeGamepadSource(initial: List<GamepadInfo> = emptyList()) : GamepadSource {
    val devices = initial.toMutableList()
    private var onAdded: ((GamepadInfo) -> Unit)? = null
    private var onRemoved: ((Int) -> Unit)? = null

    override fun current(): List<GamepadInfo> = devices.toList()

    override fun listen(onAdded: (GamepadInfo) -> Unit, onRemoved: (Int) -> Unit): AutoCloseable {
        this.onAdded = onAdded
        this.onRemoved = onRemoved
        return AutoCloseable { this.onAdded = null; this.onRemoved = null }
    }

    fun connect(info: GamepadInfo) { devices += info; onAdded?.invoke(info) }
    fun disconnect(deviceId: Int) { devices.removeAll { it.deviceId == deviceId }; onRemoved?.invoke(deviceId) }
}

class FakeProfileStore : ProfileStore {
    val saved = MutableStateFlow<Map<String, ButtonProfile>>(emptyMap())
    val cleared = mutableListOf<String>()

    override fun profile(descriptor: String): Flow<ButtonProfile?> = saved.map { it[descriptor] }
    override suspend fun save(descriptor: String, profile: ButtonProfile) { saved.value = saved.value + (descriptor to profile) }
    override suspend fun clear(descriptor: String) { cleared += descriptor; saved.value = saved.value - descriptor }
}

class FakeInputSettingsStore(value: Float = InputSettingsStore.DEFAULT_DEADZONE) : InputSettingsStore {
    private val state = MutableStateFlow(value)
    override val deadzone: Flow<Float> = state
    override suspend fun setDeadzone(value: Float) { state.value = value }
}
