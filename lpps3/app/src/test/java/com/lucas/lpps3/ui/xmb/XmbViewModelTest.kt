package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.ui.sound.UiSound
import com.lucas.lpps3.core.ui.sound.UiSoundSink
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class XmbViewModelTest {
    private fun vm() = XmbViewModel(InputBus())

    @Test fun tapFocusedItem_activates() = runTest {
        val vm = vm()
        val effects = mutableListOf<XmbEffect>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.effects.toList(effects) }
        val first = vm.state.value.focusedItem!!
        vm.onTapItem(0)
        assertEquals(listOf<XmbEffect>(XmbEffect.Activate(CategoryId.Games, first)), effects)
    }

    @Test fun tapOtherItem_onlyFocuses() = runTest {
        val vm = vm()
        val effects = mutableListOf<XmbEffect>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.effects.toList(effects) }
        vm.onTapItem(3)
        assertEquals(3, vm.state.value.focusedIndex)
        assertTrue(effects.none { it is XmbEffect.Activate })
    }

    @Test fun tapCategory_selects() {
        val vm = vm()
        vm.onTapCategory(1)
        assertEquals(CategoryId.Systems, vm.state.value.currentCategory?.id)
    }

    @Test fun sampleData_hasAllCategoriesInOrder() {
        assertEquals(
            listOf(CategoryId.Games, CategoryId.Systems, CategoryId.Favorites, CategoryId.Recent, CategoryId.Settings, CategoryId.Exit),
            SampleData.categories().map { it.id },
        )
    }

    private class Sounds : UiSoundSink {
        val played = mutableListOf<UiSound>()
        override fun play(sound: UiSound) { played += sound }
    }

    @Test fun sounds_matchActions() {
        val sounds = Sounds()
        val vm = XmbViewModel(InputBus(), sounds)
        vm.onAction(LauncherAction.Down)      // Move
        vm.onAction(LauncherAction.Right)     // Category
        vm.onAction(LauncherAction.Confirm)   // Confirm
        vm.onAction(LauncherAction.Left)      // Category
        vm.onAction(LauncherAction.Back)      // Back (volta ao primeiro item)
        vm.onAction(LauncherAction.Back)      // nada: já está no primeiro
        assertEquals(listOf(UiSound.Move, UiSound.Category, UiSound.Confirm, UiSound.Category, UiSound.Back), sounds.played)
    }
}
