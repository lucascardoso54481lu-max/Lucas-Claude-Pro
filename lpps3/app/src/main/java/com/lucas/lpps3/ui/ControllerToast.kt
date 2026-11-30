package com.lucas.lpps3.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.R
import com.lucas.lpps3.core.input.GamepadEvent
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.ui.theme.Lpps3Colors
import kotlinx.coroutines.delay

private const val TOAST_MS = 2_500L

/** Aviso no topo quando um controle conecta ou desconecta. */
@Composable
fun ControllerToast(manager: GamepadManager) {
    var event by remember { mutableStateOf<GamepadEvent?>(null) }
    var visible by remember { mutableStateOf(false) }

    LaunchedEffect(manager) {
        manager.events.collect { event = it; visible = true }
    }
    LaunchedEffect(event) {
        if (event != null) {
            delay(TOAST_MS)
            visible = false
        }
    }

    val progress by animateFloatAsState(if (visible) 1f else 0f, tween(250), label = "toast")
    val current = event ?: return
    val text = when (current) {
        is GamepadEvent.Connected -> stringResource(R.string.controller_connected, current.info.name)
        is GamepadEvent.Disconnected -> stringResource(R.string.controller_disconnected, current.info.name)
    }

    Box(Modifier.fillMaxWidth().padding(top = 16.dp), contentAlignment = Alignment.TopCenter) {
        Text(
            text = text,
            color = Lpps3Colors.TextPrimary,
            fontSize = 15.sp,
            modifier = Modifier
                .graphicsLayer {
                    alpha = progress
                    translationY = (1f - progress) * -40.dp.toPx()
                }
                .background(Lpps3Colors.Surface, RoundedCornerShape(20.dp))
                .padding(horizontal = 20.dp, vertical = 10.dp),
        )
    }
}
