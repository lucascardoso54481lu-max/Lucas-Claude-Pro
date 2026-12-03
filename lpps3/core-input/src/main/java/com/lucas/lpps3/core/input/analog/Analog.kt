package com.lucas.lpps3.core.input.analog

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.map
import java.io.File
import java.security.MessageDigest
import kotlin.math.abs

/** O que o analógico esquerdo faz no jogo. */
enum class AnalogMode(val label: String) {
    /** Analógico vira setinha (D-pad). */
    Dpad("Analógico = Setinha"),
    /** Analógico como analógico (jogos de N64, PSP…). */
    Native("Analógico nativo"),
    /** Os dois ao mesmo tempo. */
    Both("Os dois");

    fun next(): AnalogMode = entries[(ordinal + 1) % entries.size]
}

/** Padrão de cada console (nome do GameSystem). */
object AnalogDefaults {
    private val native = setOf("N64", "PSP", "Dreamcast", "N3DS")

    /** PS1: há jogos digitais e com analógico; "Os dois" funciona nos dois tipos. */
    fun forSystem(systemId: String): AnalogMode = when (systemId) {
        in native -> AnalogMode.Native
        "PS1" -> AnalogMode.Both
        else -> AnalogMode.Dpad
    }
}

/** O do jogo vence o do console, que vence o geral; sem nada, o padrão do console. */
object AnalogResolver {
    fun resolve(game: AnalogMode?, system: AnalogMode?, global: AnalogMode?, systemId: String): AnalogMode =
        game ?: system ?: global ?: AnalogDefaults.forSystem(systemId)
}

/** Converte o analógico em setinha: zona morta, 4 ou 8 direções. Valores -1, 0 ou 1. */
object StickToDpad {
    /** Ângulo das diagonais: acima de tan(22,5°) do eixo maior, a outra direção também conta. */
    private const val DIAGONAL_RATIO = 0.4142f

    fun convert(x: Float, y: Float, deadzone: Float, eightWay: Boolean): Pair<Float, Float> {
        val ax = abs(x)
        val ay = abs(y)
        if (maxOf(ax, ay) < deadzone) return 0f to 0f
        fun s(v: Float) = if (v > 0) 1f else -1f
        if (!eightWay) return if (ax >= ay) s(x) to 0f else 0f to s(y)
        val big = maxOf(ax, ay)
        val dx = if (ax >= deadzone && ax >= big * DIAGONAL_RATIO) s(x) else 0f
        val dy = if (ay >= deadzone && ay >= big * DIAGONAL_RATIO) s(y) else 0f
        return dx to dy
    }

    /** O D-pad de verdade (hat) tem prioridade; solto, vale o analógico. */
    fun merge(hatX: Float, hatY: Float, stick: Pair<Float, Float>): Pair<Float, Float> =
        if (hatX != 0f || hatY != 0f) hatX to hatY else stick
}

/** Preferências do analógico do perfil atual: geral, por console e por jogo, e as diagonais. */
@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class AnalogSettingsStore(
    private val store: DataStore<Preferences>,
    private val profileId: Flow<String> = kotlinx.coroutines.flow.flowOf(com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID),
) {
    private fun pre(p: String) = com.lucas.lpps3.core.profile.ActiveProfile.keyPrefix(p)
    private fun globalKey(p: String) = stringPreferencesKey(pre(p) + "analog_global")
    private fun eightWayKey(p: String) = booleanPreferencesKey(pre(p) + "analog_eight_way")
    private fun systemKey(p: String, id: String) = stringPreferencesKey(pre(p) + "analog_sys_$id")
    private fun gameKey(p: String, uri: String) = stringPreferencesKey(pre(p) + "analog_game_" + hash(uri))

    val global: Flow<AnalogMode?> = profileId.flatMapLatest { p -> store.data.map { it[globalKey(p)]?.let(::parse) } }
    val eightWay: Flow<Boolean> = profileId.flatMapLatest { p -> store.data.map { it[eightWayKey(p)] ?: true } }

    fun system(id: String): Flow<AnalogMode?> = profileId.flatMapLatest { p -> store.data.map { it[systemKey(p, id)]?.let(::parse) } }
    fun game(uri: String): Flow<AnalogMode?> = profileId.flatMapLatest { p -> store.data.map { it[gameKey(p, uri)]?.let(::parse) } }

    suspend fun modeFor(gameUri: String, systemId: String): AnalogMode {
        val p = profileId.first()
        val d = store.data.first()
        return AnalogResolver.resolve(d[gameKey(p, gameUri)]?.let(::parse), d[systemKey(p, systemId)]?.let(::parse), d[globalKey(p)]?.let(::parse), systemId)
    }

    suspend fun setGlobal(mode: AnalogMode?) = put(globalKey(profileId.first()), mode)
    suspend fun setSystem(id: String, mode: AnalogMode?) = put(systemKey(profileId.first(), id), mode)
    suspend fun setGame(uri: String, mode: AnalogMode?) = put(gameKey(profileId.first(), uri), mode)
    suspend fun setEightWay(on: Boolean) { val k = eightWayKey(profileId.first()); store.edit { it[k] = on } }

    /** Apaga o analógico e a zona morta de um perfil apagado (todas as chaves "<id>:" deste arquivo). */
    suspend fun clearProfile(id: String) {
        val prefix = com.lucas.lpps3.core.profile.ActiveProfile.keyPrefix(id)
        if (prefix.isEmpty()) return
        store.edit { p -> p.asMap().keys.filter { it.name.startsWith(prefix) }.forEach { p.remove(it) } }
    }

    /** O usuário já seguiu o passo a passo do analógico neste emulador de fora. */
    suspend fun guideDone(packageName: String): Boolean = store.data.first()[booleanPreferencesKey("analog_guide_$packageName")] == true
    suspend fun setGuideDone(packageName: String) { store.edit { it[booleanPreferencesKey("analog_guide_$packageName")] = true } }

    private suspend fun put(key: Preferences.Key<String>, mode: AnalogMode?) {
        store.edit { if (mode == null) it.remove(key) else it[key] = mode.name }
    }

    private fun parse(name: String) = AnalogMode.entries.firstOrNull { it.name == name }

    private fun hash(s: String) = MessageDigest.getInstance("SHA-1").digest(s.toByteArray()).take(10).joinToString("") { "%02x".format(it) }
}

/** O que foi aplicado em cada jogo/emulador (o assistente lê). */
data class AnalogLogEntry(val at: Long, val game: String, val systemId: String, val emulator: String, val mode: AnalogMode, val how: String)

class AnalogLog(private val dir: File) {
    private val file get() = File(dir, "analog-log.tsv")

    fun add(e: AnalogLogEntry) {
        dir.mkdirs()
        val all = (entries() + e).takeLast(MAX)
        file.writeText(all.joinToString("") { listOf(it.at, it.game, it.systemId, it.emulator, it.mode.name, it.how).joinToString("\t") { v -> v.toString().replace('\t', ' ').replace('\n', ' ') } + "\n" })
    }

    fun entries(): List<AnalogLogEntry> = runCatching {
        file.readLines().mapNotNull { l ->
            val p = l.split('\t')
            if (p.size < 6) null else AnalogLogEntry(p[0].toLong(), p[1], p[2], p[3], AnalogMode.valueOf(p[4]), p[5])
        }
    }.getOrDefault(emptyList())

    private companion object { const val MAX = 40 }
}
