package com.lucas.lpps3.ui.remap

import android.view.KeyEvent
import com.lucas.lpps3.core.input.ButtonProfile
import com.lucas.lpps3.core.input.DefaultProfiles
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.GamepadSource
import com.lucas.lpps3.core.input.KeyCapture
import com.lucas.lpps3.core.input.ProfileStore
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.GamepadInfo
import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class RemapViewModelTest {
    private val pad = GamepadInfo(1, "desc-1", "Wireless Controller", 0, 0, GamepadFamily.PlayStation)

    private class Store : ProfileStore {
        val saved = MutableStateFlow<Map<String, ButtonProfile>>(emptyMap())
        val cleared = mutableListOf<String>()
        override fun profile(descriptor: String): Flow<ButtonProfile?> = saved.map { it[descriptor] }
        override suspend fun save(descriptor: String, profile: ButtonProfile) { saved.value = saved.value + (descriptor to profile) }
        override suspend fun clear(descriptor: String) { cleared += descriptor; saved.value = saved.value - descriptor }
    }

    private class Capture : KeyCapture {
        var listener: ((Int, Int) -> Unit)? = null
        override fun setCapture(listener: ((deviceId: Int, keyCode: Int) -> Unit)?) { this.listener = listener }
    }

    private class Source(val pads: List<GamepadInfo>) : GamepadSource {
        override fun current() = pads
        override fun listen(onAdded: (GamepadInfo) -> Unit, onRemoved: (Int) -> Unit) = AutoCloseable { }
    }

    private val store = Store()
    private val capture = Capture()
    private lateinit var vm: RemapViewModel

    @Before fun setUp() {
        Dispatchers.setMain(UnconfinedTestDispatcher())
        val manager = GamepadManager(Source(listOf(pad))).also { it.start() }
        vm = RemapViewModel(store, manager, capture)
    }

    @After fun tearDown() = Dispatchers.resetMain()

    @Test fun walksAllSteps_andSaves() = runTest {
        vm.start("desc-1")
        assertEquals(LauncherAction.Confirm, vm.state.value.step)
        val keys = listOf(
            KeyEvent.KEYCODE_BUTTON_A, KeyEvent.KEYCODE_BUTTON_B, KeyEvent.KEYCODE_BUTTON_START,
            KeyEvent.KEYCODE_BUTTON_SELECT, KeyEvent.KEYCODE_BUTTON_L1, KeyEvent.KEYCODE_BUTTON_R1,
            KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_RIGHT,
        )
        keys.forEach { capture.listener!!.invoke(1, it) }

        assertTrue(vm.state.value.done)
        val saved = store.saved.value["desc-1"]!!
        assertEquals(10, saved.bindings.size)
        assertEquals(LauncherAction.Confirm, saved.actionFor(KeyEvent.KEYCODE_BUTTON_A))
        assertEquals(LauncherAction.Right, saved.actionFor(KeyEvent.KEYCODE_DPAD_RIGHT))
        assertNull(capture.listener) // captura desligada no fim
    }

    @Test fun sameKeyTwice_lastWins() = runTest {
        vm.start("desc-1")
        vm.onRawKey(KeyEvent.KEYCODE_BUTTON_X) // Confirm
        vm.onRawKey(KeyEvent.KEYCODE_BUTTON_X) // Back
        repeat(8) { vm.skip() }

        val saved = store.saved.value["desc-1"]!!
        assertEquals(LauncherAction.Back, saved.actionFor(KeyEvent.KEYCODE_BUTTON_X))
        assertFalse(saved.bindings.containsValue(LauncherAction.Confirm))
    }

    @Test fun resetToDefault_clearsStore() = runTest {
        vm.start("desc-1")
        vm.resetToDefault()

        assertEquals(listOf("desc-1"), store.cleared)
        assertEquals(DefaultProfiles.forFamily(GamepadFamily.PlayStation), vm.state.value.profile)
        assertTrue(vm.state.value.done)
        assertNull(capture.listener)
    }

    @Test fun cancel_releasesCaptureWithoutSaving() = runTest {
        vm.start("desc-1")
        vm.onRawKey(KeyEvent.KEYCODE_BUTTON_A)
        vm.cancel()

        assertNull(capture.listener)
        assertTrue(store.saved.value.isEmpty())
    }
}
