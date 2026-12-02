package com.lucas.lpps3.core.input

import android.view.KeyEvent.KEYCODE_BACK
import android.view.KeyEvent.KEYCODE_BUTTON_A
import android.view.KeyEvent.KEYCODE_BUTTON_X
import android.view.KeyEvent.KEYCODE_DPAD_DOWN
import android.view.KeyEvent.KEYCODE_DPAD_UP
import android.view.KeyEvent.KEYCODE_VOLUME_UP
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.GamepadInfo
import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class InputRouterTest {
    private val pad = GamepadInfo(1, "desc-1", "Wireless Controller", 0, 0, GamepadFamily.PlayStation)
    private var now = 0L

    private fun TestScope.router(
        store: FakeProfileStore = FakeProfileStore(),
        source: FakeGamepadSource = FakeGamepadSource(listOf(pad)),
    ): Pair<InputRouter, GamepadManager> {
        val manager = GamepadManager(source).also { it.start() }
        val scope = CoroutineScope(backgroundScope.coroutineContext + UnconfinedTestDispatcher(testScheduler))
        return InputRouter(manager, store, FakeInputSettingsStore(), scope) { now } to manager
    }

    private fun stick(y: Float = 0f, hatY: Float = 0f) = AxisSnapshot(0f, y, 0f, hatY, 0f, 0f)

    @Test fun buttonA_confirm_consumed() = runTest {
        val (r, _) = router()
        assertEquals(RouteResult(LauncherAction.Confirm, true), r.onKey(1, KEYCODE_BUTTON_A, isDown = true, repeatCount = 0))
    }

    @Test fun keyUp_consumedNoAction() = runTest {
        val (r, _) = router()
        assertEquals(RouteResult(null, true), r.onKey(1, KEYCODE_BUTTON_A, isDown = false, repeatCount = 0))
    }

    @Test fun volume_notConsumed() = runTest {
        val (r, _) = router()
        assertEquals(RouteResult(null, false), r.onKey(1, KEYCODE_VOLUME_UP, isDown = true, repeatCount = 0))
    }

    @Test fun savedProfileOverridesDefault() = runTest {
        val store = FakeProfileStore()
        store.save("desc-1", ButtonProfile(mapOf(KEYCODE_BUTTON_X to LauncherAction.Confirm)))
        val (r, _) = router(store)
        assertEquals(LauncherAction.Confirm, r.onKey(1, KEYCODE_BUTTON_X, isDown = true, repeatCount = 0).action)
        assertNull(r.onKey(1, KEYCODE_BUTTON_A, isDown = true, repeatCount = 0).action)
    }

    @Test fun stickHeld_repeatsOnTick() = runTest {
        val (r, _) = router()
        now = 0; assertEquals(LauncherAction.Down, r.onMotion(1, stick(y = 1f)).action)
        now = 400; assertEquals(LauncherAction.Down, r.onTick())
        now = 519; assertNull(r.onTick())
        now = 520; assertEquals(LauncherAction.Down, r.onTick())
    }

    @Test fun disconnectWhileHolding_stopsRepeat() = runTest {
        val source = FakeGamepadSource(listOf(pad))
        val (r, _) = router(source = source)
        now = 0; r.onMotion(1, stick(y = 1f))
        source.disconnect(1)
        now = 400; assertNull(r.onTick())
        now = 2000; assertNull(r.onTick())
    }

    @Test fun hatThenDpadKey_singleMove() = runTest {
        val (r, _) = router()
        now = 0; assertEquals(LauncherAction.Up, r.onMotion(1, stick(hatY = -1f)).action)
        now = 10; assertEquals(RouteResult(null, true), r.onKey(1, KEYCODE_DPAD_UP, isDown = true, repeatCount = 0))
    }

    @Test fun unknownDevice_usesGeneric() = runTest {
        val (r, _) = router(source = FakeGamepadSource())
        assertEquals(LauncherAction.Back, r.onKey(99, KEYCODE_BACK, isDown = true, repeatCount = 0).action)
    }

    // Revisão final, item 1: perder o foco segurando uma direção não pode deixar a repetição ligada.
    @Test fun releaseAll_stopsHeldRepeat() = runTest {
        val (r, _) = router()
        now = 0; r.onMotion(1, stick(y = 1f))
        r.releaseAll()
        now = 400; assertNull(r.onTick())
        now = 2000; assertNull(r.onTick())
    }

    // Revisão final, item 2A: o atraso da thread principal não pode quebrar a deduplicação.
    @Test fun dedupeUsesEventTime_notProcessingTime() = runTest {
        val (r, _) = router()
        now = 100; assertEquals(LauncherAction.Up, r.onMotion(1, stick(hatY = -1f), eventTimeMs = 0).action)
        now = 200; assertEquals(RouteResult(null, true), r.onKey(1, KEYCODE_DPAD_UP, isDown = true, repeatCount = 0, eventTimeMs = 10))
    }

    // Revisão final, item 2B: uma única fonte de repetição; repetições do sistema são ignoradas.
    @Test fun dpadKeyHeld_singleRepeatStream() = runTest {
        val (r, _) = router()
        now = 0; assertEquals(LauncherAction.Down, r.onKey(1, KEYCODE_DPAD_DOWN, isDown = true, repeatCount = 0).action)
        now = 500; assertEquals(RouteResult(null, true), r.onKey(1, KEYCODE_DPAD_DOWN, isDown = true, repeatCount = 1))
        now = 400; assertEquals(LauncherAction.Down, r.onTick())
        now = 520; assertEquals(LauncherAction.Down, r.onTick())
        now = 530; r.onKey(1, KEYCODE_DPAD_DOWN, isDown = false, repeatCount = 0)
        now = 2000; assertNull(r.onTick())
    }

    @Test fun selectTapIsSearchOnRelease() = runTest {
        val (r, _) = router()
        assertNull(r.onKey(1, android.view.KeyEvent.KEYCODE_BUTTON_SELECT, isDown = true, repeatCount = 0).action)
        now = 200
        assertNull(r.onTick())
        assertEquals(LauncherAction.Search, r.onKey(1, android.view.KeyEvent.KEYCODE_BUTTON_SELECT, isDown = false, repeatCount = 0).action)
    }

    @Test fun selectHeldOpensAssistant() = runTest {
        val (r, _) = router()
        r.onKey(1, android.view.KeyEvent.KEYCODE_BUTTON_SELECT, isDown = true, repeatCount = 0)
        now = 650
        assertEquals(LauncherAction.Assistant, r.onTick())
        assertNull(r.onTick())
        assertNull(r.onKey(1, android.view.KeyEvent.KEYCODE_BUTTON_SELECT, isDown = false, repeatCount = 0).action)
    }

    @Test fun l3OpensAssistantAndYIsVoice() = runTest {
        val (r, _) = router()
        assertEquals(LauncherAction.Assistant, r.onKey(1, android.view.KeyEvent.KEYCODE_BUTTON_THUMBL, isDown = true, repeatCount = 0).action)
        assertEquals(LauncherAction.Voice, r.onKey(1, android.view.KeyEvent.KEYCODE_BUTTON_Y, isDown = true, repeatCount = 0).action)
    }
}
