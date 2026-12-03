package com.lucas.lpps3.player

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.DocumentsContract
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import com.lucas.lpps3.core.ui.components.MenuPill
import com.lucas.lpps3.core.ui.components.lpps3Panel
import com.lucas.lpps3.core.input.analog.AnalogDefaults
import com.lucas.lpps3.core.input.analog.AnalogLog
import com.lucas.lpps3.core.input.analog.AnalogLogEntry
import com.lucas.lpps3.core.input.analog.AnalogMode
import com.lucas.lpps3.core.input.analog.AnalogSettingsStore
import com.lucas.lpps3.core.input.analog.StickToDpad
import com.lucas.lpps3.feature.emulators.cores.CoreManager
import com.lucas.lpps3.feature.settings.SettingsStore
import kotlinx.coroutines.flow.first
import com.lucas.lpps3.feature.library.saf.SafRomTree
import com.swordfish.libretrodroid.GLRetroView
import com.swordfish.libretrodroid.GLRetroViewData
import com.swordfish.libretrodroid.ShaderConfig
import com.swordfish.libretrodroid.Variable
import com.lucas.lpps3.feature.emulators.cores.CoreCatalog
import com.swordfish.libretrodroid.VirtualFile
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.security.MessageDigest
import java.util.zip.ZipInputStream
import javax.inject.Inject

/** Jogo rodando dentro do LPPS3 com um núcleo libretro (LibretroDroid). */
@AndroidEntryPoint
class PlayerActivity : ComponentActivity() {

    @Inject lateinit var cores: CoreManager
    @Inject lateinit var settingsStore: SettingsStore
    @Inject lateinit var analogStore: AnalogSettingsStore
    @Inject lateinit var analogLog: AnalogLog
    @Inject lateinit var inputSettings: com.lucas.lpps3.core.input.InputSettingsStore

    private var retroView: GLRetroView? = null
    private val input = PlayerInput()
    private var menuOpen by mutableStateOf(false)
    private var menuIndex by mutableIntStateOf(0)
    private var l2Down = false
    private var fastForward = FastForward(2)
    private var fastForwardOn by mutableStateOf(false)

    /** Só depois do primeiro frame o núcleo carregou o jogo e o salvamento: antes disso não se grava SRAM. */
    @Volatile private var emulationStarted = false
    private var r2Down = false

    // Analógico esquerdo: setinha, nativo ou os dois (perfil do jogo > console > geral > padrão do console).
    private var analogMode by mutableStateOf(AnalogMode.Dpad)
    private var deadzone = com.lucas.lpps3.core.input.InputSettingsStore.DEFAULT_DEADZONE
    private var eightWay = true
    private val menuStick = MenuStick()
    private val dpadChanges = DpadChanges()

    private val gameUri by lazy { intent.getStringExtra(EXTRA_URI)!! }
    private val fileName by lazy { intent.getStringExtra(EXTRA_FILE)!! }
    private val coreId by lazy { intent.getStringExtra(EXTRA_CORE)!! }
    private val system by lazy { intent.getStringExtra(EXTRA_SYSTEM).orEmpty() }
    private val gameKey by lazy { sha1(gameUri) }
    @Inject lateinit var activeProfile: com.lucas.lpps3.core.profile.ActiveProfile

    /** Saves de cada perfil: o primeiro usa as pastas antigas; os outros, profiles/<id>/. */
    private val profileDir by lazy {
        val id = activeProfile.id.value
        if (id == com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID) filesDir else File(filesDir, "profiles/$id")
    }
    private val saveFile by lazy { File(profileDir, "saves/$system/$gameKey.srm").also { it.parentFile?.mkdirs() } }
    private val stateFile by lazy { File(profileDir, "states/$system/$gameKey.state").also { it.parentFile?.mkdirs() } }
    /** "Continuar de onde parou": estado gravado sozinho ao sair. */
    private val resumeFile by lazy { File(profileDir, "resume/$system/$gameKey.state").also { it.parentFile?.mkdirs() } }
    private var resumeEnabled = true
    /** Só grava o "continuar" depois que a pergunta foi respondida (senão gravaria o começo do jogo por cima). */
    @Volatile private var resumeReady = false
    private var batterySaver = false
    private var screenFilter = com.lucas.lpps3.extras.ScreenFilter.None

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        hideBars()
        val corePath = cores.corePath(coreId)
        if (corePath == null) {
            fail("O núcleo $coreId não está baixado. Baixe no Gerenciador de Emuladores.")
            return
        }
        analogMode = AnalogDefaults.forSystem(system)
        lifecycleScope.launch {
            analogMode = analogStore.modeFor(gameUri, system)
            deadzone = inputSettings.deadzone.first()
            eightWay = analogStore.eightWay.first()
            logAnalog()
            val settings = settingsStore.settings.first()
            fastForward = FastForward(settings.fastForwardSpeed)
            resumeEnabled = settings.resumePrompt
            screenFilter = com.lucas.lpps3.extras.ScreenFilters.decode(settings.screenFilters)[system] ?: com.lucas.lpps3.extras.ScreenFilter.None
            batterySaver = com.lucas.lpps3.extras.BatteryWatch.active(this@PlayerActivity, settings.batteryMode)
            if (batterySaver) {
                window.attributes = window.attributes.apply { screenBrightness = SAVER_BRIGHTNESS }
            }
            val files = withContext(Dispatchers.IO) { prepareFiles() }
            files.onFailure { fail(it.message ?: "Não consegui abrir o jogo.") }.onSuccess { start(corePath.absolutePath, it) }
        }
    }

    private fun start(corePath: String, game: Prepared) {
        val data = GLRetroViewData(this).apply {
            coreFilePath = corePath
            when (game) {
                is Prepared.Path -> gameFilePath = game.path
                is Prepared.Virtual -> gameVirtualFiles = game.files
            }
            systemDirectory = File(filesDir, "system").apply { mkdirs() }.absolutePath
            // Cada perfil tem a própria pasta de saves (cartões de memória e saves que o núcleo grava sozinho).
            savesDirectory = File(profileDir, "saves").apply { mkdirs() }.absolutePath
            saveRAMState = saveFile.takeIf { it.exists() }?.readBytes()
            // Opções do núcleo (ex.: DS com as telas lado a lado).
            variables = CoreCatalog.byId(coreId)?.variables.orEmpty().map { (k, v) -> Variable(k, v) }.toTypedArray()
            shader = shaderFor(screenFilter)
            // Economia de bateria: não redesenha quadros repetidos e usa o áudio comum (gasta menos).
            skipDuplicateFrames = batterySaver
            preferLowLatencyAudio = !batterySaver
            rumbleEventsEnabled = true
        }
        val view = GLRetroView(this, data)
        retroView = view
        lifecycle.addObserver(view)
        lifecycleScope.launch {
            view.getGLRetroErrors().collect { code -> fail(errorText(code)) }
        }
        lifecycleScope.launch {
            view.getGLRetroEvents().collect {
                if (it is GLRetroView.GLRetroEvents.FrameRendered && !emulationStarted) {
                    emulationStarted = true
                    onFirstFrame()
                }
            }
        }
        val menu = ComposeView(this).apply { setContent { com.lucas.lpps3.core.ui.theme.Lpps3Theme { MenuOverlay() } } }
        setContentView(
            FrameLayout(this).apply {
                addView(view, FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT)
                addView(menu, FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT)
            },
        )
    }

    // ---- Arquivos do jogo -------------------------------------------------------------------

    private sealed interface Prepared {
        data class Path(val path: String) : Prepared
        data class Virtual(val files: List<VirtualFile>) : Prepared
    }

    private fun prepareFiles(): Result<Prepared> = runCatching {
        val uri = Uri.parse(gameUri)
        val siblings = siblings(uri)
        val textOf: (String) -> String? = { name ->
            siblings[name.lowercase()]?.let { readText(it) } ?: if (name.equals(fileName, true)) readText(uri) else null
        }
        when (val plan = GameFiles.plan(fileName, textOf)) {
            is FilePlan.Unsupported -> error(plan.reason)
            FilePlan.ExtractZip -> Prepared.Path(extractZip(uri))
            FilePlan.Single -> Prepared.Virtual(listOf(virtual(fileName, uri)))
            is FilePlan.Multi -> {
                val missing = plan.others.filter { it.lowercase() !in siblings }
                if (missing.isNotEmpty()) error("Faltam arquivos do jogo na mesma pasta: ${missing.take(3).joinToString()}")
                Prepared.Virtual(listOf(virtual(fileName, uri)) + plan.others.map { virtual(it, siblings.getValue(it.lowercase())) })
            }
        }
    }

    private fun virtual(name: String, uri: Uri): VirtualFile {
        val pfd = contentResolver.openFileDescriptor(uri, "r") ?: error("Não consegui abrir $name.")
        return VirtualFile(GameFiles.virtualPath(name), pfd)
    }

    /** Arquivos da mesma pasta (nome em minúsculas → uri), lidos pelo SAF. */
    private fun siblings(uri: Uri): Map<String, Uri> = runCatching {
        if (uri.scheme == "file") {
            val dir = java.io.File(uri.path ?: return@runCatching emptyMap()).parentFile ?: return@runCatching emptyMap()
            return@runCatching dir.listFiles().orEmpty().filter { it.isFile }.associate { it.name.lowercase() to Uri.fromFile(it) }
        }
        val docId = DocumentsContract.getDocumentId(uri)
        val parentId = docId.substringBeforeLast('/', docId.substringBefore(':') + ":")
        val treeUri = DocumentsContract.buildTreeDocumentUri(uri.authority, DocumentsContract.getTreeDocumentId(uri))
        SafRomTree(this, treeUri).children(parentId).filterNot { it.isDirectory }.associate { it.name.lowercase() to Uri.parse(it.uri) }
    }.getOrDefault(emptyMap())

    private fun readText(uri: Uri): String? = runCatching {
        contentResolver.openInputStream(uri)?.use { s -> s.readBytes().take(256_000).toByteArray().toString(Charsets.UTF_8) }
    }.getOrNull()

    /** Extrai o .zip para o cache (uma vez por jogo; mantém só os 3 últimos). Devolve o caminho da ROM. */
    private fun extractZip(uri: Uri): String {
        val root = File(cacheDir, "roms").apply { mkdirs() }
        val dir = File(root, gameKey)
        val marker = File(dir, MAIN_MARKER)
        // Já extraído antes (e terminou): usa o arquivo principal gravado no marcador.
        marker.takeIf { it.exists() }?.readText()?.let { File(dir, it) }?.takeIf { it.exists() }?.let {
            dir.setLastModified(System.currentTimeMillis())
            return it.absolutePath
        }
        // Extrai numa pasta temporária e só troca no fim: extração pela metade nunca é usada.
        val tmp = File(root, "$gameKey.tmp").apply { deleteRecursively(); mkdirs() }
        val sizes = mutableListOf<Pair<String, Long>>()
        contentResolver.openInputStream(uri)?.use { input ->
            ZipInputStream(input.buffered()).use { zip ->
                generateSequence { zip.nextEntry }.filterNot { it.isDirectory }.forEach { entry ->
                    val name = entry.name.substringAfterLast('/')
                    val out = File(tmp, name)
                    out.outputStream().use { zip.copyTo(it) }
                    sizes += name to out.length()
                }
            }
        }
        val main = GameFiles.mainEntry(sizes) ?: error("O .zip está vazio.")
        File(tmp, MAIN_MARKER).writeText(main)
        dir.deleteRecursively()
        if (!tmp.renameTo(dir)) error("Não consegui preparar o jogo.")
        root.listFiles()?.filter { !it.name.endsWith(".tmp") }?.sortedByDescending { it.lastModified() }?.drop(3)?.forEach { it.deleteRecursively() }
        return File(dir, main).absolutePath
    }

    // ---- Controle ----------------------------------------------------------------------------

    @SuppressLint("RestrictedApi")
    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val view = retroView ?: return super.dispatchKeyEvent(event)
        val code = event.keyCode
        if (code == KeyEvent.KEYCODE_VOLUME_UP || code == KeyEvent.KEYCODE_VOLUME_DOWN || code == KeyEvent.KEYCODE_VOLUME_MUTE) {
            return super.dispatchKeyEvent(event)
        }
        val down = event.action == KeyEvent.ACTION_DOWN
        if (menuOpen) {
            if (down && event.repeatCount == 0) onMenuKey(code)
            return true
        }
        if (event.repeatCount == 0 && input.onKey(code, down)) {
            openMenu()
            return true
        }
        if (event.repeatCount == 0 && input.isFastForwardCombo(code, down)) {
            toggleFastForward()
            return true
        }
        if (code == KeyEvent.KEYCODE_BUTTON_R1 && !down && fastForwardJustToggled) {
            fastForwardJustToggled = false
            return true
        }
        if (event.repeatCount == 0 && input.isScreenshotCombo(code, down)) {
            screenshotJustTaken = true
            takeScreenshot()
            return true
        }
        if (code == KeyEvent.KEYCODE_BUTTON_L1 && !down && screenshotJustTaken) {
            screenshotJustTaken = false
            return true
        }
        if (code == KeyEvent.KEYCODE_BACK) return true
        view.sendKeyEvent(event.action, PlayerInput.forCore(code), 0)
        return true
    }

    override fun dispatchGenericMotionEvent(event: MotionEvent): Boolean {
        val view = retroView ?: return super.dispatchGenericMotionEvent(event)
        if (!event.isFromSource(InputDevice.SOURCE_JOYSTICK)) return super.dispatchGenericMotionEvent(event)
        if (menuOpen) {
            // Menu de pausa também anda pela setinha de eixo (hat) e pelo analógico.
            when (menuStick.update(event.getAxisValue(MotionEvent.AXIS_HAT_Y), event.getAxisValue(MotionEvent.AXIS_Y))) {
                -1 -> menuIndex = (menuIndex - 1).coerceAtLeast(0)
                1 -> menuIndex = (menuIndex + 1).coerceAtMost(menuItems.size - 1)
            }
            return true
        }
        val sx = event.getAxisValue(MotionEvent.AXIS_X)
        val sy = event.getAxisValue(MotionEvent.AXIS_Y)
        // Setinha de verdade (hat) tem prioridade; senão, o analógico vira setinha (se o modo pedir).
        val stickDpad = if (analogMode == AnalogMode.Native) 0f to 0f else StickToDpad.convert(sx, sy, deadzone, eightWay)
        val (dx, dy) = StickToDpad.merge(event.getAxisValue(MotionEvent.AXIS_HAT_X), event.getAxisValue(MotionEvent.AXIS_HAT_Y), stickDpad)
        if (dpadChanges.changed(dx, dy)) view.sendMotionEvent(GLRetroView.MOTION_SOURCE_DPAD, dx, dy, 0)
        if (analogMode == AnalogMode.Dpad) {
            view.sendMotionEvent(GLRetroView.MOTION_SOURCE_ANALOG_LEFT, 0f, 0f, 0)
        } else {
            view.sendMotionEvent(GLRetroView.MOTION_SOURCE_ANALOG_LEFT, sx, sy, 0)
        }
        view.sendMotionEvent(GLRetroView.MOTION_SOURCE_ANALOG_RIGHT, event.getAxisValue(MotionEvent.AXIS_Z), event.getAxisValue(MotionEvent.AXIS_RZ), 0)
        // Gatilhos analógicos viram botões L2/R2.
        val l2 = maxOf(event.getAxisValue(MotionEvent.AXIS_LTRIGGER), event.getAxisValue(MotionEvent.AXIS_BRAKE)) > TRIGGER
        val r2 = maxOf(event.getAxisValue(MotionEvent.AXIS_RTRIGGER), event.getAxisValue(MotionEvent.AXIS_GAS)) > TRIGGER
        if (l2 != l2Down) { l2Down = l2; view.sendKeyEvent(if (l2) KeyEvent.ACTION_DOWN else KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_L2, 0) }
        if (r2 != r2Down) { r2Down = r2; view.sendKeyEvent(if (r2) KeyEvent.ACTION_DOWN else KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_R2, 0) }
        return true
    }

    // ---- Menu --------------------------------------------------------------------------------

    /** Pergunta "continuar de onde parou?" aberta (usa o mesmo menu da pausa). */
    private var askingResume by mutableStateOf(false)

    private val menuItems get() = if (askingResume) listOf("Continuar de onde parou", "Começar do início") else listOf(
        "Continuar",
        if (fastForwardOn) "Desligar avanço rápido" else "Ligar avanço rápido (Select + R1)",
        "🕹 ${analogMode.label} (trocar)",
        "Salvar estado", "Carregar estado", "Reiniciar", "Sair do jogo",
    )

    private var fastForwardJustToggled = false
    private var screenshotJustTaken = false

    /** Primeiro quadro: o jogo carregou. Se há um "continuar" salvo, pergunta. */
    private fun onFirstFrame() {
        if (resumeEnabled && resumeFile.exists() && resumeFile.length() > 0) {
            askingResume = true
            openMenu()
        } else {
            resumeReady = true
        }
    }

    private fun answerResume(resume: Boolean) {
        askingResume = false
        resumeReady = true
        closeMenu()
        if (!resume) return
        val ok = runCatching { retroView?.unserializeState(resumeFile.readBytes()) == true }.getOrDefault(false)
        toast(if (ok) "Continuando de onde parou." else "Não consegui voltar de onde parou. Começando do início.")
    }

    private fun saveResume() {
        val view = retroView ?: return
        if (!resumeEnabled || !resumeReady || !emulationStarted) return
        runCatching { view.serializeState() }.getOrNull()?.takeIf { it.isNotEmpty() }?.let { bytes ->
            runCatching { resumeFile.writeBytes(bytes) }
        }
    }

    /** Foto da tela do jogo (só a imagem do jogo, sem menus) para a Galeria e a categoria Fotos. */
    private fun takeScreenshot() {
        val view = retroView ?: return
        if (view.width <= 0 || view.height <= 0) return
        val bitmap = android.graphics.Bitmap.createBitmap(view.width, view.height, android.graphics.Bitmap.Config.ARGB_8888)
        val title = fileName.substringBeforeLast('.')
        runCatching {
            android.view.PixelCopy.request(view, bitmap, { result ->
                if (result != android.view.PixelCopy.SUCCESS) {
                    bitmap.recycle()
                    toast("Não consegui tirar a foto.")
                    return@request
                }
                lifecycleScope.launch {
                    val ok = withContext(Dispatchers.IO) { com.lucas.lpps3.photos.PhotoStore.save(applicationContext, bitmap, title) }
                    bitmap.recycle()
                    Toast.makeText(this@PlayerActivity, if (ok) "📷 Foto salva em Fotos." else "Não consegui salvar a foto.", Toast.LENGTH_SHORT).show()
                }
            }, android.os.Handler(mainLooper))
        }.onFailure { bitmap.recycle(); toast("Não consegui tirar a foto.") }
    }

    private fun toggleFastForward() {
        val view = retroView ?: return
        view.frameSpeed = fastForward.toggle()
        fastForwardOn = fastForward.active
        fastForwardJustToggled = true
    }

    private fun openMenu() {
        val view = retroView
        // Solta no núcleo os botões que estavam apertados (ex.: Select+Start), para não ficarem presos.
        input.held().forEach { view?.sendKeyEvent(KeyEvent.ACTION_UP, PlayerInput.forCore(it), 0) }
        input.clear()
        // Solta também a setinha vinda do analógico/hat (senão ela volta "presa" ao fechar o menu).
        if (dpadChanges.changed(0f, 0f)) view?.sendMotionEvent(GLRetroView.MOTION_SOURCE_DPAD, 0f, 0f, 0)
        menuIndex = 0
        menuOpen = true
        view?.audioEnabled = false
        view?.onPause()
    }

    private fun closeMenu() {
        menuOpen = false
        retroView?.audioEnabled = true
        retroView?.onResume()
    }

    override fun onResume() {
        super.onResume()
        // O ciclo de vida do LibretroDroid retoma o jogo; com o menu aberto, ele tem que continuar pausado.
        if (menuOpen) retroView?.let { it.audioEnabled = false; it.onPause() }
    }

    private fun onMenuKey(code: Int) {
        if (askingResume && code in setOf(KeyEvent.KEYCODE_BUTTON_B, KeyEvent.KEYCODE_BACK, KeyEvent.KEYCODE_BUTTON_START)) {
            answerResume(false)
            return
        }
        when (code) {
            KeyEvent.KEYCODE_DPAD_UP -> menuIndex = (menuIndex - 1).coerceAtLeast(0)
            KeyEvent.KEYCODE_DPAD_DOWN -> menuIndex = (menuIndex + 1).coerceAtMost(menuItems.size - 1)
            KeyEvent.KEYCODE_BUTTON_A, KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_ENTER -> choose(menuIndex)
            KeyEvent.KEYCODE_BUTTON_B, KeyEvent.KEYCODE_BACK, KeyEvent.KEYCODE_BUTTON_START -> closeMenu()
        }
    }

    private fun choose(index: Int) {
        val view = retroView ?: return
        if (askingResume) {
            answerResume(index == 0)
            return
        }
        when (index) {
            0 -> closeMenu()
            1 -> {
                toggleFastForward()
                fastForwardJustToggled = false
                closeMenu()
            }
            2 -> {
                // Troca e grava só para este jogo; o menu continua aberto.
                analogMode = analogMode.next()
                lifecycleScope.launch { analogStore.setGame(gameUri, analogMode); logAnalog() }
                toast("${analogMode.label} neste jogo.")
            }
            3 -> {
                runCatching { stateFile.writeBytes(view.serializeState()) }
                    .onSuccess { toast("Estado salvo.") }.onFailure { toast("Este núcleo não salvou o estado.") }
                closeMenu()
            }
            4 -> {
                if (!stateFile.exists()) toast("Nenhum estado salvo ainda.")
                else if (runCatching { view.unserializeState(stateFile.readBytes()) }.getOrDefault(false)) toast("Estado carregado.")
                else toast("Não consegui carregar o estado.")
                closeMenu()
            }
            5 -> { view.reset(); closeMenu() }
            6 -> { saveSram(); saveResume(); finish() }
        }
    }

    private fun logAnalog() {
        val how = when (analogMode) {
            AnalogMode.Dpad -> "analógico esquerdo enviado ao núcleo como setinha (zona morta ${(deadzone * 100).toInt()}%, ${if (eightWay) "8" else "4"} direções)"
            AnalogMode.Native -> "analógico esquerdo enviado como analógico"
            AnalogMode.Both -> "analógico esquerdo enviado como analógico e como setinha"
        }
        val entry = AnalogLogEntry(System.currentTimeMillis(), fileName.substringBeforeLast('.'), system, "Motor embutido ($coreId)", analogMode, how)
        lifecycleScope.launch(Dispatchers.IO) { runCatching { analogLog.add(entry) } }
    }

    @androidx.compose.runtime.Composable
    private fun MenuOverlay() {
        if (fastForwardOn && !menuOpen) {
            Box(Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.TopEnd) {
                Text(
                    "▶▶ ${fastForward.frameSpeed}x",
                    color = Color.White,
                    fontSize = 16.sp,
                    modifier = Modifier.background(Color.Black.copy(alpha = 0.5f), RoundedCornerShape(8.dp)).padding(horizontal = 10.dp, vertical = 4.dp),
                )
            }
        }
        if (!menuOpen) return
        Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.6f)), contentAlignment = Alignment.Center) {
            Column(
                Modifier.width(380.dp).padding(vertical = 12.dp).lpps3Panel().padding(horizontal = 18.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Text(if (askingResume) "Você parou no meio deste jogo" else "Jogo pausado", color = Color.White.copy(alpha = 0.6f), fontSize = 14.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 21.dp, bottom = 6.dp))
                // Rola junto com o controle: o item escolhido nunca fica fora da tela.
                com.lucas.lpps3.core.ui.components.FocusedMenuList(
                    menuItems, menuIndex, { i -> menuIndex = i; choose(i) }, Modifier.weight(1f, fill = false), fontSize = 18,
                )
            }
        }
    }

    // ---- Ciclo de vida -----------------------------------------------------------------------

    override fun onPause() {
        saveSram()
        // Saiu pelo Home, trocou de app ou apagou a tela: guarda o "continuar de onde parou".
        saveResume()
        super.onPause()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideBars()
    }

    private fun saveSram() {
        val view = retroView ?: return
        // Antes do primeiro frame o núcleo ainda não carregou o jogo (nem o salvamento): gravar agora apagaria o save.
        if (!emulationStarted) return
        runCatching { view.serializeSRAM() }.getOrNull()?.takeIf { it.isNotEmpty() }?.let { saveFile.writeBytes(it) }
    }

    private fun hideBars() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }

    private fun errorText(code: Int) = when (code) {
        GLRetroView.ERROR_LOAD_LIBRARY -> "Não consegui carregar o núcleo. Baixe de novo no Gerenciador de Emuladores."
        GLRetroView.ERROR_LOAD_GAME -> "O núcleo não abriu este jogo. Confira o formato ou a BIOS."
        GLRetroView.ERROR_GL_NOT_COMPATIBLE -> "O vídeo deste celular não é compatível com este núcleo."
        else -> "O jogo parou com um erro ($code)."
    }

    private fun fail(message: String) {
        toast(message)
        finish()
    }

    private fun toast(text: String) = Toast.makeText(this, text, Toast.LENGTH_LONG).show()

    companion object {
        private const val EXTRA_URI = "uri"
        private const val EXTRA_FILE = "file"
        private const val EXTRA_CORE = "core"
        private const val EXTRA_SYSTEM = "system"
        private const val TRIGGER = 0.5f
        private const val MAIN_MARKER = ".lpps3-main"
        private const val SAVER_BRIGHTNESS = 0.3f

        fun shaderFor(filter: com.lucas.lpps3.extras.ScreenFilter): ShaderConfig = when (filter) {
            com.lucas.lpps3.extras.ScreenFilter.None -> ShaderConfig.Default
            com.lucas.lpps3.extras.ScreenFilter.Crt -> ShaderConfig.CRT
            com.lucas.lpps3.extras.ScreenFilter.Lcd -> ShaderConfig.LCD
            com.lucas.lpps3.extras.ScreenFilter.Sharp -> ShaderConfig.Sharp
            com.lucas.lpps3.extras.ScreenFilter.Smooth -> ShaderConfig.CUT()
        }

        fun intent(context: Context, gameUri: String, fileName: String, system: String, coreId: String): Intent =
            Intent(context, PlayerActivity::class.java)
                .putExtra(EXTRA_URI, gameUri)
                .putExtra(EXTRA_FILE, fileName)
                .putExtra(EXTRA_SYSTEM, system)
                .putExtra(EXTRA_CORE, coreId)

        private fun sha1(s: String) = MessageDigest.getInstance("SHA-1").digest(s.toByteArray()).joinToString("") { "%02x".format(it) }
    }
}

