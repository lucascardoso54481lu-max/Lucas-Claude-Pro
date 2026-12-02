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

private const val MAX_BYTES = 10 * 1024 * 1024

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
                    "music" to s.music.toString(),
                    "waveSpeed" to s.waveSpeed.toString(),
                    "wavesPaused" to s.wavesPaused.toString(),
                    "showCovers" to s.showCovers.toString(),
                    "bootStyle" to s.bootStyle.name,
                    "bootVolume" to s.bootVolume.toString(),
                    "pressAnyButton" to s.pressAnyButton.toString(),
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
            context.contentResolver.openInputStream(source)?.use { input ->
                // Backups são pequenos; limita a 10 MB para não travar com um arquivo errado.
                val out = java.io.ByteArrayOutputStream()
                val buffer = ByteArray(64 * 1024)
                while (true) {
                    val n = input.read(buffer)
                    if (n < 0) break
                    out.write(buffer, 0, n)
                    if (out.size() > MAX_BYTES) return@use null
                }
                out.toByteArray().toString(Charsets.UTF_8)
            }
        }.getOrNull() ?: return@withContext "Não consegui ler o arquivo."
        val backup = BackupCodec.decode(text).getOrElse { return@withContext it.message ?: "Arquivo de backup inválido." }
        runCatching { apply(backup) }.getOrElse { "Não consegui restaurar o backup." }
    }

    private suspend fun apply(backup: Backup): String {
        settings.update { cur ->
            cur.copy(
                color = BackgroundColor.entries.firstOrNull { it.name == backup.settings["color"] } ?: cur.color,
                sounds = backup.settings["sounds"]?.toBooleanStrictOrNull() ?: cur.sounds,
                music = backup.settings["music"]?.toBooleanStrictOrNull() ?: cur.music,
                waveSpeed = backup.settings["waveSpeed"]?.toFloatOrNull() ?: cur.waveSpeed,
                wavesPaused = backup.settings["wavesPaused"]?.toBooleanStrictOrNull() ?: cur.wavesPaused,
                showCovers = backup.settings["showCovers"]?.toBooleanStrictOrNull() ?: cur.showCovers,
                // Backups antigos guardavam só liga/desliga ("bootScreen").
                bootStyle = backup.settings["bootStyle"]?.let { n -> com.lucas.lpps3.feature.settings.BootStyle.entries.firstOrNull { it.name == n } }
                    ?: backup.settings["bootScreen"]?.toBooleanStrictOrNull()?.let { if (it) com.lucas.lpps3.feature.settings.BootStyle.Full else com.lucas.lpps3.feature.settings.BootStyle.Off }
                    ?: cur.bootStyle,
                bootVolume = backup.settings["bootVolume"]?.toIntOrNull() ?: cur.bootVolume,
                pressAnyButton = backup.settings["pressAnyButton"]?.toBooleanStrictOrNull() ?: cur.pressAnyButton,
                gameModeDnd = backup.settings["gameModeDnd"]?.toBooleanStrictOrNull() ?: cur.gameModeDnd,
            )
        }
        backup.settings["deadzone"]?.toFloatOrNull()?.let { inputSettings.setDeadzone(it) }
        backup.systemEmulators.forEach { (system, id) -> emulators.setSystemOverride(system, id) }

        val current = library.snapshot().map { CurrentGame(it.uri, it.system.name, it.fileName) }
        val matched = BackupCodec.matchGames(backup.games, current)
        matched.forEach { (uri, d) -> library.applyUserData(uri, d.favorite, d.playTimeMs, d.lastPlayedAt, d.emulatorOverride, d.customCover) }
        return "Backup restaurado: ${matched.size} de ${backup.games.size} jogos encontrados."
    }
}
