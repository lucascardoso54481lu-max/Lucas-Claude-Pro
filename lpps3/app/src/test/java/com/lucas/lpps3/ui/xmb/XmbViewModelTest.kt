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
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        val first = vm.state.value.focusedItem!!
        vm.onTapItem(0)
        assertEquals(listOf<XmbRequest>(XmbRequest.Activate(CategoryId.Games, first)), requests)
    }

    @Test fun tapOtherItem_onlyFocuses() = runTest {
        val vm = vm()
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        vm.onTapItem(3)
        assertEquals(3, vm.state.value.focusedIndex)
        assertTrue(requests.isEmpty())
    }

    @Test fun tapCategory_selects() {
        val vm = vm()
        vm.onTapCategory(2) // Usuários, Jogos, Sistemas
        assertEquals(CategoryId.Systems, vm.state.value.currentCategory?.id)
    }

    @Test fun sampleData_hasAllCategoriesInOrder() {
        assertEquals(
            listOf(CategoryId.Users, CategoryId.Games, CategoryId.Systems, CategoryId.Favorites, CategoryId.Recent, CategoryId.Photos, CategoryId.Settings, CategoryId.Exit),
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
        vm.onAction(LauncherAction.Back)      // nível principal: abre o assistente
        assertEquals(listOf(UiSound.Move, UiSound.Category, UiSound.Confirm, UiSound.Category, UiSound.Confirm), sounds.played)
    }

    @Test fun confirmOnSystem_drillsIntoItsGames() {
        val vm = vm()
        vm.onAction(LauncherAction.Right) // Sistemas
        val system = vm.state.value.focusedItem!!
        vm.onAction(LauncherAction.Confirm)
        val sub = vm.state.value.subList!!
        assertEquals(system.id, sub.parentItemId)
        assertTrue(sub.items.isNotEmpty())
        assertTrue(sub.items.all { it.subtitle == system.title })
    }

    @Test fun optionsOnGame_opensOverlay_backCloses() {
        val vm = vm()
        vm.onAction(LauncherAction.Options)
        assertTrue(vm.overlay.value is Overlay.Options)
        vm.onAction(LauncherAction.Down) // dentro do menu: não move a lista
        assertEquals(0, vm.state.value.focusedIndex)
        vm.onAction(LauncherAction.Back)
        assertEquals(null, vm.overlay.value)
    }

    @Test fun search_opensKeyboard_thenShowsResults() = runTest {
        val vm = vm()
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        vm.onAction(LauncherAction.Search)
        assertEquals(XmbRequest.SearchText(""), requests.last())
        vm.onSearch("missao neon")
        val sub = vm.state.value.subList!!
        assertEquals(XmbCatalog.SEARCH_PARENT, sub.parentItemId)
        assertEquals(listOf("Missão Neon"), sub.items.map { it.title })
        assertEquals(CategoryId.Games, vm.state.value.currentCategory?.id)
        vm.onSearch("zzzz")
        assertTrue(requests.last() is XmbRequest.Message)
    }

    @Test fun sortButton_requestsNextOrder() = runTest {
        val vm = vm()
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        vm.onAction(LauncherAction.Sort)
        assertEquals(XmbRequest.Message("Ordem dos jogos: Mais jogados"), requests.last())
    }

    // Revisão da etapa 4, item 5: perder o acesso à pasta avisa uma vez.
    @Test fun permissionLost_warnsOnce() = runTest {
        val input = kotlinx.coroutines.flow.MutableStateFlow(SampleData.input())
        val source = object : XmbCatalogSource {
            override val input = input
            override suspend fun toggleFavorite(gameId: String) = Unit
            override suspend fun setRomFolder(treeUri: String) = ""
            override suspend fun rescan() = ""
            override fun refresh() = Unit
            override suspend fun emulatorSummary() = emptyList<SystemEmulatorInfo>()
            override suspend fun emulatorChoices(systemId: String, gameId: String?) = EmulatorChoices(emptyList(), null)
            override suspend fun setEmulator(target: EmulatorTarget, emulatorId: String?) = Unit
            override suspend fun applySetting(key: String, value: String) = Unit
            override suspend fun lastLaunchedGameId(): String? = null
        }
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, source)
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.collectLibrary() }

        input.value = SampleData.input().copy(folder = FolderStatus.PermissionLost)
        input.value = SampleData.input().copy(folder = FolderStatus.PermissionLost, recent = emptyList(), favorites = SampleData.input().games.take(1))

        assertEquals(1, requests.count { it is XmbRequest.Message })
    }

    private class MutableSource(initial: CatalogInput, private val lastId: String? = null, private val newGames: Int = 0) : XmbCatalogSource {
        override suspend fun autoRescan() = newGames
        val flow = kotlinx.coroutines.flow.MutableStateFlow(initial)
        override val input = flow
        override suspend fun toggleFavorite(gameId: String) = Unit
        override suspend fun setRomFolder(treeUri: String) = ""
        override suspend fun rescan() = ""
        override fun refresh() = Unit
        override suspend fun emulatorSummary() = emptyList<SystemEmulatorInfo>()
        override suspend fun emulatorChoices(systemId: String, gameId: String?) = EmulatorChoices(emptyList(), null)
        override suspend fun setEmulator(target: EmulatorTarget, emulatorId: String?) = Unit
        override suspend fun applySetting(key: String, value: String) = Unit
        override suspend fun lastLaunchedGameId() = lastId
    }

    // Revisão da etapa 5, item 1: depois de jogar a partir de Recentes, o foco fica no mesmo jogo.
    @Test fun focusFollowsGameWhenListReorders() = runTest {
        val games = SampleData.input().games
        val src = MutableSource(SampleData.input().copy(recent = games.take(5)))
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, src)
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.collectLibrary() }
        repeat(3) { vm.onAction(LauncherAction.Right) } // Recentes
        repeat(3) { vm.onAction(LauncherAction.Down) }
        val played = vm.state.value.focusedItem!!.id
        src.flow.value = src.flow.value.copy(recent = listOf(games[3]) + games.take(3) + games.drop(4).take(1))
        assertEquals(played, vm.state.value.focusedItem!!.id)
    }

    // Revisão da etapa 5, item 2: se a launcher foi fechada durante o jogo, volta focada nele.
    @Test fun restoresLastLaunchedGameOnFirstLoad() = runTest {
        val target = SampleData.input().games[7]
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, MutableSource(SampleData.input(), target.uri))
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.collectLibrary() }
        assertEquals(target.uri, vm.state.value.focusedItem!!.id)
    }

    @Test fun newGamesFoundOnReturnAreAnnounced() = runTest {
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, MutableSource(SampleData.input(), newGames = 2))
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        vm.checkNewGames()
        assertEquals(listOf<XmbRequest>(XmbRequest.Message("2 jogos novos na biblioteca.")), requests)
    }

    @Test fun weatherChoicesAskForPermissionOrCity() = runTest {
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, MutableSource(SampleData.input()))
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        vm.onWeatherChoice("location")
        vm.onWeatherChoice("city")
        assertEquals(listOf(XmbRequest.LocationPermission, XmbRequest.AskCity), requests)
    }

    @Test fun nothingNewStaysQuiet() = runTest {
        val vm = XmbViewModel(InputBus(), com.lucas.lpps3.core.ui.sound.UiSoundSink { }, MutableSource(SampleData.input(), newGames = 0))
        val requests = mutableListOf<XmbRequest>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.requests.toList(requests) }
        vm.checkNewGames()
        assertTrue(requests.isEmpty())
    }
}
