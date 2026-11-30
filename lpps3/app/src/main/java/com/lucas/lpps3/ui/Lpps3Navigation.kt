package com.lucas.lpps3.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.hilt.navigation.compose.hiltViewModel
import com.lucas.lpps3.ui.boot.BootScreen
import com.lucas.lpps3.ui.controllertest.ControllerTestScreen
import com.lucas.lpps3.ui.remap.RemapScreen
import com.lucas.lpps3.ui.xmb.SampleData
import com.lucas.lpps3.ui.xmb.XmbEffect
import com.lucas.lpps3.ui.xmb.XmbScreen

private enum class Screen { Boot, Xmb, ControllerTest, Remap }

/** Boot → tela em cruz; Configurações abre o teste e o remapeamento do controle. */
@Composable
fun Lpps3Navigation(onExitConsole: () -> Unit, viewModel: NavViewModel = hiltViewModel()) {
    var screen by rememberSaveable { mutableStateOf(Screen.Boot) }
    var remapDescriptor by rememberSaveable { mutableStateOf<String?>(null) }

    fun openRemap(descriptor: String?) {
        val d = descriptor ?: viewModel.gamepads.value.firstOrNull()?.descriptor ?: return
        remapDescriptor = d
        screen = Screen.Remap
    }

    when (screen) {
        Screen.Boot -> BootScreen(actions = viewModel.actions, onDone = { screen = Screen.Xmb })
        Screen.Xmb -> XmbScreen(onEffect = { effect ->
            if (effect is XmbEffect.Activate) {
                when (effect.item.id) {
                    SampleData.SETTINGS_CONTROLLER_TEST -> screen = Screen.ControllerTest
                    SampleData.SETTINGS_REMAP -> openRemap(null)
                    SampleData.EXIT_CONSOLE -> onExitConsole()
                }
            }
        })
        Screen.ControllerTest -> ControllerTestScreen(
            onOpenRemap = { openRemap(it) },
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
