package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.InputBus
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
}
