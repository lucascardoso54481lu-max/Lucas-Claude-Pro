package com.lucas.lpps3.feature.settings.backup

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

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

    fun decode(text: String): Result<Backup> = runCatching {
        val backup = json.decodeFromString(Backup.serializer(), text)
        require(backup.format == Backup.FORMAT) { "Este arquivo não é um backup do LPPS3." }
        require(backup.version <= Backup.VERSION) { "Backup de uma versão mais nova do LPPS3." }
        backup
    }

    /** uri do jogo atual → dados salvos, casando por sistema e nome do arquivo. */
    fun matchGames(saved: List<GameUserData>, current: List<CurrentGame>): Map<String, GameUserData> {
        val byKey = saved.associateBy { it.system to it.fileName.lowercase() }
        return current.mapNotNull { g -> byKey[g.system to g.fileName.lowercase()]?.let { g.uri to it } }.toMap()
    }
}
