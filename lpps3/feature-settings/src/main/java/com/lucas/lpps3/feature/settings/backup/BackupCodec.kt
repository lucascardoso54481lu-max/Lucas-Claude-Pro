package com.lucas.lpps3.feature.settings.backup

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull

/** Dados do usuário de um jogo. A chave é (sistema, nome do arquivo), não o link da pasta. */
@Serializable
data class GameUserData(
    val system: String,
    val fileName: String,
    val favorite: Boolean = false,
    val playTimeMs: Long = 0,
    val lastPlayedAt: Long? = null,
    val emulatorOverride: String? = null,
    val customCover: String? = null,
)

@Serializable
data class Backup(
    val format: String = FORMAT,
    val version: Int = VERSION,
    val settings: Map<String, String> = emptyMap(),
    val systemEmulators: Map<String, String> = emptyMap(),
    val games: List<GameUserData> = emptyList(),
) {
    companion object {
        const val FORMAT = "lpps3-backup"
        const val VERSION = 1
    }
}

/** Jogo da biblioteca atual, para casar com o backup. */
data class CurrentGame(val uri: String, val system: String, val fileName: String)

object BackupCodec {
    private val json = Json {
        prettyPrint = true
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    fun encode(backup: Backup): String = json.encodeToString(Backup.serializer(), backup)

    fun decode(text: String): Result<Backup> {
        val element = runCatching { json.parseToJsonElement(text) }.getOrNull() as? JsonObject
            ?: return Result.failure(IllegalArgumentException(NOT_A_BACKUP))
        // O campo "format" precisa estar no arquivo: um JSON qualquer não é backup.
        if ((element["format"] as? JsonPrimitive)?.contentOrNull != Backup.FORMAT) {
            return Result.failure(IllegalArgumentException(NOT_A_BACKUP))
        }
        val backup = runCatching { json.decodeFromJsonElement(Backup.serializer(), element) }
            .getOrElse { return Result.failure(IllegalArgumentException(NOT_A_BACKUP)) }
        if (backup.version > Backup.VERSION) return Result.failure(IllegalArgumentException("Backup de uma versão mais nova do LPPS3."))
        return Result.success(backup)
    }

    private const val NOT_A_BACKUP = "Este arquivo não é um backup do LPPS3."

    /** uri do jogo atual → dados salvos, casando por sistema e nome do arquivo. */
    fun matchGames(saved: List<GameUserData>, current: List<CurrentGame>): Map<String, GameUserData> {
        val byKey = saved.associateBy { it.system to it.fileName.lowercase() }
        return current.mapNotNull { g -> byKey[g.system to g.fileName.lowercase()]?.let { g.uri to it } }.toMap()
    }
}
