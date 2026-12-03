package com.lucas.lpps3.feature.settings

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.map

/** Cor do fundo: Auto acompanha a hora do dia. */
enum class BackgroundColor { Auto, Blue, Teal, Purple, Amber, Green, Red }

/** Abertura: completa (~6 s), curta (~2 s) ou desligada. */
enum class BootStyle { Full, Short, Off }

/** Clima da barra: pela localização aproximada, por uma cidade digitada ou desligado. */
enum class WeatherMode { Location, City, Off }

data class Settings(
    val color: BackgroundColor = BackgroundColor.Auto,
    val sounds: Boolean = true,
    /** Música calma de fundo na tela inicial. */
    val music: Boolean = true,
    val bootStyle: BootStyle = BootStyle.Full,
    /** Volume do som da abertura, 0 a 100. */
    val bootVolume: Int = 70,
    /** Tela "Pressione qualquer botão" depois da abertura. */
    val pressAnyButton: Boolean = false,
    val weatherMode: WeatherMode = WeatherMode.Location,
    val weatherCity: String = "",
    /** Velocidade das ondas do fundo (0,25x a 2,0x). */
    val waveSpeed: Float = 1.3f,
    val wavesPaused: Boolean = false,
    /** Ordem da lista de jogos: Name, MostPlayed ou Newest. */
    val gameSort: String = "Name",
    /** Filtro de tela por console ("SNES=Crt;NDS=Lcd"). */
    val screenFilters: String = "",
    /** Economia de bateria: Off, Auto ou Always. */
    val batteryMode: String = "Off",
    /** Perguntar "continuar de onde parou?" ao abrir um jogo no motor embutido. */
    val resumePrompt: Boolean = true,
    val gameModeDnd: Boolean = false,
    /** Velocidade do avanço rápido no motor embutido (2x a 4x). */
    val fastForwardSpeed: Int = 2,
)

val Context.settingsDataStore: DataStore<Preferences> by preferencesDataStore(name = "settings")

/**
 * Configurações do perfil atual: cada perfil tem o próprio arquivo ([storeFor]); trocar de perfil troca tudo.
 */
@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class SettingsStore(
    private val storeFor: (profileId: String) -> DataStore<Preferences>,
    private val profileId: Flow<String>,
) {
    /** Um arquivo só (testes e o primeiro perfil). */
    constructor(dataStore: DataStore<Preferences>) : this({ dataStore }, kotlinx.coroutines.flow.flowOf(com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID))

    private val colorKey = stringPreferencesKey("color")
    private val soundsKey = booleanPreferencesKey("sounds")
    /** Chave antiga (liga/desliga); só lida para migrar. */
    private val bootKey = booleanPreferencesKey("boot_screen")
    private val bootStyleKey = stringPreferencesKey("boot_style")
    private val bootVolumeKey = intPreferencesKey("boot_volume")
    private val pressAnyKey = booleanPreferencesKey("press_any_button")
    private val weatherModeKey = stringPreferencesKey("weather_mode")
    private val weatherCityKey = stringPreferencesKey("weather_city")
    private val waveSpeedKey = androidx.datastore.preferences.core.floatPreferencesKey("wave_speed")
    private val wavesPausedKey = booleanPreferencesKey("waves_paused")
    private val gameSortKey = stringPreferencesKey("game_sort")
    private val screenFiltersKey = stringPreferencesKey("screen_filters")
    private val batteryModeKey = stringPreferencesKey("battery_mode")
    private val resumePromptKey = booleanPreferencesKey("resume_prompt")
    private val dndKey = booleanPreferencesKey("game_mode_dnd")
    private val ffKey = intPreferencesKey("fast_forward_speed")
    private val musicKey = booleanPreferencesKey("music")

    private fun read(p: Preferences) = Settings(
        color = p[colorKey]?.let { name -> BackgroundColor.entries.firstOrNull { it.name == name } } ?: BackgroundColor.Auto,
        sounds = p[soundsKey] ?: true,
        music = p[musicKey] ?: true,
        bootStyle = p[bootStyleKey]?.let { n -> BootStyle.entries.firstOrNull { it.name == n } }
            ?: if (p[bootKey] == false) BootStyle.Off else BootStyle.Full,
        bootVolume = (p[bootVolumeKey] ?: 70).coerceIn(0, 100),
        pressAnyButton = p[pressAnyKey] ?: false,
        weatherMode = p[weatherModeKey]?.let { n -> WeatherMode.entries.firstOrNull { it.name == n } } ?: WeatherMode.Location,
        weatherCity = p[weatherCityKey] ?: "",
        waveSpeed = (p[waveSpeedKey] ?: 1.3f).coerceIn(0.25f, 2.0f),
        wavesPaused = p[wavesPausedKey] ?: false,
        gameSort = p[gameSortKey] ?: "Name",
        screenFilters = p[screenFiltersKey] ?: "",
        batteryMode = p[batteryModeKey] ?: "Off",
        resumePrompt = p[resumePromptKey] ?: true,
        gameModeDnd = p[dndKey] ?: false,
        fastForwardSpeed = (p[ffKey] ?: 2).coerceIn(2, 4),
    )

    val settings: Flow<Settings> = profileId.flatMapLatest { id -> storeFor(id).data.map(::read) }

    suspend fun update(transform: (Settings) -> Settings) {
        storeFor(profileId.first()).edit { p ->
            val next = transform(read(p))
            p[colorKey] = next.color.name
            p[soundsKey] = next.sounds
            p[musicKey] = next.music
            p[bootStyleKey] = next.bootStyle.name
            p[bootVolumeKey] = next.bootVolume.coerceIn(0, 100)
            p[pressAnyKey] = next.pressAnyButton
            p[weatherModeKey] = next.weatherMode.name
            p[weatherCityKey] = next.weatherCity.trim()
            p[waveSpeedKey] = next.waveSpeed.coerceIn(0.25f, 2.0f)
            p[wavesPausedKey] = next.wavesPaused
            p[gameSortKey] = next.gameSort
            p[screenFiltersKey] = next.screenFilters
            p[batteryModeKey] = next.batteryMode
            p[resumePromptKey] = next.resumePrompt
            p[dndKey] = next.gameModeDnd
            p[ffKey] = next.fastForwardSpeed.coerceIn(2, 4)
        }
    }
}
