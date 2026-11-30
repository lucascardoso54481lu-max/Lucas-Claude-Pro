package com.lucas.lpps3.backup

import android.content.Context
import android.net.Uri
import com.lucas.lpps3.core.input.InputSettingsStore
import com.lucas.lpps3.feature.emulators.android.EmulatorRepository
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.settings.BackgroundColor
import com.lucas.lpps3.feature.settings.SettingsStore
import com.lucas.lpps3.feature.settings.backup.Backup
import com.lucas.lpps3.feature.settings.backup.BackupCodec
import com.lucas.lpps3.feature.settings.backup.CurrentGame
import com.lucas.lpps3.feature.settings.backup.GameUserData
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withContext

/** Salva e restaura favoritos, tempo jogado, escolhas de emulador e configurações. */
class BackupService(
    private val context: Context,
    private val library: LibraryRepository,
    private val settings: SettingsStore,
    private val inputSettings: InputSettingsStore,
    private val emulators: EmulatorRepository,
) {

    suspend fun export(target: Uri): String = withContext(Dispatchers.IO) {
        runCatching {
            val s = settings.settings.first()
            val backup = Backup(
                settings = mapOf(
                    "color" to s.color.name,
                    "sounds" to s.sounds.toString(),
                    "bootScreen" to s.bootScreen.toString(),
                    "gameModeDnd" to s.gameModeDnd.toString(),
                    "deadzone" to inputSettings.deadzone.first().toString(),
                ),
                systemEmulators = GameSystem.entries.mapNotNull { sys -> emulators.systemOverride(sys.name)?.let { sys.name to it } }.toMap(),
                games = library.snapshot()
                    .filter { it.favorite || it.playTimeMs > 0 || it.emulatorOverride != null || it.customCoverUri != null }
                    .map { GameUserData(it.system.name, it.fileName, it.favorite, it.playTimeMs, it.lastPlayedAt, it.emulatorOverride, it.customCoverUri) },
            )
            context.contentResolver.openOutputStream(target, "wt")?.use { it.write(BackupCodec.encode(backup).toByteArray()) }
                ?: error("sem saída")
            "Backup salvo: ${backup.games.size} jogos com dados."
        }.getOrElse { "Não consegui salvar o backup." }
    }

    suspend fun restore(source: Uri): String = withContext(Dispatchers.IO) {
        val text = runCatching {
            context.contentResolver.openInputStream(source)?.use { it.readBytes().toString(Charsets.UTF_8) }
        }.getOrNull() ?: return@withContext "Não consegui ler o arquivo."
        val backup = BackupCodec.decode(text).getOrElse { return@withContext it.message ?: "Arquivo de backup inválido." }

        settings.update { cur ->
            cur.copy(
                color = BackgroundColor.entries.firstOrNull { it.name == backup.settings["color"] } ?: cur.color,
                sounds = backup.settings["sounds"]?.toBooleanStrictOrNull() ?: cur.sounds,
                bootScreen = backup.settings["bootScreen"]?.toBooleanStrictOrNull() ?: cur.bootScreen,
                gameModeDnd = backup.settings["gameModeDnd"]?.toBooleanStrictOrNull() ?: cur.gameModeDnd,
            )
        }
        backup.settings["deadzone"]?.toFloatOrNull()?.let { inputSettings.setDeadzone(it) }
        backup.systemEmulators.forEach { (system, id) -> emulators.setSystemOverride(system, id) }

        val current = library.snapshot().map { CurrentGame(it.uri, it.system.name, it.fileName) }
        val matched = BackupCodec.matchGames(backup.games, current)
        matched.forEach { (uri, d) -> library.applyUserData(uri, d.favorite, d.playTimeMs, d.lastPlayedAt, d.emulatorOverride, d.customCover) }
        "Backup restaurado: ${matched.size} de ${backup.games.size} jogos encontrados."
    }
}
