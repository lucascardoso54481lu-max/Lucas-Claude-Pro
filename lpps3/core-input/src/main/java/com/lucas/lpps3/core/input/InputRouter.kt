package com.lucas.lpps3.core.input

import android.view.KeyEvent
import com.lucas.lpps3.core.input.model.Direction
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.input.model.toAction
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import java.util.concurrent.ConcurrentHashMap

data class RouteResult(val action: LauncherAction?, val consumed: Boolean)

/**
 * Traduz eventos crus de controle em [LauncherAction]s.
 * Teclas do sistema (volume, power) nunca são consumidas.
 */
class InputRouter(
    private val manager: GamepadManager,
    private val profiles: ProfileStore,
    settings: InputSettingsStore,
    private val scope: CoroutineScope,
    private val clock: () -> Long,
) : KeyCapture {
    /** Uma única fonte de repetição por controle: D-pad em tecla tem prioridade sobre eixos. */
    private class DeviceState {
        val repeat = RepeatController()
        var keyHeld: Direction? = null
        var axisHeld: Direction? = null
        /** Quando o botão de busca (Select) foi apertado; segurar abre o assistente. */
        var searchDownAt: Long? = null
        var assistantFired = false
        val held: Direction? get() = keyHeld ?: axisHeld
    }

    private val stick = StickProcessor()
    private val deduper = DirectionDeduper()
    private val states = ConcurrentHashMap<Int, DeviceState>()
    private val profileCache = ConcurrentHashMap<String, ButtonProfile>()
    private val watched = ConcurrentHashMap.newKeySet<String>()

    @Volatile private var capture: ((deviceId: Int, keyCode: Int) -> Unit)? = null

    init {
        scope.launch { settings.deadzone.collect { stick.deadzone = it } }
        manager.addListener { event ->
            when (event) {
                is GamepadEvent.Connected -> watch(event.info.descriptor)
                is GamepadEvent.Disconnected -> onDeviceRemoved(event.info.deviceId)
            }
        }
        manager.gamepads.value.forEach { watch(it.descriptor) }
    }

    /** Enquanto há um listener, teclas de controle vão para ele e não viram ações (remapeamento). */
    override fun setCapture(listener: ((deviceId: Int, keyCode: Int) -> Unit)?) {
        capture = listener
    }

    fun onKey(
        deviceId: Int,
        keyCode: Int,
        isDown: Boolean,
        repeatCount: Int,
        eventTimeMs: Long = clock(),
    ): RouteResult {
        if (keyCode in SYSTEM_KEYS) return RouteResult(null, consumed = false)

        capture?.let { listener ->
            if (isDown && repeatCount == 0) listener(deviceId, keyCode)
            return RouteResult(null, consumed = true)
        }

        val action = profileFor(deviceId).actionFor(keyCode)
        val direction = action?.toDirection()

        if (direction != null) {
            val state = states.getOrPut(deviceId) { DeviceState() }
            if (!isDown) {
                if (state.keyHeld == direction) {
                    state.keyHeld = null
                    update(deviceId, state, eventTimeMs)
                }
                return RouteResult(null, consumed = true)
            }
            // A repetição é feita pelo onTick; a repetição automática do sistema é ignorada.
            if (repeatCount > 0) return RouteResult(null, consumed = true)
            state.keyHeld = direction
            return RouteResult(update(deviceId, state, eventTimeMs), consumed = true)
        }

        if (action == LauncherAction.Search) {
            val state = states.getOrPut(deviceId) { DeviceState() }
            if (isDown) {
                if (repeatCount == 0) { state.searchDownAt = eventTimeMs; state.assistantFired = false }
                return RouteResult(null, consumed = true)
            }
            // Soltou antes de 600 ms: busca. Se o assistente já abriu, nada.
            val wasTap = state.searchDownAt != null && !state.assistantFired
            state.searchDownAt = null
            return RouteResult(if (wasTap) LauncherAction.Search else null, consumed = true)
        }

        if (!isDown || repeatCount > 0 || action == null) return RouteResult(null, consumed = true)
        return RouteResult(action, consumed = true)
    }

    fun onMotion(deviceId: Int, snapshot: AxisSnapshot, eventTimeMs: Long = clock()): RouteResult {
        val state = states.getOrPut(deviceId) { DeviceState() }
        state.axisHeld = stick.direction(snapshot)
        return RouteResult(update(deviceId, state, eventTimeMs), consumed = true)
    }

    /** Chamado a cada frame: gera a repetição de quem está segurando uma direção. */
    fun onTick(): LauncherAction? {
        val now = clock()
        for (state in states.values) {
            val down = state.searchDownAt ?: continue
            if (!state.assistantFired && now - down >= HOLD_FOR_ASSISTANT_MS) {
                state.assistantFired = true
                return LauncherAction.Assistant
            }
        }
        for ((deviceId, state) in states) {
            if (state.held == null) continue
            update(deviceId, state, now)?.let { return it }
        }
        return null
    }

    /** Solta tudo que estava "segurado" (perda de foco, app em segundo plano). */
    fun releaseAll() {
        states.clear()
    }

    private fun update(deviceId: Int, state: DeviceState, timeMs: Long): LauncherAction? {
        val emitted = state.repeat.update(state.held, timeMs) ?: return null
        return if (deduper.accept(deviceId, emitted, timeMs)) emitted.toAction() else null
    }

    fun onDeviceRemoved(deviceId: Int) {
        states.remove(deviceId)
    }

    private fun profileFor(deviceId: Int): ButtonProfile {
        val info = manager.byDeviceId(deviceId) ?: return DefaultProfiles.forFamily(GamepadFamily.Generic)
        watch(info.descriptor)
        return profileCache[info.descriptor] ?: DefaultProfiles.forFamily(info.family)
    }

    private fun watch(descriptor: String) {
        if (!watched.add(descriptor)) return
        scope.launch {
            profiles.profile(descriptor).collect { profile ->
                if (profile == null) profileCache.remove(descriptor) else profileCache[descriptor] = profile
            }
        }
    }

    private fun LauncherAction.toDirection(): Direction? = when (this) {
        LauncherAction.Up -> Direction.Up
        LauncherAction.Down -> Direction.Down
        LauncherAction.Left -> Direction.Left
        LauncherAction.Right -> Direction.Right
        else -> null
    }

    private companion object {
        val SYSTEM_KEYS = setOf(
            KeyEvent.KEYCODE_VOLUME_UP,
            KeyEvent.KEYCODE_VOLUME_DOWN,
            KeyEvent.KEYCODE_VOLUME_MUTE,
            KeyEvent.KEYCODE_POWER,
        )
        const val HOLD_FOR_ASSISTANT_MS = 600L
    }
}
