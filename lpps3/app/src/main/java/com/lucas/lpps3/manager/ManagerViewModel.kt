package com.lucas.lpps3.manager

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.feature.emulators.android.EmulatorRepository
import com.lucas.lpps3.feature.emulators.apps.AppCatalog
import com.lucas.lpps3.feature.emulators.apps.AppManager
import com.lucas.lpps3.feature.emulators.apps.AppSource
import com.lucas.lpps3.feature.emulators.apps.AppState
import com.lucas.lpps3.feature.emulators.apps.ApkInstaller
import com.lucas.lpps3.feature.emulators.apps.InstallEvent
import com.lucas.lpps3.feature.emulators.apps.InstallEvents
import com.lucas.lpps3.feature.emulators.cores.BiosReq
import com.lucas.lpps3.feature.emulators.cores.CoreCatalog
import com.lucas.lpps3.feature.emulators.cores.CoreManager
import com.lucas.lpps3.feature.emulators.cores.CoreState
import com.lucas.lpps3.feature.emulators.cores.EngineChoice
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import javax.inject.Inject

data class BiosRow(val req: BiosReq, val found: Boolean)

data class ManagerUi(
    val consoleIndex: Int = 0,
    val column: Int = 0,
    val rowIndex: Int = 0,
    val actions: List<Action>? = null,
    val actionIndex: Int = 0,
    val defaults: Map<String, String?> = emptyMap(),
    val sizes: Map<String, Long> = emptyMap(),
)

@HiltViewModel
class ManagerViewModel @Inject constructor(
    @ApplicationContext private val context: Context,
    private val bus: InputBus,
    private val cores: CoreManager,
    private val apps: AppManager,
    private val emulators: EmulatorRepository,
) : ViewModel() {

    val coreStates: StateFlow<Map<String, CoreState>> = cores.states
    val appStates: StateFlow<Map<String, AppState>> = apps.flow

    private val _ui = MutableStateFlow(ManagerUi())
    val ui: StateFlow<ManagerUi> = _ui.asStateFlow()

    val messages = MutableSharedFlow<String>(extraBufferCapacity = 4)
    val pickBios = MutableSharedFlow<BiosReq>(extraBufferCapacity = 1)
    val back = MutableSharedFlow<Unit>(extraBufferCapacity = 1)

    private val installer = ApkInstaller(context)
    private val systemDir get() = File(context.filesDir, "system")

    init {
        viewModelScope.launch { cores.checkUpdates() }
        viewModelScope.launch { apps.refresh() }
        viewModelScope.launch { loadDefaults() }
        viewModelScope.launch {
            InstallEvents.flow.collect {
                when (it) {
                    InstallEvent.Installed -> messages.tryEmit("Emulador instalado.")
                    is InstallEvent.Failed -> messages.tryEmit("A instalação não terminou${it.message?.let { m -> ": $m" } ?: "."}")
                }
                apps.refresh()
            }
        }
    }

    suspend fun collectInput() {
        bus.actions.collect(::onAction)
    }

    val console get() = ManagerModel.consoles[_ui.value.consoleIndex]
    fun options() = ManagerModel.options(console.system)
    fun bios(): List<BiosRow> = CoreCatalog.forSystem(console.system).flatMap { it.biosFor(console.system) }
        .distinctBy { it.fileName }.map { BiosRow(it, File(systemDir, it.fileName).exists()) }
    private fun rowCount() = options().size + bios().size

    fun onAction(action: LauncherAction) {
        val ui = _ui.value
        ui.actions?.let { acts ->
            when (action) {
                LauncherAction.Up -> _ui.value = ui.copy(actionIndex = (ui.actionIndex - 1).coerceAtLeast(0))
                LauncherAction.Down -> _ui.value = ui.copy(actionIndex = (ui.actionIndex + 1).coerceAtMost(acts.size - 1))
                LauncherAction.Confirm -> { _ui.value = ui.copy(actions = null); perform(acts[ui.actionIndex]) }
                LauncherAction.Back -> _ui.value = ui.copy(actions = null)
                else -> Unit
            }
            return
        }
        when (action) {
            LauncherAction.Up -> if (ui.column == 0) selectConsole(ui.consoleIndex - 1) else _ui.value = ui.copy(rowIndex = (ui.rowIndex - 1).coerceAtLeast(0))
            LauncherAction.Down -> if (ui.column == 0) selectConsole(ui.consoleIndex + 1) else _ui.value = ui.copy(rowIndex = (ui.rowIndex + 1).coerceAtMost(rowCount() - 1))
            LauncherAction.Right, LauncherAction.Confirm -> if (ui.column == 0) _ui.value = ui.copy(column = 1, rowIndex = 0) else openActions()
            LauncherAction.Left, LauncherAction.Back -> if (ui.column == 1) _ui.value = ui.copy(column = 0) else back.tryEmit(Unit)
            LauncherAction.PrevCategory -> selectConsole(ui.consoleIndex - 1)
            LauncherAction.NextCategory -> selectConsole(ui.consoleIndex + 1)
            else -> Unit
        }
    }

    fun selectConsole(index: Int) {
        val i = index.coerceIn(0, ManagerModel.consoles.size - 1)
        _ui.value = _ui.value.copy(consoleIndex = i, rowIndex = 0)
        loadSizes()
    }

    fun tapRow(index: Int) {
        _ui.value = _ui.value.copy(column = 1, rowIndex = index)
        openActions()
    }

    fun tapAction(index: Int) {
        val acts = _ui.value.actions ?: return
        _ui.value = _ui.value.copy(actions = null)
        perform(acts[index])
    }

    fun closeActions() {
        _ui.value = _ui.value.copy(actions = null)
    }

    private fun openActions() {
        val ui = _ui.value
        val opts = options()
        val acts = if (ui.rowIndex < opts.size) actionsFor(opts[ui.rowIndex]) else listOf(Action.Download) // BIOS: escolher arquivo
        if (acts.isEmpty()) {
            messages.tryEmit("Nada a fazer agora. Aguarde a consulta terminar.")
            return
        }
        _ui.value = ui.copy(actions = acts, actionIndex = 0)
    }

    fun actionsFor(o: EmulatorOptionEntry): List<Action> {
        val default = _ui.value.defaults[console.system]
        return when (o.kind) {
            OptionKind.Core -> ManagerModel.coreActions(cores.state(o.id), isDefault = default == EngineChoice.CORE_PREFIX + o.id)
            OptionKind.App -> {
                val app = AppCatalog.byId(o.id)!!
                val state = appStates.value[o.id] ?: AppState.Unknown
                val ext = when (app.source) {
                    is AppSource.Page -> ExternalKind.Page
                    is AppSource.PlayStore -> ExternalKind.Store
                    is AppSource.GitHub -> null
                }
                val installed = installer.installedVersion(app.packageName) != null
                ManagerModel.appActions(state, installed, isDefault = default == o.id, external = ext)
            }
        }
    }

    private fun perform(action: Action) {
        val ui = _ui.value
        val opts = options()
        if (ui.rowIndex >= opts.size) {
            bios().getOrNull(ui.rowIndex - opts.size)?.let { pickBios.tryEmit(it.req) }
            return
        }
        val o = opts[ui.rowIndex]
        val system = console.system
        viewModelScope.launch {
            when (action) {
                Action.Download, Action.Update -> if (o.kind == OptionKind.Core) {
                    cores.install(o.id).onSuccess { messages.tryEmit("${o.name} pronto. Os jogos de ${console.name} já rodam dentro do LPPS3.") }
                        .onFailure { messages.tryEmit(it.message ?: "Falha no download.") }
                } else {
                    apps.downloadAndInstall(o.id)?.let { messages.tryEmit(it) }
                }
                Action.Cancel -> if (o.kind == OptionKind.Core) cores.cancel(o.id) else apps.cancel(o.id)
                Action.Remove -> cores.remove(o.id)
                Action.SetDefault -> {
                    emulators.setSystemOverride(system, if (o.kind == OptionKind.Core) EngineChoice.CORE_PREFIX + o.id else o.id)
                    loadDefaults()
                    messages.tryEmit("${o.name} agora é o padrão de ${console.name}.")
                }
                Action.Open, Action.Configure -> {
                    val pkg = AppCatalog.byId(o.id)?.packageName
                    if (pkg == null || !installer.open(pkg)) messages.tryEmit("Não consegui abrir o ${o.name}.")
                }
                Action.OpenPage, Action.OpenStore -> {
                    val url = when (val src = AppCatalog.byId(o.id)?.source) {
                        is AppSource.Page -> src.url
                        is AppSource.PlayStore -> src.url
                        else -> null
                    } ?: return@launch
                    runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
                }
            }
        }
    }

    /** Copia a BIOS escolhida pelo usuário para a pasta de sistema do motor (nunca baixa). */
    fun importBios(req: BiosReq, uri: Uri) = viewModelScope.launch {
        val ok = withContext(Dispatchers.IO) {
            runCatching {
                val dest = File(systemDir, req.fileName).also { it.parentFile?.mkdirs() }
                context.contentResolver.openInputStream(uri)?.use { input -> dest.outputStream().use { input.copyTo(it) } } != null
            }.getOrDefault(false)
        }
        messages.tryEmit(if (ok) "BIOS ${req.fileName} copiada." else "Não consegui copiar a BIOS.")
        _ui.value = _ui.value.copy()
    }

    private suspend fun loadDefaults() {
        val map = ManagerModel.consoles.associate { it.system to emulators.systemOverride(it.system) }
        _ui.value = _ui.value.copy(defaults = map)
    }

    private fun loadSizes() = viewModelScope.launch {
        CoreCatalog.forSystem(console.system).forEach { c ->
            if (c.id !in _ui.value.sizes) cores.downloadSize(c.id)?.let { _ui.value = _ui.value.copy(sizes = _ui.value.sizes + (c.id to it)) }
        }
    }

    init {
        loadSizes()
    }
}
