package com.lucas.lpps3.ui.xmb

import android.net.Uri
import com.lucas.lpps3.core.input.InputSettingsStore
import com.lucas.lpps3.feature.emulators.android.EmulatorRepository
import com.lucas.lpps3.feature.emulators.launch.SessionStore
import com.lucas.lpps3.feature.settings.BackgroundColor
import com.lucas.lpps3.feature.settings.BootStyle
import com.lucas.lpps3.core.input.analog.AnalogDefaults
import com.lucas.lpps3.core.input.analog.AnalogMode
import com.lucas.lpps3.core.input.analog.AnalogSettingsStore
import kotlinx.coroutines.flow.first
import com.lucas.lpps3.feature.settings.WeatherMode
import com.lucas.lpps3.feature.settings.SettingsStore
import kotlin.math.roundToInt
import com.lucas.lpps3.feature.emulators.select.EmulatorResolver
import com.lucas.lpps3.feature.emulators.select.Resolution
import com.lucas.lpps3.feature.library.FolderState
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.feature.library.data.GameEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch
import javax.inject.Inject

/** A biblioteca real (Room + SAF) no formato da tela em cruz. */
class LibraryCatalogSource @Inject constructor(
    private val repository: LibraryRepository,
    private val emulators: EmulatorRepository,
    private val settingsStore: SettingsStore,
    private val inputSettings: InputSettingsStore,
    private val sessionStore: SessionStore,
    private val analog: AnalogSettingsStore,
    private val profiles: com.lucas.lpps3.core.profile.ProfileRegistry,
    private val photoStore: com.lucas.lpps3.photos.PhotoStore,
    @dagger.hilt.android.qualifiers.ApplicationContext private val context: android.content.Context,
) : XmbCatalogSource {

    private val ioScope = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.IO)

    private val profileRows: Flow<List<ProfileRow>> = combine(profiles.profiles, profiles.current) { list, cur ->
        list.map { ProfileRow(it.id, it.name, it.avatar, current = it.id == cur) }
    }

    override suspend fun selectProfile(id: String) = profiles.select(id)

    override suspend fun createProfile(name: String): String {
        val count = profiles.profiles.first().size
        val p = profiles.create(name, avatar = count % com.lucas.lpps3.core.profile.ActiveProfile.AVATARS)
        profiles.select(p.id)
        return p.id
    }

    override suspend fun renameProfile(id: String, name: String) = profiles.rename(id, name)
    override suspend fun setProfileAvatar(id: String, avatar: Int) = profiles.setAvatar(id, avatar)

    override suspend fun deleteProfile(id: String) {
        if (!profiles.delete(id)) return
        // Some tudo do perfil: favoritos/tempo, analógico e zona morta, configurações e saves.
        repository.deleteProfileData(id)
        analog.clearProfile(id)
        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            java.io.File(context.filesDir, "datastore/settings_$id.preferences_pb").delete()
            java.io.File(context.filesDir, "profiles/$id").deleteRecursively()
            java.io.File(context.filesDir, "assistant/$id").deleteRecursively()
        }
    }

    private fun short(m: AnalogMode) = when (m) {
        AnalogMode.Dpad -> "Setinha"
        AnalogMode.Native -> "Nativo"
        AnalogMode.Both -> "Os dois"
    }

    override suspend fun analogLabel(gameId: String, systemId: String) = short(analog.modeFor(gameId, systemId))

    override suspend fun cycleAnalog(gameId: String, systemId: String): String {
        val next = analog.modeFor(gameId, systemId).next()
        analog.setGame(gameId, next)
        return short(next)
    }

    override suspend fun analogSystems(): List<AnalogSystemRow> = GameSystem.entries.map { sys ->
        AnalogSystemRow(sys.name, sys.displayName, analog.system(sys.name).first()?.name, short(AnalogDefaults.forSystem(sys.name)))
    }

    override suspend fun lastLaunchedGameId(): String? = sessionStore.lastLaunched()

    private val summary: Flow<SettingsSummary> = combine(
        settingsStore.settings, inputSettings.deadzone, repository.downloadAccess, analog.global, analog.eightWay,
    ) { s, deadzone, downloads, analogGlobal, eightWay ->
        SettingsSummary(
            colorKey = s.color.name,
            colorLabel = XmbCatalog.colorChoices.firstOrNull { it.value == s.color.name }?.label ?: "Automática",
            sounds = s.sounds,
            music = s.music,
            downloadsAccess = downloads,
            weatherMode = s.weatherMode.name,
            weatherCity = s.weatherCity,
            analogGlobal = analogGlobal?.name,
            analogEightWay = eightWay,
            waveSpeed = s.waveSpeed,
            wavesPaused = s.wavesPaused,
            bootStyle = s.bootStyle.name,
            bootVolume = s.bootVolume,
            pressAnyButton = s.pressAnyButton,
            deadzonePercent = (deadzone * 100).roundToInt(),
            gameModeDnd = s.gameModeDnd,
            fastForwardSpeed = s.fastForwardSpeed,
            gameSort = s.gameSort,
            screenFilters = s.screenFilters,
            batteryMode = s.batteryMode,
            resumePrompt = s.resumePrompt,
        )
    }

    private val baseInput: Flow<CatalogInput> = combine(
        repository.games,
        repository.favorites,
        repository.recent,
        repository.folderState,
        summary,
    ) { games, favorites, recent, folder, settings ->
        CatalogInput(
            games = games.map { it.toCatalog() },
            favorites = favorites.map { it.toCatalog() },
            recent = recent.map { it.toCatalog() },
            folder = when (folder) {
                FolderState.NotChosen -> FolderStatus.NotChosen
                FolderState.PermissionLost -> FolderStatus.PermissionLost
                is FolderState.Ok -> FolderStatus.Ok
            },
            settings = settings,
        )
    }

    override val input: Flow<CatalogInput> = combine(baseInput, profileRows, photoStore.photos) { i, rows, photos -> i.copy(profiles = rows, photos = photos) }


    override suspend fun toggleFavorite(gameId: String) = repository.toggleFavorite(gameId)


    override suspend fun setRomFolder(treeUri: String): String =
        runCatching { message(repository.setRoot(Uri.parse(treeUri))) }.getOrElse { READ_ERROR }

    override suspend fun rescan(): String = runCatching { message(repository.rescan()) }.getOrElse { READ_ERROR }


    override fun refresh() {
        repository.refreshFolderState()
        ioScope.launch { photoStore.refresh() }
    }

    override suspend fun scanReport(): List<String> = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        val log = repository.lastScanLog() ?: return@withContext emptyList()
        val date = java.text.SimpleDateFormat("dd/MM HH:mm", java.util.Locale("pt", "BR")).format(java.util.Date(log.at))
        com.lucas.lpps3.feature.library.scan.ScanLogText.lines(log, date)
    }

    override suspend fun autoRescan(): Int = runCatching { repository.autoRescan() }.getOrDefault(0)

    override suspend fun emulatorSummary(): List<SystemEmulatorInfo> {
        val config = emulators.load().config
        val installed = emulators.installedPackages(config)
        return GameSystem.entries.map { system ->
            val resolution = EmulatorResolver.resolve(config.forSystem(system.name), null, emulators.systemOverride(system.name), installed)
            SystemEmulatorInfo(system.name, system.displayName, (resolution as? Resolution.Use)?.emulator?.name)
        }
    }

    override suspend fun emulatorChoices(systemId: String, gameId: String?): EmulatorChoices {
        val config = emulators.load().config
        val installed = emulators.installedPackages(config)
        val options = config.forSystem(systemId).map { EmulatorOption(it.id, it.name, it.packageName in installed) }
        val current = if (gameId != null) repository.byUri(gameId)?.emulatorOverride else emulators.systemOverride(systemId)
        return EmulatorChoices(options, current)
    }

    override suspend fun applySetting(key: String, value: String) {
        val on = value == "on"
        if (key.startsWith(XmbCatalog.FILTER_SYSTEM_PREFIX)) {
            val sys = key.removePrefix(XmbCatalog.FILTER_SYSTEM_PREFIX)
            val filter = com.lucas.lpps3.extras.ScreenFilter.entries.firstOrNull { it.name == value } ?: com.lucas.lpps3.extras.ScreenFilter.None
            settingsStore.update { st ->
                val map = com.lucas.lpps3.extras.ScreenFilters.decode(st.screenFilters).toMutableMap()
                map[sys] = filter
                st.copy(screenFilters = com.lucas.lpps3.extras.ScreenFilters.encode(map))
            }
            return
        }
        if (key.startsWith(XmbCatalog.ANALOG_SYSTEM_PREFIX)) {
            analog.setSystem(key.removePrefix(XmbCatalog.ANALOG_SYSTEM_PREFIX), AnalogMode.entries.firstOrNull { it.name == value })
            return
        }
        when (key) {
            XmbCatalog.SETTINGS_COLOR -> {
                val color = BackgroundColor.entries.firstOrNull { it.name == value } ?: BackgroundColor.Auto
                settingsStore.update { it.copy(color = color) }
            }
            XmbCatalog.SETTINGS_SOUNDS -> settingsStore.update { it.copy(sounds = on) }
            XmbCatalog.SETTINGS_WEATHER -> when (value) {
                "location" -> settingsStore.update { it.copy(weatherMode = WeatherMode.Location) }
                "off" -> settingsStore.update { it.copy(weatherMode = WeatherMode.Off) }
                else -> Unit
            }
            XmbCatalog.SETTINGS_WEATHER_CITY -> if (value.isNotBlank()) settingsStore.update { it.copy(weatherMode = WeatherMode.City, weatherCity = value.trim()) }
            XmbCatalog.SETTINGS_WAVE_SPEED -> value.toFloatOrNull()?.let { v -> settingsStore.update { it.copy(waveSpeed = v) } }
            XmbCatalog.SETTINGS_WAVE_PAUSE -> settingsStore.update { it.copy(wavesPaused = on) }
            XmbCatalog.SETTINGS_ANALOG -> analog.setGlobal(AnalogMode.entries.firstOrNull { it.name == value })
            XmbCatalog.SETTINGS_ANALOG_DIAGONALS -> analog.setEightWay(value == "8")
            XmbCatalog.SETTINGS_MUSIC -> settingsStore.update { it.copy(music = on) }
            XmbCatalog.SETTINGS_BOOT -> BootStyle.entries.firstOrNull { it.name == value }?.let { b -> settingsStore.update { it.copy(bootStyle = b) } }
            XmbCatalog.SETTINGS_BOOT_VOLUME -> value.toIntOrNull()?.let { v -> settingsStore.update { it.copy(bootVolume = v) } }
            XmbCatalog.SETTINGS_PRESS_ANY -> settingsStore.update { it.copy(pressAnyButton = on) }
            XmbCatalog.SETTINGS_DND -> settingsStore.update { it.copy(gameModeDnd = on) }
            XmbCatalog.SETTINGS_DEADZONE -> value.toIntOrNull()?.let { inputSettings.setDeadzone(it / 100f) }
            XmbCatalog.SETTINGS_FAST_FORWARD -> value.toIntOrNull()?.let { v -> settingsStore.update { it.copy(fastForwardSpeed = v) } }
            XmbCatalog.SETTINGS_SORT -> settingsStore.update { it.copy(gameSort = value) }
            XmbCatalog.SETTINGS_BATTERY -> settingsStore.update { it.copy(batteryMode = value) }
            XmbCatalog.SETTINGS_RESUME -> settingsStore.update { it.copy(resumePrompt = on) }
        }
    }

    override suspend fun setEmulator(target: EmulatorTarget, emulatorId: String?) = when (target) {
        is EmulatorTarget.Game -> repository.setEmulatorOverride(target.gameId, emulatorId)
        is EmulatorTarget.System -> emulators.setSystemOverride(target.systemId, emulatorId)
    }

    private fun message(report: com.lucas.lpps3.feature.library.scan.ScanReport?): String = when {
        report == null -> READ_ERROR
        report.added + report.updated + report.unchanged == 0 ->
            "Nenhum jogo encontrado na pasta. ${report.ignored} arquivos não reconhecidos. Veja os formatos aceitos no README."
        report.added == 0 && report.removed == 0 && report.updated == 0 -> "Nenhuma mudança. ${report.unchanged} jogos."
        else -> "${report.added} novos, ${report.removed} removidos, ${report.unchanged + report.updated} mantidos." +
            if (report.ignored > 0) " ${report.ignored} arquivos não reconhecidos." else ""
    }

    private companion object {
        const val READ_ERROR = "Não consegui ler a pasta. Escolha a pasta de ROMs de novo em Configurações."
    }

    /** Sem capas (padrão), cada jogo aparece como disco. */
    private fun GameEntity.toCatalog() = CatalogGame(
        uri = uri,
        title = title,
        fileName = fileName,
        systemId = system.name,
        systemName = system.displayName,
        favorite = favorite,
        sortTitle = sortTitle,
        playTimeMs = playTimeMs,
        lastPlayedAt = lastPlayedAt,
        addedAt = lastModified,
    )
}
