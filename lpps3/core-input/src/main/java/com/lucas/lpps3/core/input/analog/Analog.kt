package com.lucas.lpps3.core.input.analog

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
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

/** Preferências do analógico: geral, por console e por jogo, e as diagonais. */
class AnalogSettingsStore(private val store: DataStore<Preferences>) {
    private val globalKey = stringPreferencesKey("analog_global")
    private val eightWayKey = booleanPreferencesKey("analog_eight_way")
    private fun systemKey(id: String) = stringPreferencesKey("analog_sys_$id")
    private fun gameKey(uri: String) = stringPreferencesKey("analog_game_" + hash(uri))

    val global: Flow<AnalogMode?> = store.data.map { p -> p[globalKey]?.let(::parse) }
    val eightWay: Flow<Boolean> = store.data.map { it[eightWayKey] ?: true }

    fun system(id: String): Flow<AnalogMode?> = store.data.map { p -> p[systemKey(id)]?.let(::parse) }
    fun game(uri: String): Flow<AnalogMode?> = store.data.map { p -> p[gameKey(uri)]?.let(::parse) }

    suspend fun modeFor(gameUri: String, systemId: String): AnalogMode {
        val p = store.data.first()
        return AnalogResolver.resolve(p[gameKey(gameUri)]?.let(::parse), p[systemKey(systemId)]?.let(::parse), p[globalKey]?.let(::parse), systemId)
    }

    suspend fun setGlobal(mode: AnalogMode?) = put(globalKey, mode)
    suspend fun setSystem(id: String, mode: AnalogMode?) = put(systemKey(id), mode)
    suspend fun setGame(uri: String, mode: AnalogMode?) = put(gameKey(uri), mode)
    suspend fun setEightWay(on: Boolean) { store.edit { it[eightWayKey] = on } }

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
