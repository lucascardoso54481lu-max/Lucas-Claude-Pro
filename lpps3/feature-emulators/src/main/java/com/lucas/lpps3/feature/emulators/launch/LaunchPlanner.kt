package com.lucas.lpps3.feature.emulators.launch

import com.lucas.lpps3.feature.emulators.config.EmulatorDef
import com.lucas.lpps3.feature.emulators.config.RomMode

/** O jogo a abrir. [realPath] só existe para pastas na memória interna/cartão. */
data class GameRef(val uri: String, val realPath: String?, val system: String, val fileName: String)

/** Tudo o que é preciso para montar o Intent (sem depender do Android). */
data class LaunchSpec(
    val packageName: String,
    val activity: String?,
    val action: String,
    val dataUri: String?,
    val extras: Map<String, String>,
    /** Links do SAF que o emulador precisa poder ler. */
    val grantUris: List<String>,
)

sealed interface LaunchPlan {
    data class Ready(val spec: LaunchSpec) : LaunchPlan

    /** O emulador precisa do caminho real e a pasta não tem um (ex.: provedor de nuvem). */
    data class NeedsRealPath(val emulator: EmulatorDef) : LaunchPlan
}

object LaunchPlanner {

    fun plan(game: GameRef, emulator: EmulatorDef): LaunchPlan {
        if (emulator.rom.mode == RomMode.ExtraPath && game.realPath == null) return LaunchPlan.NeedsRealPath(emulator)

        val values = mapOf(
            "{rom.path}" to game.realPath.orEmpty(),
            "{rom.uri}" to game.uri,
            "{core.path}" to emulator.core?.let { corePath(emulator.packageName, it) }.orEmpty(),
            "{package}" to emulator.packageName,
        )
        val extras = emulator.extras.mapValues { (_, v) -> fill(v, values) }.toMutableMap()
        var dataUri: String? = null
        val grants = mutableListOf<String>()

        when (emulator.rom.mode) {
            RomMode.DataUri -> {
                dataUri = game.uri
                grants += game.uri
            }
            RomMode.ExtraUri -> {
                val ext = game.fileName.substringAfterLast('.', "").lowercase()
                if (game.realPath != null && ext in emulator.rom.pathForExtensions.map { it.lowercase() }) {
                    extras[emulator.rom.extra ?: DEFAULT_EXTRA] = game.realPath
                } else {
                    extras[emulator.rom.extra ?: DEFAULT_EXTRA] = game.uri
                    grants += game.uri
                }
            }
            RomMode.ExtraPath -> extras[emulator.rom.extra ?: DEFAULT_EXTRA] = game.realPath!!
        }

        return LaunchPlan.Ready(
            LaunchSpec(
                packageName = emulator.packageName,
                activity = emulator.activity,
                action = emulator.action,
                dataUri = dataUri,
                extras = extras,
                grantUris = grants,
            ),
        )
    }

    fun corePath(packageName: String, core: String) = "/data/data/$packageName/cores/${core}_libretro_android.so"

    private fun fill(template: String, values: Map<String, String>): String =
        values.entries.fold(template) { acc, (k, v) -> acc.replace(k, v) }

    private const val DEFAULT_EXTRA = "ROM"
}
