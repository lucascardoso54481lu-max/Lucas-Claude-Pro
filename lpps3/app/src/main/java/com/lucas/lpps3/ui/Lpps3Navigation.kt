package com.lucas.lpps3.ui

import android.content.Intent
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.hilt.navigation.compose.hiltViewModel
import com.lucas.lpps3.manager.ManagerScreen
import com.lucas.lpps3.feature.boot.BootMode
import com.lucas.lpps3.assistant.AssistantEvent
import com.lucas.lpps3.assistant.AssistantOrb
import com.lucas.lpps3.assistant.AssistantPanel
import com.lucas.lpps3.assistant.AssistantViewModel
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.feature.assistant.ActionKind
import com.lucas.lpps3.feature.assistant.AssistantAction
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.unit.dp
import com.lucas.lpps3.feature.boot.BootScreen
import com.lucas.lpps3.feature.boot.PressAnyButtonScreen
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.lucas.lpps3.ui.controllertest.ControllerTestScreen
import com.lucas.lpps3.ui.miui.MiuiAssistantScreen
import com.lucas.lpps3.ui.remap.RemapScreen
import com.lucas.lpps3.ui.xmb.ItemKind
import com.lucas.lpps3.ui.xmb.XmbCatalog
import com.lucas.lpps3.ui.xmb.XmbItem
import com.lucas.lpps3.ui.xmb.XmbRequest
import com.lucas.lpps3.ui.xmb.XmbScreen
import com.lucas.lpps3.ui.xmb.XmbViewModel

private enum class Screen { Boot, PressAny, AfterBoot, PickUser, Xmb, ControllerTest, Remap, Miui, Manager }

/** Como abrir: modo da abertura, volume (0–1) e se mostra "Pressione qualquer botão". */
data class BootConfig(val mode: BootMode, val volume: Float, val pressAnyButton: Boolean)

/** Boot → tela em cruz; Configurações abre pasta de ROMs, teste e remapeamento do controle. */
@Composable
fun Lpps3Navigation(
    onExitConsole: () -> Unit,
    onLaunchGame: (XmbItem) -> Unit,
    /** Null enquanto as configurações carregam (alguns milissegundos): tela preta. */
    boot: BootConfig?,
    onBootFinished: () -> Unit = {},
    analogGuide: com.lucas.lpps3.launch.LaunchOutcome.AnalogGuide? = null,
    onGuideChoice: (com.lucas.lpps3.launch.GuideChoice) -> Unit = {},
    viewModel: NavViewModel = hiltViewModel(),
    xmbViewModel: XmbViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    var screen by rememberSaveable { mutableStateOf(Screen.Boot) }
    var remapDescriptor by rememberSaveable { mutableStateOf<String?>(null) }
    var askCity by remember { mutableStateOf(false) }
    var userName by remember { mutableStateOf<XmbRequest.UserName?>(null) }
    var searchText by remember { mutableStateOf<XmbRequest.SearchText?>(null) }
    var photo by remember { mutableStateOf<XmbRequest.OpenPhoto?>(null) }
    val profileList by viewModel.profiles.collectAsState()
    val currentUser by viewModel.currentProfile.collectAsState()
    // Depois da abertura: escolher quem joga, se houver mais de um usuário (espera a lista carregar).
    fun afterBoot() = Screen.AfterBoot
    LaunchedEffect(screen, profileList) {
        val list = profileList ?: return@LaunchedEffect
        if (screen == Screen.AfterBoot) screen = if (list.size > 1) Screen.PickUser else Screen.Xmb
    }
    // O coletor abaixo vive a tela toda: lê o passo a passo atual, não o da primeira composição.
    val guideNow by androidx.compose.runtime.rememberUpdatedState(analogGuide)
    var assistantOpen by rememberSaveable { mutableStateOf(false) }
    // Quando abriu: o mesmo ◯/B que abriu o painel não pode fechá-lo em seguida.
    var assistantOpenedAt by remember { mutableStateOf(0L) }
    LaunchedEffect(assistantOpen) { if (assistantOpen) assistantOpenedAt = android.os.SystemClock.uptimeMillis() }
    val assistantVm: AssistantViewModel = hiltViewModel()
    val gamepads by viewModel.gamepads.collectAsState()

    LaunchedEffect(screen) { if (screen != Screen.Boot) onBootFinished() }

    // A biblioteca começa a carregar já durante a abertura: a XMB abre pronta.
    LaunchedEffect(xmbViewModel) { xmbViewModel.collectLibrary() }

    fun toast(text: String) = Toast.makeText(context, text, Toast.LENGTH_SHORT).show()

    LaunchedEffect(viewModel) { viewModel.updateNotices.collect { Toast.makeText(context, it, Toast.LENGTH_LONG).show() } }

    val pickFolder = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        uri?.let { xmbViewModel.setRomFolder(it.toString()) }
    }

    val locationPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) {
            xmbViewModel.applySettingNow(XmbCatalog.SETTINGS_WEATHER, "location")
            viewModel.refreshWeather()
        } else {
            toast("Sem a localização, digite a cidade em Clima na barra.")
        }
    }

    val voice = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        r.data?.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()?.let(assistantVm::ask)
    }

    fun startVoice() {
        val intent = Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "pt-BR")
            .putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, "Pergunte ao assistente")
        runCatching { voice.launch(intent) }.onFailure { toast("Este celular não tem reconhecimento de voz (instale o app Google).") }
    }

    val createBackup = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        uri?.let { viewModel.exportBackup(it) { msg -> toast(msg) } }
    }
    val openBackup = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        uri?.let { viewModel.restoreBackup(it) { msg -> toast(msg) } }
    }
    val exportSaves = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/zip")) { uri ->
        uri?.let { viewModel.exportSaves(it) { msg -> toast(msg) } }
    }
    val importSaves = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        uri?.let { viewModel.importSaves(it) { msg -> toast(msg) } }
    }

    fun openPlayStore(pkg: String) {
        val market = Intent(Intent.ACTION_VIEW, android.net.Uri.parse("market://details?id=$pkg")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { context.startActivity(market) }.onFailure {
            runCatching {
                context.startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse("https://play.google.com/store/apps/details?id=$pkg")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }.onFailure { toast("Não consegui abrir a loja.") }
        }
    }

    fun openRemap() {
        val d = viewModel.gamepads.value.firstOrNull()?.descriptor
        if (d == null) {
            toast("Conecte um controle para remapear os botões.")
            return
        }
        remapDescriptor = d
        screen = Screen.Remap
    }

    fun runAction(a: AssistantAction) {
        when (a.kind) {
            ActionKind.Rescan -> xmbViewModel.rescan()
            ActionKind.PickRomFolder -> pickFolder.launch(null)
            ActionKind.AllowDownloads -> openAllFilesAccess(context) { toast(it) }
            ActionKind.OpenScanReport -> { assistantOpen = false; xmbViewModel.showScanReport() }
            ActionKind.OpenManager -> { assistantOpen = false; screen = Screen.Manager }
            ActionKind.OpenPlayStore -> a.arg?.let(::openPlayStore)
            ActionKind.OpenMiuiAssistant -> { assistantOpen = false; screen = Screen.Miui }
            ActionKind.OpenControllerTest -> { assistantOpen = false; screen = Screen.ControllerTest }
            ActionKind.OpenRemap -> { assistantOpen = false; openRemap() }
            ActionKind.OpenBluetooth -> runCatching {
                context.startActivity(Intent(android.provider.Settings.ACTION_BLUETOOTH_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }.onFailure { toast("Não encontrei a tela de Bluetooth.") }
            ActionKind.UseLocation -> locationPermission.launch(android.Manifest.permission.ACCESS_COARSE_LOCATION)
            ActionKind.TypeCity -> askCity = true
            ActionKind.SelfUpdate -> viewModel.selfUpdate { toast(it) }
        }
    }

    // Segurar Select (ou L3) abre o assistente; Y/△ abre e já escuta. Aberto, o controle vai para ele.
    LaunchedEffect(Unit) {
        viewModel.actions.collect { a ->
            if (screen != Screen.Xmb || guideNow != null || userName != null || searchText != null || photo != null) return@collect
            when {
                assistantOpen -> if (!(a == LauncherAction.Back && android.os.SystemClock.uptimeMillis() - assistantOpenedAt < 400)) assistantVm.onAction(a)
                a == LauncherAction.Assistant -> assistantOpen = true
                a == LauncherAction.Voice && !xmbViewModel.consumesVoice() -> { assistantOpen = true; startVoice() }
            }
        }
    }
    LaunchedEffect(assistantVm) {
        assistantVm.events.collect { e ->
            when (e) {
                AssistantEvent.Close -> assistantOpen = false
                AssistantEvent.Voice -> startVoice()
                is AssistantEvent.Run -> runAction(e.action)
            }
        }
    }

    if (askCity) {
        CityDialog(onDismiss = { askCity = false }) { name ->
            askCity = false
            xmbViewModel.setWeatherCity(name)
            viewModel.refreshWeather()
        }
    }

    when (screen) {
        Screen.Boot -> if (boot == null) {
            Box(Modifier.fillMaxSize().background(Color.Black))
        } else {
            BootScreen(boot.mode, boot.volume, viewModel.actions) { skipped ->
                screen = if (boot.pressAnyButton && !skipped) Screen.PressAny else afterBoot()
            }
        }
        Screen.PressAny -> PressAnyButtonScreen(viewModel.actions) { screen = afterBoot() }
        Screen.AfterBoot -> Unit // instantes, até a lista de usuários carregar
        Screen.PickUser -> com.lucas.lpps3.ui.users.ProfileSelectScreen(profileList.orEmpty(), currentUser, viewModel.actions) { id ->
            viewModel.selectProfile(id)
            screen = Screen.Xmb
        }
        Screen.Xmb -> Box(Modifier.fillMaxSize()) {
            XmbScreen(
            acceptInput = !assistantOpen && analogGuide == null && userName == null && searchText == null && photo == null,
            viewModel = xmbViewModel,
            onRequest = { request ->
                when (request) {
                    is XmbRequest.Message -> toast(request.text)
                    XmbRequest.LocationPermission -> locationPermission.launch(android.Manifest.permission.ACCESS_COARSE_LOCATION)
                    XmbRequest.AskCity -> askCity = true
                    XmbRequest.OpenAssistant -> assistantOpen = true
                    is XmbRequest.UserName -> userName = request
                    is XmbRequest.SearchText -> searchText = request
                    is XmbRequest.OpenPhoto -> photo = request
                    is XmbRequest.Activate -> when {
                        request.item.kind == ItemKind.Game -> { assistantOpen = false; onLaunchGame(request.item) }
                        request.item.id == XmbCatalog.SETTINGS_ROM_FOLDER -> pickFolder.launch(null)
                        request.item.id == XmbCatalog.SETTINGS_RESCAN -> xmbViewModel.rescan()
                        request.item.id == XmbCatalog.SETTINGS_DATE_TIME -> runCatching {
                            context.startActivity(Intent(android.provider.Settings.ACTION_DATE_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        }.onFailure { toast("Não encontrei o ajuste de data e hora.") }
                        request.item.id == XmbCatalog.SETTINGS_DOWNLOADS -> openAllFilesAccess(context) { toast(it) }
                        request.item.id == XmbCatalog.SETTINGS_CONTROLLER_TEST -> screen = Screen.ControllerTest
                        request.item.id == XmbCatalog.SETTINGS_REMAP -> openRemap()
                        request.item.id == XmbCatalog.EXIT_CONSOLE -> onExitConsole()
                        request.item.id == XmbCatalog.SETTINGS_MIUI -> screen = Screen.Miui
                        request.item.id == XmbCatalog.SETTINGS_MANAGER -> screen = Screen.Manager
                        request.item.id == XmbCatalog.SETTINGS_SELF_UPDATE -> viewModel.selfUpdate { toast(it) }
                        request.item.id == XmbCatalog.SETTINGS_BACKUP ->
                            createBackup.launch("lpps3-backup-${java.text.SimpleDateFormat("yyyyMMdd", java.util.Locale.ROOT).format(java.util.Date())}.json")
                        request.item.id == XmbCatalog.SETTINGS_SAVES_EXPORT ->
                            exportSaves.launch("lpps3-saves-${java.text.SimpleDateFormat("yyyyMMdd", java.util.Locale.ROOT).format(java.util.Date())}.zip")
                        request.item.id == XmbCatalog.SETTINGS_SAVES_IMPORT -> importSaves.launch(arrayOf("application/zip", "application/octet-stream"))
                        request.item.id == XmbCatalog.SETTINGS_RESTORE -> openBackup.launch(arrayOf("application/json", "application/octet-stream", "text/plain"))
                        request.item.id == XmbCatalog.SETTINGS_HOME -> runCatching {
                            context.startActivity(Intent(android.provider.Settings.ACTION_HOME_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        }.onFailure { toast("Não encontrei a tela de tela inicial padrão neste celular.") }
                    }
                }
            },
        )
            analogGuide?.let { g -> com.lucas.lpps3.launch.AnalogGuideScreen(g, viewModel.actions, onGuideChoice) }
            userName?.let { req ->
                com.lucas.lpps3.ui.users.UserNameScreen(
                    if (req.profileId == null) "Criar novo usuário" else "Mudar o nome",
                    req.current,
                    viewModel.actions,
                ) { name ->
                    userName = null
                    if (name != null) xmbViewModel.onUserName(req.profileId, name)
                }
            }
            searchText?.let { req ->
                com.lucas.lpps3.ui.users.UserNameScreen(
                    "Buscar jogo",
                    req.current,
                    viewModel.actions,
                    hint = "Parte do nome (D-pad e ✕/A; Start busca; ◯/B cancela)",
                    sendLabel = "Buscar",
                ) { q ->
                    searchText = null
                    xmbViewModel.onSearch(q)
                }
            }
            photo?.let { p -> com.lucas.lpps3.photos.PhotoViewer(p.photos, p.index, viewModel.actions) { photo = null } }
            AssistantOrb(onClick = { assistantOpen = true }, modifier = Modifier.align(Alignment.TopStart).padding(start = 28.dp, top = 14.dp))
            if (assistantOpen) {
                // Tocar fora do painel fecha o assistente.
                Box(
                    Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.25f))
                        .clickable(remember { androidx.compose.foundation.interaction.MutableInteractionSource() }, indication = null) { assistantOpen = false },
                )
                AssistantPanel(
                    assistantVm,
                    onClose = { assistantOpen = false },
                    confirmGlyph = com.lucas.lpps3.ui.status.ButtonGlyphs.confirm(gamepads.firstOrNull()?.family ?: com.lucas.lpps3.core.input.model.GamepadFamily.Generic),
                    // O painel segura o toque (só fora dele fecha).
                    modifier = Modifier.align(Alignment.CenterStart)
                        .clickable(remember { androidx.compose.foundation.interaction.MutableInteractionSource() }, indication = null) { },
                )
            }
        }
        Screen.Manager -> ManagerScreen(onBack = { screen = Screen.Xmb })
        Screen.Miui -> MiuiAssistantScreen(actions = viewModel.actions, onBack = { screen = Screen.Xmb })
        Screen.ControllerTest -> ControllerTestScreen(
            onOpenRemap = { remapDescriptor = it; screen = Screen.Remap },
            onBack = { screen = Screen.Xmb },
        )
        Screen.Remap -> {
            val d = remapDescriptor
            if (d == null) {
                screen = Screen.Xmb
            } else {
                RemapScreen(descriptor = d, onFinished = { screen = Screen.Xmb })
            }
        }
    }
}

/** Abre a tela "Acesso a todos os arquivos" do LPPS3 (liga ou desliga a leitura da pasta Download). */
private fun openAllFilesAccess(context: android.content.Context, toast: (String) -> Unit) {
    if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.R) {
        toast("Esta opção precisa do Android 11 ou mais novo.")
        return
    }
    val pkg = android.net.Uri.parse("package:${context.packageName}")
    val ok = runCatching {
        context.startActivity(Intent(android.provider.Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, pkg).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }.isSuccess || runCatching {
        context.startActivity(Intent(android.provider.Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }.isSuccess
    if (ok) toast("Ligue \"Permitir acesso para gerenciar todos os arquivos\" e volte.") else toast("Não encontrei a tela de acesso aos arquivos.")
}

/** Caixa para digitar a cidade do clima (teclado do celular). */
@Composable
private fun CityDialog(onDismiss: () -> Unit, onConfirm: (String) -> Unit) {
    var text by remember { mutableStateOf("") }
    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDismiss,
        title = { androidx.compose.material3.Text("Cidade do clima") },
        text = {
            androidx.compose.material3.OutlinedTextField(
                value = text,
                onValueChange = { text = it },
                singleLine = true,
                placeholder = { androidx.compose.material3.Text("Ex.: Campinas") },
            )
        },
        confirmButton = {
            androidx.compose.material3.TextButton(onClick = { if (text.isNotBlank()) onConfirm(text.trim()) }) { androidx.compose.material3.Text("Salvar") }
        },
        dismissButton = { androidx.compose.material3.TextButton(onClick = onDismiss) { androidx.compose.material3.Text("Cancelar") } },
    )
}
