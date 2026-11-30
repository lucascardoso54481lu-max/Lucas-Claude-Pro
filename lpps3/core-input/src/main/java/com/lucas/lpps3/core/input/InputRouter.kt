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
    private class DeviceState {
        val repeat = RepeatController()
        var held: Direction? = null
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

    fun onKey(deviceId: Int, keyCode: Int, isDown: Boolean, repeatCount: Int): RouteResult {
        if (keyCode in SYSTEM_KEYS) return RouteResult(null, consumed = false)

        capture?.let { listener ->
            if (isDown && repeatCount == 0) listener(deviceId, keyCode)
            return RouteResult(null, consumed = true)
        }

        if (!isDown) return RouteResult(null, consumed = true)

        val action = profileFor(deviceId).actionFor(keyCode) ?: return RouteResult(null, consumed = true)
        val direction = action.toDirection()
        if (direction != null) {
            if (!deduper.accept(deviceId, direction, clock())) return RouteResult(null, consumed = true)
            return RouteResult(action, consumed = true)
        }
        // Repetição automática do sistema só vale para direções.
        if (repeatCount > 0) return RouteResult(null, consumed = true)
        return RouteResult(action, consumed = true)
    }

    fun onMotion(deviceId: Int, snapshot: AxisSnapshot): RouteResult {
        val state = states.getOrPut(deviceId) { DeviceState() }
        val direction = stick.direction(snapshot)
        state.held = direction
        val emitted = state.repeat.update(direction, clock())
        val action = emitted?.takeIf { deduper.accept(deviceId, it, clock()) }?.toAction()
        return RouteResult(action, consumed = true)
    }

    /** Chamado a cada frame: gera a repetição de quem está segurando uma direção. */
    fun onTick(): LauncherAction? {
        val now = clock()
        for ((deviceId, state) in states) {
            val held = state.held ?: continue
            val emitted = state.repeat.update(held, now) ?: continue
            if (deduper.accept(deviceId, emitted, now)) return emitted.toAction()
        }
        return null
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
    }
}
