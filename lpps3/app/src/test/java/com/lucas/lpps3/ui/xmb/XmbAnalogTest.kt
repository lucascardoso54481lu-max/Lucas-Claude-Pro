package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import kotlinx.coroutines.launch
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class XmbAnalogTest {
    @Before fun main() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @After fun reset() = Dispatchers.resetMain()

    private class Source : XmbCatalogSource {
        val modes = mutableMapOf<String, String>()
        private val order = listOf("Setinha", "Nativo", "Os dois")
        override val input = flowOf(SampleData.input().copy(profiles = listOf(ProfileRow("p0", "Jogador 1", 0, current = true))))
        override suspend fun toggleFavorite(gameId: String) = Unit
        override suspend fun setCover(gameId: String, coverUri: String) = Unit
        override suspend fun setRomFolder(treeUri: String) = ""
        override suspend fun rescan() = ""
        override fun refresh() = Unit
        override suspend fun emulatorSummary() = emptyList<SystemEmulatorInfo>()
        override suspend fun emulatorChoices(systemId: String, gameId: String?) = EmulatorChoices(emptyList(), null)
        override suspend fun setEmulator(target: EmulatorTarget, emulatorId: String?) = Unit
        override suspend fun applySetting(key: String, value: String) = Unit
        override suspend fun lastLaunchedGameId(): String? = null
        override suspend fun analogLabel(gameId: String, systemId: String) = modes[gameId] ?: "Setinha"
        override suspend fun cycleAnalog(gameId: String, systemId: String): String {
            val next = order[(order.indexOf(analogLabel(gameId, systemId)) + 1) % order.size]
            modes[gameId] = next
            return next
        }
    }

    @Test fun startShowsAnalogAndYCyclesIt() = runTest {
        val src = Source()
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, src)
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.collectLibrary() }
        val game = vm.state.value.focusedItem!!
        vm.onAction(LauncherAction.Options)
        val first = vm.overlay.value as Overlay.Options
        assertTrue(first.entries.any { it.id == OptionId.CycleAnalog && it.label == "🕹 Analógico: Setinha (Y/△ troca)" })

        vm.onAction(LauncherAction.Voice)
        val after = vm.overlay.value as Overlay.Options
        assertEquals("Nativo", src.modes[game.id])
        assertTrue(after.entries.any { it.id == OptionId.CycleAnalog && it.label.contains("Nativo") })
        assertTrue(vm.consumesVoice())
    }

    @Test fun startOnAUserOpensItsOptions() = runTest {
        val src = Source()
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, src)
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.collectLibrary() }
        vm.onAction(LauncherAction.Left) // Usuários
        assertEquals(CategoryId.Users, vm.state.value.currentCategory?.id)
        vm.onAction(LauncherAction.Options)
        val o = vm.overlay.value as Overlay.Choice
        assertEquals(XmbCatalog.USER_ACTIONS_PREFIX + "p0", o.key)
        assertEquals(listOf("rename", "avatar"), o.entries.map { it.value })
    }
}
