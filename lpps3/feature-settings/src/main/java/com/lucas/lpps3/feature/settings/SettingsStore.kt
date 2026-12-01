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
import kotlinx.coroutines.flow.map

/** Cor do fundo: Auto acompanha a hora do dia. */
enum class BackgroundColor { Auto, Blue, Teal, Purple, Amber, Green, Red }

data class Settings(
    val color: BackgroundColor = BackgroundColor.Auto,
    val sounds: Boolean = true,
    val bootScreen: Boolean = true,
    val gameModeDnd: Boolean = false,
    /** Velocidade do avanço rápido no motor embutido (2x a 4x). */
    val fastForwardSpeed: Int = 2,
)

val Context.settingsDataStore: DataStore<Preferences> by preferencesDataStore(name = "settings")

class SettingsStore(private val dataStore: DataStore<Preferences>) {

    private val colorKey = stringPreferencesKey("color")
    private val soundsKey = booleanPreferencesKey("sounds")
    private val bootKey = booleanPreferencesKey("boot_screen")
    private val dndKey = booleanPreferencesKey("game_mode_dnd")
    private val ffKey = intPreferencesKey("fast_forward_speed")

    val settings: Flow<Settings> = dataStore.data.map { p ->
        Settings(
            color = p[colorKey]?.let { name -> BackgroundColor.entries.firstOrNull { it.name == name } } ?: BackgroundColor.Auto,
            sounds = p[soundsKey] ?: true,
            bootScreen = p[bootKey] ?: true,
            gameModeDnd = p[dndKey] ?: false,
            fastForwardSpeed = (p[ffKey] ?: 2).coerceIn(2, 4),
        )
    }

    suspend fun update(transform: (Settings) -> Settings) {
        dataStore.edit { p ->
            val current = Settings(
                color = p[colorKey]?.let { name -> BackgroundColor.entries.firstOrNull { it.name == name } } ?: BackgroundColor.Auto,
                sounds = p[soundsKey] ?: true,
                bootScreen = p[bootKey] ?: true,
                gameModeDnd = p[dndKey] ?: false,
            )
            val next = transform(current)
            p[colorKey] = next.color.name
            p[soundsKey] = next.sounds
            p[bootKey] = next.bootScreen
            p[dndKey] = next.gameModeDnd
            p[ffKey] = next.fastForwardSpeed.coerceIn(2, 4)
        }
    }
}
