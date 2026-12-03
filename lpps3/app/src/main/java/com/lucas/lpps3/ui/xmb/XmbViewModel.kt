package com.lucas.lpps3.ui.xmb

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.ui.background.WaveClock
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import com.lucas.lpps3.core.ui.sound.UiSound
import com.lucas.lpps3.core.ui.sound.UiSoundSink
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** Pedidos da tela em cruz que a navegação resolve (abrir telas, seletores, mensagens). */
sealed interface XmbRequest {
    data class Activate(val category: CategoryId, val item: XmbItem) : XmbRequest
    data class Message(val text: String) : XmbRequest
    /** Pedir a permissão de localização aproximada (clima). */
    data object LocationPermission : XmbRequest
    /** Abrir a caixa para digitar a cidade do clima. */
    data object AskCity : XmbRequest
    /** Abrir o painel do assistente (◯/B no nível principal). */
    data object OpenAssistant : XmbRequest
    /** Digitar o nome de um usuário novo ([profileId] null) ou renomear. */
    data class UserName(val profileId: String?, val current: String) : XmbRequest
    /** Abrir o teclado da busca por nome. */
    data class SearchText(val current: String) : XmbRequest
    /** Mostrar uma foto em tela cheia ([index] na lista de fotos). */
    data class OpenPhoto(val photos: List<PhotoRow>, val index: Int) : XmbRequest
}

@HiltViewModel
class XmbViewModel @Inject constructor(
    private val bus: InputBus,
    private val sounds: UiSoundSink,
    private val source: XmbCatalogSource,
) : ViewModel() {

    /** Construtor dos testes: sem som, com dados de exemplo já carregados. */
    constructor(bus: InputBus) : this(bus, UiSoundSink { }, SampleCatalogSource) {
        applyInput(SampleData.input())
    }

    constructor(bus: InputBus, sounds: UiSoundSink) : this(bus, sounds, SampleCatalogSource) {
        applyInput(SampleData.input())
    }

    private var lastInput: CatalogInput? = null
    private var lastFolder: FolderStatus? = null

    /** Ao voltar para o app: confere o acesso à pasta. */
    fun onResume() {
        source.refresh()
        viewModelScope.launch { checkNewGames() }
    }

    /** Jogo baixado enquanto o app estava fechado aparece sozinho, com aviso. */
    suspend fun checkNewGames() {
        val n = runCatching { source.autoRescan() }.getOrDefault(0)
        if (n > 0) _requests.tryEmit(XmbRequest.Message(if (n == 1) "1 jogo novo na biblioteca." else "$n jogos novos na biblioteca."))
    }

    private val _state = MutableStateFlow(XmbState(XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok))))
    val state: StateFlow<XmbState> = _state.asStateFlow()

    private val _overlay = MutableStateFlow<Overlay?>(null)
    val overlay: StateFlow<Overlay?> = _overlay.asStateFlow()

    private val _requests = MutableSharedFlow<XmbRequest>(extraBufferCapacity = 8)
    val requests: SharedFlow<XmbRequest> = _requests.asSharedFlow()

    /** Só recebe o controle enquanto a tela em cruz está visível (chamado num LaunchedEffect). */
    suspend fun collectInput() {
        bus.actions.collect(::onAction)
    }

    /** Acompanha a biblioteca enquanto a tela está visível. */
    suspend fun collectLibrary() {
        if (lastInput == null) pendingFocusId = source.lastLaunchedGameId()
        source.input.collect(::applyInput)
    }

    private var pendingFocusId: String? = null

    fun onAction(action: LauncherAction) {
        _overlay.value?.let { overlay ->
            handleOverlay(overlay.reduce(action), action)
            return
        }
        val result = _state.value.reduce(action)
        _state.value = result.state
        result.effect?.let { handleEffect(it, isBack = action == LauncherAction.Back) }
    }

    fun onTapCategory(index: Int) {
        val current = _state.value.drillUp()
        val next = current.selectCategory(index)
        if (next.categoryIndex != _state.value.categoryIndex || _state.value.subList != null) {
            _state.value = next
            sounds.play(UiSound.Category)
        }
    }

    /** Tocar num item foca; tocar no item já focado abre. */
    fun onTapItem(index: Int) {
        val current = _state.value
        if (index == current.focusedIndex) {
            onAction(LauncherAction.Confirm)
            return
        }
        val next = current.focusItem(index)
        if (next.focusedIndex != current.focusedIndex) {
            _state.value = next
            sounds.play(UiSound.Move)
        }
    }

    fun onTapOverlayEntry(index: Int) {
        when (val overlay = _overlay.value) {
            // Botões de toque da barra: 0 = menos, 1 = mais, 2 = salvar, 3 = padrão, 4 = cancelar.
            is Overlay.Slider -> listOf(LauncherAction.Left, LauncherAction.Right, LauncherAction.Confirm, LauncherAction.Options, LauncherAction.Back)
                .getOrNull(index)?.let(::onAction)
            is Overlay.Options -> {
                _overlay.value = overlay.copy(focused = index)
                onAction(LauncherAction.Confirm)
            }
            is Overlay.Letters -> {
                _overlay.value = overlay.copy(focused = index)
                onAction(LauncherAction.Confirm)
            }
            is Overlay.EmulatorPicker -> {
                _overlay.value = overlay.copy(focused = index)
                onAction(LauncherAction.Confirm)
            }
            is Overlay.Choice -> {
                _overlay.value = overlay.copy(focused = index)
                onAction(LauncherAction.Confirm)
            }
            null -> Unit
        }
    }

    fun closeOverlay() {
        if (_overlay.value != null) {
            _overlay.value = null
            sounds.play(UiSound.Back)
        }
    }


    fun setRomFolder(treeUri: String) = viewModelScope.launch {
        _requests.tryEmit(XmbRequest.Message("Lendo a pasta…"))
        _requests.tryEmit(XmbRequest.Message(source.setRomFolder(treeUri)))
    }


    fun rescan() = viewModelScope.launch {
        _requests.tryEmit(XmbRequest.Message("Procurando jogos…"))
        _requests.tryEmit(XmbRequest.Message(source.rescan()))
    }

    private fun handleEffect(effect: XmbEffect, isBack: Boolean) {
        when (effect) {
            is XmbEffect.Moved -> sounds.play(
                when {
                    isBack -> UiSound.Back
                    effect.kind == MoveKind.Category -> UiSound.Category
                    else -> UiSound.Move
                },
            )
            is XmbEffect.Activate -> {
                sounds.play(UiSound.Confirm)
                when {
                    effect.item.kind == ItemKind.System -> drillInto(effect.item)
                    effect.item.id == XmbCatalog.USER_NEW -> _requests.tryEmit(XmbRequest.UserName(null, ""))
                    effect.item.id.startsWith(XmbCatalog.USER_PREFIX) -> {
                        val id = effect.item.id.removePrefix(XmbCatalog.USER_PREFIX)
                        if (lastInput?.profiles?.firstOrNull { it.id == id }?.current == true) {
                            _requests.tryEmit(XmbRequest.Message("${effect.item.title} já é o usuário atual. Aperte Start para as opções."))
                        } else {
                            viewModelScope.launch {
                                source.selectProfile(id)
                                _requests.tryEmit(XmbRequest.Message("Agora jogando: ${effect.item.title}"))
                            }
                        }
                    }
                    effect.item.id.startsWith(XmbCatalog.GROUP_PREFIX) -> lastInput?.let { input ->
                        _state.value = _state.value.drillDown(SubList(effect.item.id, effect.item.title, XmbCatalog.groupItems(effect.item.id, input)))
                    }
                    effect.item.id.startsWith(XmbCatalog.USER_STATS_PREFIX) -> openStats()
                    effect.item.id.startsWith(XmbCatalog.PHOTO_PREFIX) -> openPhoto(effect.item.id.removePrefix(XmbCatalog.PHOTO_PREFIX))
                    effect.item.id == XmbCatalog.SETTINGS_EMULATORS -> openEmulatorSystems()
                    effect.item.id == XmbCatalog.SETTINGS_SCAN_LOG -> viewModelScope.launch { openScanReport() }
                    effect.item.id in CHOICE_SETTINGS -> openChoice(effect.item)
                    effect.item.id.startsWith(XmbCatalog.EMULATOR_PREFIX) ->
                        openEmulatorPicker(EmulatorTarget.System(effect.item.id.removePrefix(XmbCatalog.EMULATOR_PREFIX)))
                    else -> _requests.tryEmit(XmbRequest.Activate(effect.category, effect.item))
                }
            }
            is XmbEffect.Options -> {
                sounds.play(UiSound.Confirm)
                if (effect.item.id.startsWith(XmbCatalog.USER_PREFIX)) {
                    openUserActions(effect.item)
                    return
                }
                _overlay.value = Overlay.optionsFor(effect.item)
                systemIdOf(effect.item)?.let { sys ->
                    viewModelScope.launch {
                        val label = runCatching { source.analogLabel(effect.item.id, sys) }.getOrDefault("")
                        updateAnalogLabel(effect.item, label)
                    }
                }
            }
            XmbEffect.OpenAssistant -> {
                sounds.play(UiSound.Confirm)
                _requests.tryEmit(XmbRequest.OpenAssistant)
            }
            is XmbEffect.ToggleFavorite -> {
                sounds.play(UiSound.Confirm)
                val wasFavorite = effect.item.isFavorite
                viewModelScope.launch {
                    source.toggleFavorite(effect.item.id)
                    _requests.tryEmit(XmbRequest.Message(if (wasFavorite) "Tirado dos favoritos: ${effect.item.title}" else "Favoritado: ${effect.item.title}"))
                }
            }
            XmbEffect.Search -> {
                sounds.play(UiSound.Confirm)
                _requests.tryEmit(XmbRequest.SearchText(lastQuery))
            }
            XmbEffect.CycleSort -> {
                val current = com.lucas.lpps3.extras.GameSort.entries.firstOrNull { it.name == lastInput?.settings?.gameSort }
                    ?: com.lucas.lpps3.extras.GameSort.Name
                val next = current.next()
                sounds.play(UiSound.Confirm)
                viewModelScope.launch { source.applySetting(XmbCatalog.SETTINGS_SORT, next.name) }
                _requests.tryEmit(XmbRequest.Message("Ordem dos jogos: ${next.label}"))
            }
        }
    }

    private fun handleOverlay(step: OverlayStep, action: LauncherAction) {
        _overlay.value = step.overlay
        when (val result = step.result) {
            is OverlayResult.Chosen -> {
                sounds.play(UiSound.Confirm)
                when (result.option) {
                    OptionId.ToggleFavorite -> viewModelScope.launch { source.toggleFavorite(result.item.id) }
                    OptionId.CycleAnalog -> systemIdOf(result.item)?.let { sys ->
                        viewModelScope.launch {
                            val label = runCatching { source.cycleAnalog(result.item.id, sys) }.getOrDefault("")
                            updateAnalogLabel(result.item, label)
                        }
                    }
                    OptionId.ChooseEmulator -> {
                        val systemId = lastInput?.games?.firstOrNull { it.uri == result.item.id }?.systemId
                        if (systemId != null) openEmulatorPicker(EmulatorTarget.Game(result.item.id, systemId))
                    }
                }
            }
            is OverlayResult.EmulatorChosen -> {
                sounds.play(UiSound.Confirm)
                viewModelScope.launch {
                    source.setEmulator(result.target, result.emulatorId)
                    _requests.tryEmit(XmbRequest.Message("Emulador salvo."))
                    if (result.target is EmulatorTarget.System && _state.value.subList?.parentItemId == XmbCatalog.SETTINGS_EMULATORS) {
                        openEmulatorSystems()
                    }
                }
            }
            is OverlayResult.ChoiceMade -> {
                sounds.play(UiSound.Confirm)
                if (result.key.startsWith(XmbCatalog.USER_ACTIONS_PREFIX)) {
                    val id = result.key.removePrefix(XmbCatalog.USER_ACTIONS_PREFIX)
                    val row = lastInput?.profiles?.firstOrNull { it.id == id }
                    when (result.value) {
                        "rename" -> _requests.tryEmit(XmbRequest.UserName(id, row?.name.orEmpty()))
                        "avatar" -> openAvatarChoice(id, row?.avatar ?: 0)
                        "delete" -> _overlay.value = Overlay.choice(
                            XmbCatalog.USER_DELETE_PREFIX + id,
                            "Apagar ${row?.name ?: "usuário"}? Favoritos, tempo jogado e configurações dele somem.",
                            listOf(ChoiceEntry("no", "Cancelar"), ChoiceEntry("yes", "Apagar")),
                            "no",
                        )
                    }
                    return
                }
                if (result.key.startsWith(XmbCatalog.USER_AVATAR_PREFIX)) {
                    val id = result.key.removePrefix(XmbCatalog.USER_AVATAR_PREFIX)
                    viewModelScope.launch { source.setProfileAvatar(id, result.value.toIntOrNull() ?: 0) }
                    return
                }
                if (result.key.startsWith(XmbCatalog.USER_DELETE_PREFIX)) {
                    if (result.value == "yes") {
                        viewModelScope.launch {
                            source.deleteProfile(result.key.removePrefix(XmbCatalog.USER_DELETE_PREFIX))
                            _requests.tryEmit(XmbRequest.Message("Usuário apagado."))
                        }
                    }
                    return
                }
                if (result.key == XmbCatalog.SETTINGS_FILTERS) {
                    openFilterFor(result.value)
                    return
                }
                // Painéis só de leitura: escolher uma linha só fecha.
                if (result.key == XmbCatalog.SETTINGS_SCAN_LOG || result.key.startsWith(XmbCatalog.USER_STATS_PREFIX)) return
                if (result.key == XmbCatalog.SETTINGS_ANALOG_SYSTEM) {
                    viewModelScope.launch { openAnalogFor(result.value) }
                    return
                }
                if (result.key == XmbCatalog.SETTINGS_WEATHER) {
                    onWeatherChoice(result.value)
                    // Localização só vale depois da permissão; cidade, depois de digitar.
                    if (result.value != "off") return
                }
                viewModelScope.launch { source.applySetting(result.key, result.value) }
            }
            is OverlayResult.Letter -> {
                sounds.play(UiSound.Confirm)
                _state.value = _state.value.jumpToLetter(result.letter).state
            }
            null -> if (action != LauncherAction.Confirm) {
                sounds.play(if (step.overlay == null) UiSound.Back else UiSound.Move)
            }
        }
    }

    private var analogRows: List<AnalogSystemRow> = emptyList()

    /** Lista de consoles com o modo atual; escolher um abre os modos daquele console. */
    suspend fun openAnalogSystems() {
        analogRows = runCatching { source.analogSystems() }.getOrDefault(emptyList())
        if (analogRows.isEmpty()) return
        _overlay.value = Overlay.choice(
            XmbCatalog.SETTINGS_ANALOG_SYSTEM,
            "Analógico por console",
            analogRows.map { r -> ChoiceEntry(r.id, "${r.name}: ${XmbCatalog.analogChoices.firstOrNull { it.value == r.override }?.label ?: "padrão (${r.defaultLabel})"}") },
            null,
        )
    }

    private fun openAnalogFor(systemId: String) {
        val row = analogRows.firstOrNull { it.id == systemId } ?: return
        val entries = listOf(ChoiceEntry("auto", "Padrão do console (${row.defaultLabel})")) + XmbCatalog.analogChoices.drop(1)
        _overlay.value = Overlay.choice(XmbCatalog.ANALOG_SYSTEM_PREFIX + systemId, "Analógico: ${row.name}", entries, row.override ?: "auto")
    }

    private var lastQuery = ""

    /** Texto digitado na busca: abre a lista com os jogos achados. */
    fun onSearch(query: String?) {
        val q = query?.trim().orEmpty()
        if (q.isEmpty()) return
        lastQuery = q
        val input = lastInput ?: return
        val found = XmbCatalog.search(input, q)
        if (found.isEmpty()) {
            _requests.tryEmit(XmbRequest.Message("Nenhum jogo com \"$q\"."))
            return
        }
        // A busca mostra os resultados dentro da categoria Jogos.
        val games = _state.value.categories.indexOfFirst { it.id == CategoryId.Games }.coerceAtLeast(0)
        _state.value = _state.value.drillUp().selectCategory(games).drillDown(SubList(XmbCatalog.SEARCH_PARENT, "Busca: $q", found))
        sounds.play(UiSound.Confirm)
    }

    private fun openStats() {
        val input = lastInput ?: return
        val me = input.profiles.firstOrNull { it.current }
        val name = me?.name ?: "Jogador 1"
        val stats = input.games.map { com.lucas.lpps3.extras.StatGame(it.title, it.systemName, it.playTimeMs, it.lastPlayedAt, it.addedAt) }
        _overlay.value = Overlay.choice(
            XmbCatalog.USER_STATS_PREFIX + (me?.id ?: "p0"),
            "Estatísticas",
            com.lucas.lpps3.extras.Stats.lines(name, stats).map { ChoiceEntry("", it) },
            null,
        )
    }

    private fun openPhoto(uri: String) {
        val photos = lastInput?.photos.orEmpty()
        if (uri.isEmpty() || photos.isEmpty()) {
            _requests.tryEmit(XmbRequest.Message("No jogo, aperte Select + L1 para tirar uma foto da tela."))
            return
        }
        _requests.tryEmit(XmbRequest.OpenPhoto(photos, photos.indexOfFirst { it.uri == uri }.coerceAtLeast(0)))
    }

    /** Lista de consoles com o filtro atual; escolher um abre os filtros daquele console. */
    private fun openFilterSystems() {
        val s = lastInput?.settings ?: SettingsSummary()
        val map = com.lucas.lpps3.extras.ScreenFilters.decode(s.screenFilters)
        _overlay.value = Overlay.choice(
            XmbCatalog.SETTINGS_FILTERS,
            "Filtro de tela por console",
            com.lucas.lpps3.feature.library.domain.GameSystem.entries.map { sys ->
                ChoiceEntry(sys.name, "${sys.displayName}: ${(map[sys.name] ?: com.lucas.lpps3.extras.ScreenFilter.None).label}")
            },
            null,
        )
    }

    private fun openFilterFor(systemId: String) {
        val s = lastInput?.settings ?: SettingsSummary()
        val current = com.lucas.lpps3.extras.ScreenFilters.decode(s.screenFilters)[systemId] ?: com.lucas.lpps3.extras.ScreenFilter.None
        val name = com.lucas.lpps3.feature.library.domain.GameSystem.entries.firstOrNull { it.name == systemId }?.displayName ?: systemId
        _overlay.value = Overlay.choice(XmbCatalog.FILTER_SYSTEM_PREFIX + systemId, "Filtro: $name", XmbCatalog.filterChoices, current.name)
    }

    private fun openUserActions(item: XmbItem) {
        val id = item.id.removePrefix(XmbCatalog.USER_PREFIX)
        val entries = listOfNotNull(
            ChoiceEntry("rename", "Mudar o nome"),
            ChoiceEntry("avatar", "Trocar o avatar"),
            ChoiceEntry("delete", "Apagar usuário").takeIf { id != "p0" },
        )
        _overlay.value = Overlay.choice(XmbCatalog.USER_ACTIONS_PREFIX + id, item.title, entries, null)
    }

    private fun openAvatarChoice(id: String, current: Int) {
        _overlay.value = Overlay.choice(XmbCatalog.USER_AVATAR_PREFIX + id, "Avatar", XmbCatalog.avatarChoices, current.toString())
    }

    /** Nome digitado: cria (e escolhe o avatar em seguida) ou renomeia. */
    fun onUserName(profileId: String?, name: String) = viewModelScope.launch {
        if (profileId == null) {
            val id = source.createProfile(name)
            _requests.tryEmit(XmbRequest.Message("Usuário criado. Agora jogando: ${name.trim().ifEmpty { "novo usuário" }}"))
            if (id.isNotEmpty()) openAvatarChoice(id, 0)
        } else {
            source.renameProfile(profileId, name)
        }
    }

    private fun systemIdOf(item: XmbItem): String? = lastInput?.games?.firstOrNull { it.uri == item.id }?.systemId

    private fun updateAnalogLabel(item: XmbItem, label: String) {
        val o = _overlay.value as? Overlay.Options ?: return
        if (o.item.id == item.id && label.isNotEmpty()) _overlay.value = o.withAnalog(label)
    }

    /** Velocidade das ondas enquanto a barra está aberta (pré-visualização ao vivo); null = a salva. */
    val wavePreview: StateFlow<Float?> = overlay.map { (it as? Overlay.Slider)?.takeIf { s -> s.key == XmbCatalog.SETTINGS_WAVE_SPEED }?.value }
        .stateIn(viewModelScope, kotlinx.coroutines.flow.SharingStarted.Eagerly, null)

    /** Com o menu de um jogo aberto, Y/△ troca o analógico (não abre o assistente). */
    fun consumesVoice(): Boolean = _overlay.value is Overlay.Options

    /** Localização pede permissão; cidade abre a caixa de texto (a escolha só vale depois). */
    fun onWeatherChoice(value: String) {
        when (value) {
            "location" -> _requests.tryEmit(XmbRequest.LocationPermission)
            "city" -> _requests.tryEmit(XmbRequest.AskCity)
        }
    }

    fun applySettingNow(key: String, value: String) = viewModelScope.launch { source.applySetting(key, value) }

    fun setWeatherCity(name: String) = viewModelScope.launch { source.applySetting(XmbCatalog.SETTINGS_WEATHER_CITY, name) }

    fun showScanReport() = viewModelScope.launch { openScanReport() }

    /** Relatório da busca num painel (escolher uma linha só fecha). */
    suspend fun openScanReport() {
        val lines = runCatching { source.scanReport() }.getOrDefault(emptyList()).ifEmpty { listOf("Nenhuma busca registrada ainda.") }
        _overlay.value = Overlay.choice(XmbCatalog.SETTINGS_SCAN_LOG, "Última busca de jogos", lines.map { ChoiceEntry("", it) }, null)
    }

    private fun openChoice(item: XmbItem) {
        val s = lastInput?.settings ?: SettingsSummary()
        fun onOff(on: Boolean) = if (on) "on" else "off"
        _overlay.value = when (item.id) {
            XmbCatalog.SETTINGS_COLOR -> Overlay.choice(item.id, item.title, XmbCatalog.colorChoices, s.colorKey)
            XmbCatalog.SETTINGS_SOUNDS -> Overlay.choice(item.id, item.title, XmbCatalog.onOffChoices, onOff(s.sounds))
            XmbCatalog.SETTINGS_WEATHER -> Overlay.choice(item.id, item.title, XmbCatalog.weatherChoices, s.weatherMode.lowercase())
            XmbCatalog.SETTINGS_WAVE_SPEED -> Overlay.Slider(
                item.id, item.title, s.waveSpeed, WaveClock.MIN_SPEED, WaveClock.MAX_SPEED, 0.05f, WaveClock.DEFAULT_SPEED, s.waveSpeed,
            )
            XmbCatalog.SETTINGS_WAVE_PAUSE -> Overlay.choice(item.id, item.title, XmbCatalog.onOffChoices, onOff(s.wavesPaused))
            XmbCatalog.SETTINGS_ANALOG -> Overlay.choice(item.id, item.title, XmbCatalog.analogChoices, s.analogGlobal ?: "auto")
            XmbCatalog.SETTINGS_ANALOG_DIAGONALS -> Overlay.choice(item.id, item.title, XmbCatalog.diagonalChoices, if (s.analogEightWay) "8" else "4")
            XmbCatalog.SETTINGS_ANALOG_SYSTEM -> { viewModelScope.launch { openAnalogSystems() }; return }
            XmbCatalog.SETTINGS_MUSIC -> Overlay.choice(item.id, item.title, XmbCatalog.onOffChoices, onOff(s.music))
            XmbCatalog.SETTINGS_BOOT -> Overlay.choice(item.id, item.title, XmbCatalog.bootChoices, s.bootStyle)
            XmbCatalog.SETTINGS_BOOT_VOLUME -> Overlay.choice(item.id, item.title, XmbCatalog.bootVolumeChoices, s.bootVolume.toString())
            XmbCatalog.SETTINGS_PRESS_ANY -> Overlay.choice(item.id, item.title, XmbCatalog.onOffChoices, onOff(s.pressAnyButton))
            XmbCatalog.SETTINGS_DND -> Overlay.choice(item.id, item.title, XmbCatalog.onOffChoices, onOff(s.gameModeDnd))
            XmbCatalog.SETTINGS_DEADZONE -> Overlay.choice(item.id, item.title, XmbCatalog.deadzoneChoices, s.deadzonePercent.toString())
            XmbCatalog.SETTINGS_FAST_FORWARD -> Overlay.choice(item.id, item.title, XmbCatalog.fastForwardChoices, s.fastForwardSpeed.toString())
            XmbCatalog.SETTINGS_SORT -> Overlay.choice(item.id, item.title, XmbCatalog.sortChoices, s.gameSort)
            XmbCatalog.SETTINGS_BATTERY -> Overlay.choice(item.id, item.title, XmbCatalog.batteryChoices, s.batteryMode)
            XmbCatalog.SETTINGS_RESUME -> Overlay.choice(item.id, item.title, XmbCatalog.onOffChoices, onOff(s.resumePrompt))
            XmbCatalog.SETTINGS_FILTERS -> { openFilterSystems(); return }
            else -> return
        }
    }

    private fun openEmulatorSystems() = viewModelScope.launch {
        val items = XmbCatalog.emulatorSystems(source.emulatorSummary())
        val keepFocus = _state.value.subList?.takeIf { it.parentItemId == XmbCatalog.SETTINGS_EMULATORS }?.focused ?: 0
        _state.value = _state.value.drillDown(SubList(XmbCatalog.SETTINGS_EMULATORS, "Emuladores", items, keepFocus.coerceAtMost((items.size - 1).coerceAtLeast(0))))
    }

    private fun openEmulatorPicker(target: EmulatorTarget) = viewModelScope.launch {
        val systemId = when (target) {
            is EmulatorTarget.Game -> target.systemId
            is EmulatorTarget.System -> target.systemId
        }
        val choices = source.emulatorChoices(systemId, (target as? EmulatorTarget.Game)?.gameId)
        if (choices.options.none { it.installed }) {
            _requests.tryEmit(XmbRequest.Message("Nenhum emulador deste sistema está instalado."))
            return@launch
        }
        _overlay.value = Overlay.emulatorPicker(target, choices.options, choices.current)
    }

    private fun drillInto(system: XmbItem) {
        val systemId = system.id.removePrefix(XmbCatalog.SYSTEM_PREFIX)
        val games = lastInput?.games.orEmpty().filter { it.systemId == systemId }.map(XmbCatalog::gameItem)
        _state.value = _state.value.drillDown(SubList(system.id, system.title, games))
    }

    private companion object {
        val CHOICE_SETTINGS = setOf(
            XmbCatalog.SETTINGS_COLOR, XmbCatalog.SETTINGS_SOUNDS, XmbCatalog.SETTINGS_MUSIC, XmbCatalog.SETTINGS_WEATHER, XmbCatalog.SETTINGS_WAVE_SPEED, XmbCatalog.SETTINGS_WAVE_PAUSE, XmbCatalog.SETTINGS_ANALOG, XmbCatalog.SETTINGS_ANALOG_DIAGONALS, XmbCatalog.SETTINGS_ANALOG_SYSTEM, XmbCatalog.SETTINGS_BOOT, XmbCatalog.SETTINGS_BOOT_VOLUME, XmbCatalog.SETTINGS_PRESS_ANY,
            XmbCatalog.SETTINGS_DND, XmbCatalog.SETTINGS_DEADZONE, XmbCatalog.SETTINGS_FAST_FORWARD,
            XmbCatalog.SETTINGS_SORT, XmbCatalog.SETTINGS_BATTERY, XmbCatalog.SETTINGS_RESUME, XmbCatalog.SETTINGS_FILTERS,
        )
    }

    private fun applyInput(raw: CatalogInput) {
        val input = XmbCatalog.sorted(raw)
        lastInput = input
        if (input.folder == FolderStatus.PermissionLost && lastFolder != FolderStatus.PermissionLost) {
            _requests.tryEmit(XmbRequest.Message("Perdi o acesso à pasta de ROMs. Escolha a pasta de novo em Configurações."))
        }
        lastFolder = input.folder
        val current = _state.value
        val categories = XmbCatalog.build(input)
        // Mantém o foco no mesmo jogo (pelo id) mesmo se a lista mudar de ordem; senão, ajusta o índice.
        val clamped = categories.associate { c ->
            val oldIndex = current.itemIndex[c.id] ?: 0
            val oldId = current.categories.firstOrNull { it.id == c.id }?.items?.getOrNull(oldIndex)?.id
            val byId = oldId?.let { id -> c.items.indexOfFirst { it.id == id } }?.takeIf { it >= 0 }
            c.id to (byId ?: oldIndex.coerceIn(0, (c.items.size - 1).coerceAtLeast(0)))
        }.toMutableMap()
        var categoryIndex = current.categoryIndex
        pendingFocusId?.let { id ->
            val games = categories.indexOfFirst { it.id == CategoryId.Games }
            val idx = categories.getOrNull(games)?.items?.indexOfFirst { it.id == id } ?: -1
            if (idx >= 0) {
                clamped[CategoryId.Games] = idx
                categoryIndex = games
                pendingFocusId = null
            }
        }
        val sub = current.subList?.let { s ->
            // Grupo de Configurações aberto: mostra os valores novos (ex.: depois de trocar uma opção).
            if (s.parentItemId.startsWith(XmbCatalog.GROUP_PREFIX)) return@let s.copy(items = XmbCatalog.groupItems(s.parentItemId, input))
            if (s.parentItemId == XmbCatalog.SEARCH_PARENT) {
                val items = XmbCatalog.search(input, lastQuery)
                return@let if (items.isEmpty()) null else s.copy(items = items, focused = s.focused.coerceAtMost(items.size - 1))
            }
            if (!s.parentItemId.startsWith(XmbCatalog.SYSTEM_PREFIX)) return@let s
            val systemId = s.parentItemId.removePrefix(XmbCatalog.SYSTEM_PREFIX)
            val items = input.games.filter { it.systemId == systemId }.map(XmbCatalog::gameItem)
            if (items.isEmpty()) null else s.copy(items = items, focused = s.focused.coerceAtMost(items.size - 1))
        }
        _state.value = current.copy(categories = categories, categoryIndex = categoryIndex, itemIndex = clamped, subList = sub)
    }
}
