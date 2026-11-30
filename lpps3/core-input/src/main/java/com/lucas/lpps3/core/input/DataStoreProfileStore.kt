package com.lucas.lpps3.core.input

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

internal val Context.inputDataStore: DataStore<Preferences> by preferencesDataStore(name = "input_prefs")

class DataStoreProfileStore(private val store: DataStore<Preferences>) : ProfileStore {

    private fun key(descriptor: String) = stringPreferencesKey("profile_$descriptor")

    override fun profile(descriptor: String): Flow<ButtonProfile?> =
        store.data.map { prefs ->
            prefs[key(descriptor)]?.let { json ->
                try {
                    Json.decodeFromString<ButtonProfile>(json)
                } catch (e: SerializationException) {
                    null // perfil corrompido: volta para o padrão
                } catch (e: IllegalArgumentException) {
                    null
                }
            }
        }

    override suspend fun save(descriptor: String, profile: ButtonProfile) {
        store.edit { it[key(descriptor)] = Json.encodeToString(profile) }
    }

    override suspend fun clear(descriptor: String) {
        store.edit { it.remove(key(descriptor)) }
    }
}

class DataStoreInputSettingsStore(private val store: DataStore<Preferences>) : InputSettingsStore {

    private val deadzoneKey = floatPreferencesKey("deadzone")

    override val deadzone: Flow<Float> =
        store.data.map { it[deadzoneKey] ?: InputSettingsStore.DEFAULT_DEADZONE }

    override suspend fun setDeadzone(value: Float) {
        val clamped = value.coerceIn(InputSettingsStore.MIN_DEADZONE, InputSettingsStore.MAX_DEADZONE)
        store.edit { it[deadzoneKey] = clamped }
    }
}
