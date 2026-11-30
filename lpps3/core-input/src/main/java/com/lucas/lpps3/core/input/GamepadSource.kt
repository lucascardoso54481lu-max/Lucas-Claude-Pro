package com.lucas.lpps3.core.input

import android.content.Context
import android.hardware.input.InputManager
import android.os.Handler
import android.os.Looper
import android.view.InputDevice
import com.lucas.lpps3.core.input.model.GamepadInfo

/** De onde vêm os controles. A versão Android usa o InputManager; os testes usam uma falsa. */
interface GamepadSource {
    fun current(): List<GamepadInfo>
    fun listen(onAdded: (GamepadInfo) -> Unit, onRemoved: (deviceId: Int) -> Unit): AutoCloseable
}

class AndroidGamepadSource(context: Context) : GamepadSource {
    private val inputManager = context.getSystemService(InputManager::class.java)

    override fun current(): List<GamepadInfo> =
        inputManager.inputDeviceIds.toList().mapNotNull { id -> inputManager.getInputDevice(id)?.toGamepadInfo() }

    override fun listen(onAdded: (GamepadInfo) -> Unit, onRemoved: (deviceId: Int) -> Unit): AutoCloseable {
        val listener = object : InputManager.InputDeviceListener {
            override fun onInputDeviceAdded(deviceId: Int) {
                inputManager.getInputDevice(deviceId)?.toGamepadInfo()?.let(onAdded)
            }

            override fun onInputDeviceRemoved(deviceId: Int) = onRemoved(deviceId)

            override fun onInputDeviceChanged(deviceId: Int) {
                // Alguns controles trocam de modo (ex.: 8BitDo); trata como reconexão.
                inputManager.getInputDevice(deviceId)?.toGamepadInfo()?.let(onAdded)
            }
        }
        inputManager.registerInputDeviceListener(listener, Handler(Looper.getMainLooper()))
        return AutoCloseable { inputManager.unregisterInputDeviceListener(listener) }
    }

    private fun InputDevice.toGamepadInfo(): GamepadInfo? {
        if (isVirtual) return null
        val isPad = supportsSource(InputDevice.SOURCE_GAMEPAD) || supportsSource(InputDevice.SOURCE_JOYSTICK)
        if (!isPad) return null
        return GamepadInfo(
            deviceId = id,
            descriptor = descriptor,
            name = name,
            vendorId = vendorId,
            productId = productId,
            family = FamilyDetector.detect(vendorId, productId, name),
        )
    }
}
