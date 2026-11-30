package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.GamepadInfo
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class GamepadManagerTest {
    private val pad = GamepadInfo(7, "desc-7", "Wireless Controller", 0, 0, GamepadFamily.PlayStation)

    @Test fun connect_updatesListAndEmitsEvent() = runTest {
        val source = FakeGamepadSource()
        val manager = GamepadManager(source)
        val events = mutableListOf<GamepadEvent>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { manager.events.toList(events) }
        manager.start()

        source.connect(pad)

        assertEquals(listOf(pad), manager.gamepads.value)
        assertEquals(listOf<GamepadEvent>(GamepadEvent.Connected(pad)), events)
        assertEquals(GamepadFamily.PlayStation, manager.byDeviceId(7)?.family)
    }

    @Test fun disconnect_removesAndEmitsEvent() = runTest {
        val source = FakeGamepadSource(listOf(pad))
        val manager = GamepadManager(source)
        manager.start()
        assertEquals(listOf(pad), manager.gamepads.value)
        val events = mutableListOf<GamepadEvent>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { manager.events.toList(events) }

        source.disconnect(7)

        assertTrue(manager.gamepads.value.isEmpty())
        assertEquals(listOf<GamepadEvent>(GamepadEvent.Disconnected(pad)), events)
    }

    // Revisão final, item 1: mudanças enquanto parado viram eventos ao reiniciar.
    @Test fun restart_publishesChangesWhileStopped() = runTest {
        val source = FakeGamepadSource(listOf(pad))
        val manager = GamepadManager(source)
        manager.start()
        manager.stop()
        val events = mutableListOf<GamepadEvent>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { manager.events.toList(events) }
        val other = GamepadInfo(8, "desc-8", "Xbox Wireless Controller", 0x045E, 0, GamepadFamily.Xbox)
        source.devices.clear(); source.devices += other

        manager.start()

        assertEquals(listOf(other), manager.gamepads.value)
        assertEquals(listOf(GamepadEvent.Disconnected(pad), GamepadEvent.Connected(other)), events)
    }

    @Test fun firstStart_announcesPresentControllers() = runTest {
        val manager = GamepadManager(FakeGamepadSource(listOf(pad)))
        val events = mutableListOf<GamepadEvent>()
        manager.addListener { events += it }
        manager.start()
        assertEquals(listOf<GamepadEvent>(GamepadEvent.Connected(pad)), events)
    }
}
