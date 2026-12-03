package com.lucas.lpps3.core.profile

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

/** Um usuário do LPPS3: nome e um dos avatares desenhados pelo app. */
data class UserProfile(val id: String, val name: String, val avatar: Int)

/**
 * Quem está jogando agora. Configurações, favoritos, recentes, tempo jogado e saves são separados por perfil
 * (o perfil [DEFAULT_ID] usa os dados que já existiam antes dos perfis, então nada se perde).
 */
class ActiveProfile {
    private val _id = MutableStateFlow(DEFAULT_ID)
    val id: StateFlow<String> = _id

    internal fun set(id: String) { _id.value = id }

    companion object {
        const val DEFAULT_ID = "p0"
        const val AVATARS = 8

        /** Prefixo das chaves guardadas por perfil (o primeiro perfil fica sem prefixo). */
        fun keyPrefix(id: String) = if (id == DEFAULT_ID) "" else "$id:"
    }
}

/** Lista de perfis e o atual. */
class ProfileRegistry(private val store: DataStore<Preferences>, private val active: ActiveProfile) {
    private val listKey = stringPreferencesKey("profiles")
    private val currentKey = stringPreferencesKey("current")
    /** Próximo número de perfil: só cresce, então o id de um perfil apagado nunca volta (nem os dados dele). */
    private val nextKey = androidx.datastore.preferences.core.intPreferencesKey("next_id")
    private val default = UserProfile(ActiveProfile.DEFAULT_ID, "Jogador 1", 0)

    val profiles: Flow<List<UserProfile>> = store.data.map { parse(it[listKey]) }
    val current: Flow<String> = store.data.map { p -> p[currentKey]?.takeIf { id -> parse(p[listKey]).any { it.id == id } } ?: ActiveProfile.DEFAULT_ID }

    /** Ao abrir o app: volta para o último perfil usado. */
    suspend fun load() = active.set(current.first())

    suspend fun create(name: String, avatar: Int): UserProfile {
        var made: UserProfile? = null
        store.edit { p ->
            val list = parse(p[listKey])
            val n = maxOf((list.mapNotNull { it.id.removePrefix("p").toIntOrNull() }.maxOrNull() ?: 0) + 1, p[nextKey] ?: 1)
            p[nextKey] = n + 1
            val profile = UserProfile("p$n", name.trim().ifEmpty { "Jogador ${list.size + 1}" }.take(MAX_NAME), avatar.mod(ActiveProfile.AVATARS))
            p[listKey] = encode(list + profile)
            made = profile
        }
        return made!!
    }

    suspend fun select(id: String) {
        if (profiles.first().none { it.id == id }) return
        store.edit { it[currentKey] = id }
        active.set(id)
    }

    suspend fun rename(id: String, name: String) = change(id) { it.copy(name = name.trim().ifEmpty { it.name }.take(MAX_NAME)) }
    suspend fun setAvatar(id: String, avatar: Int) = change(id) { it.copy(avatar = avatar.mod(ActiveProfile.AVATARS)) }

    /** O primeiro perfil não pode ser apagado. Devolve false se não apagou. */
    suspend fun delete(id: String): Boolean {
        if (id == ActiveProfile.DEFAULT_ID) return false
        var removed = false
        store.edit { p ->
            val list = parse(p[listKey])
            removed = list.any { it.id == id }
            p[listKey] = encode(list.filterNot { it.id == id })
            if (p[currentKey] == id) p[currentKey] = ActiveProfile.DEFAULT_ID
        }
        if (removed && active.id.value == id) active.set(ActiveProfile.DEFAULT_ID)
        return removed
    }

    private suspend fun change(id: String, f: (UserProfile) -> UserProfile) {
        store.edit { p -> p[listKey] = encode(parse(p[listKey]).map { if (it.id == id) f(it) else it }) }
    }

    private fun parse(raw: String?): List<UserProfile> {
        val list = raw?.lines()?.mapNotNull { l ->
            val parts = l.split('\t')
            if (parts.size < 3) null else UserProfile(parts[0], parts[1], parts[2].toIntOrNull() ?: 0)
        }.orEmpty()
        return if (list.none { it.id == ActiveProfile.DEFAULT_ID }) listOf(default) + list else list
    }

    private fun encode(list: List<UserProfile>) = list.joinToString("\n") { "${it.id}\t${it.name.replace('\t', ' ').replace('\n', ' ')}\t${it.avatar}" }

    private companion object { const val MAX_NAME = 16 }
}
