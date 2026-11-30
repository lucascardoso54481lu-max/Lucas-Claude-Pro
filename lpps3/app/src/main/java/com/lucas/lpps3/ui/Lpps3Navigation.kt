package com.lucas.lpps3.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import com.lucas.lpps3.ui.controllertest.ControllerTestScreen
import com.lucas.lpps3.ui.remap.RemapScreen

/**
 * Navegação provisória: até a etapa 3, a tela inicial é o teste do controle.
 * Start abre o remapeamento do controle conectado.
 */
@Composable
fun Lpps3Navigation() {
    var remapDescriptor by rememberSaveable { mutableStateOf<String?>(null) }
    val descriptor = remapDescriptor
    if (descriptor == null) {
        ControllerTestScreen(onOpenRemap = { remapDescriptor = it })
    } else {
        RemapScreen(descriptor = descriptor, onFinished = { remapDescriptor = null })
    }
}
