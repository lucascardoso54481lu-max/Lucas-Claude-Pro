package com.lucas.lpps3.feature.emulators.config

import kotlinx.serialization.Serializable

/** Como a ROM chega ao emulador. */
enum class RomMode {
    /** No campo `data` do Intent (link do SAF). */
    DataUri,

    /** Num extra, como link do SAF. */
    ExtraUri,

    /** Num extra, como caminho real (/storage/...). */
    ExtraPath,
}

@Serializable
data class RomArg(
    val mode: RomMode,
    val extra: String? = null,
    /** Extensões que vão por caminho real quando houver (ex.: .cue/.m3u, que citam outros arquivos). */
    val pathForExtensions: List<String> = emptyList(),
)

@Serializable
data class EmulatorDef(
    val id: String,
    val name: String,
    val packageName: String,
    val activity: String? = null,
    val action: String = "android.intent.action.VIEW",
    val rom: RomArg,
    val extras: Map<String, String> = emptyMap(),
    /** Core do RetroArch (ex.: snes9x). */
    val core: String? = null,
    val installUrl: String? = null,
)

@Serializable
data class SystemEmulators(val system: String, val emulators: List<EmulatorDef>)

@Serializable
data class EmulatorConfig(val version: Int = 1, val systems: List<SystemEmulators>) {
    /** Emuladores do sistema, em ordem de prioridade. */
    fun forSystem(system: String): List<EmulatorDef> =
        systems.firstOrNull { it.system.equals(system, ignoreCase = true) }?.emulators.orEmpty()
}
