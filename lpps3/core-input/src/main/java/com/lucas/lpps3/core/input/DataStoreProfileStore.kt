package com.lucas.lpps3.core.input

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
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

/** Zona morta do perfil atual (cada perfil tem a sua; o primeiro usa a chave antiga). */
@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class DataStoreInputSettingsStore(
    private val store: DataStore<Preferences>,
    private val profileId: Flow<String> = kotlinx.coroutines.flow.flowOf(com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID),
) : InputSettingsStore {

    private fun deadzoneKey(id: String) = floatPreferencesKey(com.lucas.lpps3.core.profile.ActiveProfile.keyPrefix(id) + "deadzone")

    override val deadzone: Flow<Float> = profileId.flatMapLatest { id ->
        store.data.map { it[deadzoneKey(id)] ?: InputSettingsStore.DEFAULT_DEADZONE }
    }

    override suspend fun setDeadzone(value: Float) {
        val clamped = value.coerceIn(InputSettingsStore.MIN_DEADZONE, InputSettingsStore.MAX_DEADZONE)
        val key = deadzoneKey(profileId.first())
        store.edit { it[key] = clamped }
    }
}
