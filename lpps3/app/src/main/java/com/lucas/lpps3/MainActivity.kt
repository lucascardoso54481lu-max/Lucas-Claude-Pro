package com.lucas.lpps3

import android.media.AudioManager
import android.annotation.SuppressLint
import android.os.Bundle
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Modifier
import androidx.core.view.WindowCompat
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.lucas.lpps3.core.input.AxisSnapshot
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.InputRouter
import com.lucas.lpps3.core.input.RawInputLog
import com.lucas.lpps3.core.input.RawKey
import com.lucas.lpps3.core.input.model.LauncherAction
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import com.lucas.lpps3.core.ui.background.WaveBackground
import com.lucas.lpps3.core.ui.background.WaveColors
import com.lucas.lpps3.core.ui.sound.SoundPlayer
import com.lucas.lpps3.feature.settings.SettingsStore
import com.lucas.lpps3.core.ui.background.rememberTimeOfDayColor
import com.lucas.lpps3.core.ui.theme.Lpps3Colors
import com.lucas.lpps3.core.ui.theme.Lpps3Theme
import com.lucas.lpps3.launch.GameLauncher
import com.lucas.lpps3.launch.LaunchOutcome
import com.lucas.lpps3.system.ExitConsole
import com.lucas.lpps3.system.applyHighestRefreshRate
import com.lucas.lpps3.ui.ControllerToast
import com.lucas.lpps3.ui.Lpps3Navigation
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject
import kotlin.math.max

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject lateinit var router: InputRouter
    @Inject lateinit var bus: InputBus
    @Inject lateinit var gamepadManager: GamepadManager
    @Inject lateinit var rawInputLog: RawInputLog
    @Inject lateinit var gameLauncher: GameLauncher
    @Inject lateinit var settingsStore: SettingsStore
    @Inject lateinit var soundPlayer: SoundPlayer
    private val music by lazy { com.lucas.lpps3.sound.BackgroundMusic(applicationContext) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enterImmersiveMode()
        applyHighestRefreshRate()
        // As teclas de volume ajustam o volume de mídia (o mesmo dos sons da launcher).
        volumeControlStream = AudioManager.STREAM_MUSIC
        // Como tela inicial, o "voltar" nunca fecha a launcher: vira a ação Voltar.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = bus.emit(LauncherAction.Back)
        })
        setContent {
            // Repetição de direção ao segurar: um "tick" por frame.
            LaunchedEffect(Unit) {
                while (true) {
                    withFrameMillis { }
                    router.onTick()?.let(bus::emit)
                }
            }
            val settings by settingsStore.settings.collectAsState(initial = null)
            LaunchedEffect(settings?.sounds) { settings?.let { soundPlayer.enabled = it.sounds } }
            // Economia de bateria: ondas paradas, sem música e tela um pouco mais escura.
            val saver = com.lucas.lpps3.extras.rememberBatterySaver(settings?.batteryMode)
            LaunchedEffect(settings?.music, saver) { settings?.let { music.enabled = it.music && !saver } }
            LaunchedEffect(saver) { applySaverBrightness(saver) }
            val timeColor = rememberTimeOfDayColor()
            val background = settings?.color?.let { WaveColors.fixed(it.name) } ?: timeColor
            Lpps3Theme {
                Box(Modifier.fillMaxSize().background(Lpps3Colors.Background)) {
                    // Pré-visualização ao vivo da barra de velocidade (senão, a velocidade salva).
                    val xmbVm: com.lucas.lpps3.ui.xmb.XmbViewModel = androidx.hilt.navigation.compose.hiltViewModel()
                    val preview by xmbVm.wavePreview.collectAsState()
                    WaveBackground(
                        background,
                        speed = preview ?: settings?.waveSpeed ?: com.lucas.lpps3.core.ui.background.WaveClock.DEFAULT_SPEED,
                        paused = preview == null && (settings?.wavesPaused == true || saver),
                    )
                    Lpps3Navigation(
                        onExitConsole = { ExitConsole.exit(this@MainActivity) },
                        onBootFinished = { music.bootFinished = true },
                        boot = settings?.let {
                            com.lucas.lpps3.ui.BootConfig(
                                mode = when (it.bootStyle) {
                                    com.lucas.lpps3.feature.settings.BootStyle.Full -> com.lucas.lpps3.feature.boot.BootMode.Full
                                    com.lucas.lpps3.feature.settings.BootStyle.Short -> com.lucas.lpps3.feature.boot.BootMode.Short
                                    com.lucas.lpps3.feature.settings.BootStyle.Off -> com.lucas.lpps3.feature.boot.BootMode.Off
                                },
                                volume = it.bootVolume / 100f,
                                pressAnyButton = it.pressAnyButton,
                            )
                        },
                        onLaunchGame = { item -> launchGame(item.id) },
                        analogGuide = analogGuide,
                        onGuideChoice = ::onGuideChoice,
                    )
                    ControllerToast(gamepadManager)
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        music.onVisible()
        // Voltou do emulador: grava tempo jogado e Recentes.
        lifecycleScope.launch { gameLauncher.onReturned() }
    }

    /** Passo a passo do analógico aberto (emulador de fora), ou null. */
    private var analogGuide by androidx.compose.runtime.mutableStateOf<LaunchOutcome.AnalogGuide?>(null)

    @Inject lateinit var analogStore: com.lucas.lpps3.core.input.analog.AnalogSettingsStore

    private fun onGuideChoice(choice: com.lucas.lpps3.launch.GuideChoice) {
        val guide = analogGuide ?: return
        analogGuide = null
        when (choice) {
            com.lucas.lpps3.launch.GuideChoice.Configured -> lifecycleScope.launch {
                analogStore.setGuideDone(guide.packageName)
                launchGame(guide.gameUri, skipAnalogGuide = true)
            }
            com.lucas.lpps3.launch.GuideChoice.OpenOnce -> launchGame(guide.gameUri, skipAnalogGuide = true)
            com.lucas.lpps3.launch.GuideChoice.Cancel -> Unit
        }
    }

    private fun launchGame(gameUri: String, skipAnalogGuide: Boolean = false) {
        lifecycleScope.launch {
            when (val outcome = gameLauncher.launch(this@MainActivity, gameUri, skipAnalogGuide)) {
                is LaunchOutcome.AnalogGuide -> analogGuide = outcome
                is LaunchOutcome.Started -> outcome.note?.let { toast(it) }
                is LaunchOutcome.Message -> toast(outcome.text)
                is LaunchOutcome.OfferInstall -> {
                    toast("${outcome.emulator.name} não está instalado. Abrindo a página para instalar.")
                    gameLauncher.openInstallPage(this@MainActivity, outcome.emulator)
                }
                LaunchOutcome.Ignored -> Unit
            }
        }
    }

    private fun applySaverBrightness(on: Boolean) {
        window.attributes = window.attributes.apply {
            screenBrightness = if (on) SAVER_BRIGHTNESS else android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
        }
    }

    private companion object {
        const val SAVER_BRIGHTNESS = 0.3f
    }

    private fun toast(text: String) = android.widget.Toast.makeText(this, text, android.widget.Toast.LENGTH_LONG).show()

    override fun onStart() {
        super.onStart()
        gamepadManager.start()
    }

    override fun onPause() {
        // Abriu um jogo, outro app ou apagou a tela: a música sai.
        music.onHidden()
        super.onPause()
    }

    override fun onDestroy() {
        music.release()
        super.onDestroy()
    }

    override fun onStop() {
        router.releaseAll()
        gamepadManager.stop()
        super.onStop()
    }

    // Falso positivo conhecido do lint ao sobrescrever dispatchKeyEvent da ComponentActivity.
    @SuppressLint("RestrictedApi")
    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (!event.isFromGamepad()) return super.dispatchKeyEvent(event)
        val isDown = event.action == KeyEvent.ACTION_DOWN
        val result = router.onKey(event.deviceId, event.keyCode, isDown, event.repeatCount, event.eventTime)
        rawInputLog.recordKey(
            RawKey(
                deviceName = event.device?.name ?: "?",
                keyCode = event.keyCode,
                keyName = KeyEvent.keyCodeToString(event.keyCode),
                isDown = isDown,
                mapped = result.action,
            ),
        )
        result.action?.let(bus::emit)
        return if (result.consumed) true else super.dispatchKeyEvent(event)
    }

    override fun dispatchGenericMotionEvent(event: MotionEvent): Boolean {
        if (!event.isFromSource(InputDevice.SOURCE_JOYSTICK) || event.action != MotionEvent.ACTION_MOVE) {
            return super.dispatchGenericMotionEvent(event)
        }
        val snapshot = AxisSnapshot(
            x = event.getAxisValue(MotionEvent.AXIS_X),
            y = event.getAxisValue(MotionEvent.AXIS_Y),
            hatX = event.getAxisValue(MotionEvent.AXIS_HAT_X),
            hatY = event.getAxisValue(MotionEvent.AXIS_HAT_Y),
            leftTrigger = max(event.getAxisValue(MotionEvent.AXIS_LTRIGGER), event.getAxisValue(MotionEvent.AXIS_BRAKE)),
            rightTrigger = max(event.getAxisValue(MotionEvent.AXIS_RTRIGGER), event.getAxisValue(MotionEvent.AXIS_GAS)),
        )
        rawInputLog.recordAxes(snapshot)
        router.onMotion(event.deviceId, snapshot, event.eventTime).action?.let(bus::emit)
        return true
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // A MIUI às vezes mostra as barras de novo ao voltar de outro app.
        if (hasFocus) enterImmersiveMode() else router.releaseAll()
    }

    private fun KeyEvent.isFromGamepad(): Boolean =
        isFromSource(InputDevice.SOURCE_GAMEPAD) ||
            isFromSource(InputDevice.SOURCE_JOYSTICK) ||
            (isFromSource(InputDevice.SOURCE_DPAD) && device?.isVirtual == false) ||
            // Alguns controles mandam o Voltar por um "teclado" separado.
            (keyCode == KeyEvent.KEYCODE_BACK && device?.let { !it.isVirtual && it.isExternal } == true)

    private fun enterImmersiveMode() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }
}
