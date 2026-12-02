package com.lucas.lpps3.feature.assistant

import com.lucas.lpps3.feature.assistant.weather.WeatherResult
import com.lucas.lpps3.feature.library.scan.ScanLog

/** Estado real da biblioteca (diagnoseLibrary). */
data class LibraryFacts(
    val folderChosen: Boolean,
    val folderAccessOk: Boolean,
    val downloadsAccess: Boolean,
    val games: Int,
    val lastScan: ScanLog?,
)

data class WeatherFacts(val result: WeatherResult?, val problem: String?)

data class CoreFact(val id: String, val name: String, val installed: Boolean, val partial: Boolean, val requiredBiosMissing: List<String>)
data class AppFact(val name: String, val packageName: String, val installed: Boolean)

/** Emuladores de um console (diagnoseEmulator): núcleos embutidos (recomendado primeiro) e apps de fora. */
data class EmulatorFacts(val systemId: String, val systemName: String, val cores: List<CoreFact>, val apps: List<AppFact>)

data class ControllerFact(val name: String, val type: String, val connection: String, val customProfile: Boolean)
data class ControllerFacts(val controllers: List<ControllerFact>)

data class SystemFacts(
    val ramFreeMb: Long,
    val ramTotalMb: Long,
    val lowRam: Boolean,
    val storageFreeMb: Long,
    /** null = não dá para saber. */
    val batteryOptimized: Boolean?,
    val isMiui: Boolean,
)

/** O que foi aplicado no analógico quando um jogo abriu (registro do LPPS3). */
data class AnalogApplied(val game: String, val systemId: String, val emulator: String, val mode: String, val how: String, val at: Long)

data class AnalogFacts(val recent: List<AnalogApplied>, val eightWay: Boolean, val deadzonePercent: Int)

/** Ferramentas que leem o app de verdade (o assistente nunca inventa o estado). */
interface AssistantTools {
    suspend fun getWeather(): WeatherFacts
    suspend fun diagnoseLibrary(): LibraryFacts
    /** [systemId] = nome do GameSystem (PSP, PS1, NDS…). Null se o console não existe. */
    suspend fun diagnoseEmulator(systemId: String): EmulatorFacts?
    suspend fun diagnoseController(): ControllerFacts
    suspend fun diagnoseSystem(): SystemFacts
    /** Registro do analógico (o mais recente por último). */
    suspend fun diagnoseAnalog(): AnalogFacts = AnalogFacts(emptyList(), eightWay = true, deadzonePercent = 25)
}

/** Correções que o usuário pode aprovar com um botão (runAction). */
enum class ActionKind {
    Rescan, PickRomFolder, AllowDownloads, OpenScanReport,
    OpenManager, OpenPlayStore,
    OpenMiuiAssistant, OpenControllerTest, OpenRemap, OpenBluetooth,
    UseLocation, TypeCity,
    SelfUpdate,
}

data class AssistantAction(val label: String, val kind: ActionKind, val arg: String? = null)

/** Resposta: texto curto em PT-BR, botões e qual ferramenta foi usada (null = resposta pronta). */
data class Reply(val text: String, val actions: List<AssistantAction> = emptyList(), val tool: String? = null)
