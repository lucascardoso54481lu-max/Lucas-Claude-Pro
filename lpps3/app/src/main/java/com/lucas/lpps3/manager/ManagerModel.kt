package com.lucas.lpps3.manager

import com.lucas.lpps3.feature.emulators.apps.AppCatalog
import com.lucas.lpps3.feature.emulators.apps.AppState
import com.lucas.lpps3.feature.emulators.cores.CoreCatalog
import com.lucas.lpps3.feature.emulators.cores.CoreState
import com.lucas.lpps3.feature.emulators.cores.Fit
import java.util.Locale

data class ConsoleEntry(val system: String, val name: String, val manufacturer: String)

enum class OptionKind { Core, App }

enum class ExternalKind { Page, Store }

data class EmulatorOptionEntry(
    val kind: OptionKind,
    val id: String,
    val name: String,
    val recommended: Boolean,
    val partial: Boolean,
    val notes: String,
)

enum class Action(val label: String) {
    Download("Baixar"),
    Cancel("Cancelar"),
    Update("Atualizar"),
    Remove("Remover"),
    SetDefault("Usar como padrão"),
    Open("Abrir emulador"),
    Configure("Configurar"),
    OpenPage("Abrir página oficial"),
    OpenStore("Abrir na Play Store"),
}

/** Regras do Gerenciador de Emuladores (puras, testadas). */
object ManagerModel {

    val consoles = listOf(
        ConsoleEntry("NES", "Nintendo (NES)", "Nintendo"),
        ConsoleEntry("SNES", "Super Nintendo", "Nintendo"),
        ConsoleEntry("GB", "Game Boy", "Nintendo"),
        ConsoleEntry("GBC", "Game Boy Color", "Nintendo"),
        ConsoleEntry("GBA", "Game Boy Advance", "Nintendo"),
        ConsoleEntry("NDS", "Nintendo DS", "Nintendo"),
        ConsoleEntry("N3DS", "Nintendo 3DS", "Nintendo"),
        ConsoleEntry("N64", "Nintendo 64", "Nintendo"),
        ConsoleEntry("PS1", "PlayStation", "Sony"),
        ConsoleEntry("PSP", "PSP", "Sony"),
        ConsoleEntry("SG1000", "SG-1000", "Sega"),
        ConsoleEntry("MasterSystem", "Master System", "Sega"),
        ConsoleEntry("GameGear", "Game Gear", "Sega"),
        ConsoleEntry("MegaDrive", "Mega Drive / Genesis", "Sega"),
        ConsoleEntry("SegaCD", "Sega CD / Mega-CD", "Sega"),
        ConsoleEntry("Sega32X", "Sega 32X", "Sega"),
        ConsoleEntry("Saturn", "Sega Saturn", "Sega"),
        ConsoleEntry("Dreamcast", "Dreamcast", "Sega"),
    )

    /** Núcleos embutidos primeiro (o recomendado no topo), depois os apps externos. */
    fun options(system: String): List<EmulatorOptionEntry> {
        val cores = CoreCatalog.forSystem(system).mapIndexed { i, c ->
            EmulatorOptionEntry(OptionKind.Core, c.id, c.name, recommended = i == 0, partial = c.fit == Fit.Partial, notes = c.notes)
        }
        val apps = AppCatalog.forSystem(system).map { a ->
            EmulatorOptionEntry(OptionKind.App, a.id, a.name, recommended = false, partial = false, notes = a.notes)
        }
        return cores + apps
    }

    fun coreActions(state: CoreState, isDefault: Boolean): List<Action> = when (state) {
        CoreState.NotInstalled, is CoreState.Error -> listOf(Action.Download)
        is CoreState.Downloading -> listOf(Action.Cancel)
        is CoreState.Installed -> listOfNotNull(Action.SetDefault.takeUnless { isDefault }, Action.Remove)
        is CoreState.UpdateAvailable -> listOfNotNull(Action.Update, Action.SetDefault.takeUnless { isDefault }, Action.Remove)
    }

    fun appActions(state: AppState, installedForDefault: Boolean, isDefault: Boolean, external: ExternalKind?): List<Action> {
        val usable = listOfNotNull(Action.Open, Action.Configure, Action.SetDefault.takeUnless { isDefault || !installedForDefault })
        return when (state) {
            is AppState.Available, is AppState.Error -> listOf(Action.Download)
            is AppState.Downloading -> listOf(Action.Cancel)
            is AppState.Installed -> usable
            is AppState.UpdateAvailable -> listOf(Action.Update) + usable
            is AppState.External -> {
                val get = if (external == ExternalKind.Store) Action.OpenStore else Action.OpenPage
                if (state.installed == null) listOf(get) else listOf(get) + usable
            }
            AppState.Incompatible, AppState.Unknown -> emptyList()
        }
    }

    fun coreStatus(state: CoreState): String = when (state) {
        CoreState.NotInstalled -> "Não instalado"
        is CoreState.Downloading -> state.progress?.percent?.let { "Baixando $it%" } ?: "Baixando"
        is CoreState.Installed -> "Instalado"
        is CoreState.UpdateAvailable -> "Atualização disponível"
        is CoreState.Error -> "Erro na instalação: ${state.message}"
    }

    fun appStatus(state: AppState): String = when (state) {
        AppState.Unknown -> "Consultando…"
        is AppState.Available -> "Disponível para download (${state.version})"
        is AppState.Downloading -> state.progress?.percent?.let { "Baixando $it%" } ?: "Baixando"
        is AppState.Installed -> "Instalado${state.version?.let { " ($it)" } ?: ""}"
        is AppState.UpdateAvailable -> "Atualização disponível (${state.available})"
        is AppState.Error -> "Erro na instalação: ${state.message}"
        AppState.Incompatible -> "Incompatível com o dispositivo"
        is AppState.External -> if (state.installed != null) "Instalado (${state.installed})" else "Não instalado"
    }

    private val ptBr = Locale.forLanguageTag("pt-BR")

    fun size(bytes: Long): String = String.format(ptBr, "%.1f MB", bytes / 1_048_576.0)

    fun speed(bytesPerSecond: Long): String = String.format(ptBr, "%.1f MB/s", bytesPerSecond / 1_048_576.0)
}
