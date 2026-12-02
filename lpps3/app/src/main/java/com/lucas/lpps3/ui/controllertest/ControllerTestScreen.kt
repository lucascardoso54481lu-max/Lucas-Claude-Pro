package com.lucas.lpps3.ui.controllertest

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lucas.lpps3.R
import com.lucas.lpps3.core.input.AxisSnapshot
import com.lucas.lpps3.core.ui.theme.Lpps3Colors
import kotlin.math.abs

/** Mostra em tempo real o que o controle manda. Serve para ajustar o mapa do BSP-D3. */
@Composable
fun ControllerTestScreen(
    onOpenRemap: (descriptor: String) -> Unit,
    onBack: () -> Unit,
    viewModel: ControllerTestViewModel = hiltViewModel(),
) {
    LaunchedEffect(viewModel) { viewModel.collectInput() }
    LaunchedEffect(viewModel) { viewModel.remapRequests.collect(onOpenRemap) }
    LaunchedEffect(viewModel) { viewModel.backRequests.collect { onBack() } }
    val gamepads by viewModel.gamepads.collectAsStateWithLifecycle()
    val lastKey by viewModel.lastKey.collectAsStateWithLifecycle()
    val axes by viewModel.axes.collectAsStateWithLifecycle()
    val count by viewModel.actionCount.collectAsStateWithLifecycle()
    val lastAction by viewModel.lastAction.collectAsStateWithLifecycle()

    Row(
        Modifier.fillMaxSize().padding(horizontal = 32.dp, vertical = 24.dp),
        horizontalArrangement = Arrangement.spacedBy(32.dp),
    ) {
        Column(Modifier.weight(1f).fillMaxHeight(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Title(stringResource(R.string.test_title))
            Label(stringResource(R.string.test_help))
            Label(stringResource(R.string.test_start_to_remap))
            Label(stringResource(R.string.test_back_to_exit))
            Spacer(Modifier.height(8.dp))
            if (gamepads.isEmpty()) {
                Label(stringResource(R.string.test_no_controller))
            } else {
                gamepads.forEach { pad ->
                    Value(pad.name)
                    Mono("%s · vendor %04X · product %04X".format(pad.family.name, pad.vendorId, pad.productId))
                    Mono("descriptor ${pad.descriptor.take(12)}…")
                }
            }
            Spacer(Modifier.height(12.dp))
            Label(stringResource(R.string.test_actions_received, count))
            Value(lastAction?.name ?: "—")
        }

        Column(Modifier.weight(1f).fillMaxHeight(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Label(stringResource(R.string.test_last_button))
            val key = lastKey
            if (key == null) {
                Value("—")
            } else {
                Value("${key.keyName} (${key.keyCode})")
                Mono(if (key.isDown) "apertado" else "solto")
                Mono("${stringResource(R.string.test_mapped_to)}: ${key.mapped?.name ?: "—"}")
            }
            Spacer(Modifier.height(12.dp))
            Label(stringResource(R.string.test_axes))
            LiveSticks(axes)
            AxesView(axes)
        }
    }
}

/** Analógico esquerdo, setinha de verdade e a setinha que o jogo recebe no modo "Analógico = Setinha". */
@Composable
private fun LiveSticks(axes: AxisSnapshot?) {
    val a = axes ?: AxisSnapshot(0f, 0f, 0f, 0f, 0f, 0f)
    val fromStick = com.lucas.lpps3.core.input.analog.StickToDpad.convert(a.x, a.y, com.lucas.lpps3.core.input.InputSettingsStore.DEFAULT_DEADZONE, eightWay = true)
    Row(horizontalArrangement = Arrangement.spacedBy(20.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
        Column(horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally) {
            androidx.compose.foundation.Canvas(Modifier.size(96.dp)) {
                val r = size.minDimension / 2
                drawCircle(Color.White.copy(alpha = 0.12f), r)
                drawCircle(Color.White.copy(alpha = 0.35f), r * 0.25f, style = androidx.compose.ui.graphics.drawscope.Stroke(1.5f))
                drawCircle(Lpps3Colors.Accent, r * 0.16f, center + androidx.compose.ui.geometry.Offset(a.x * r * 0.84f, a.y * r * 0.84f))
            }
            Mono("analógico")
        }
        DpadView(a.hatX, a.hatY, "setinha")
        DpadView(fromStick.first, fromStick.second, "jogo (setinha)")
    }
}

@Composable
private fun DpadView(x: Float, y: Float, label: String) {
    Column(horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally) {
        androidx.compose.foundation.Canvas(Modifier.size(96.dp)) {
            val s = size.minDimension / 3
            fun cell(cx: Int, cy: Int, on: Boolean) = drawRoundRect(
                if (on) Lpps3Colors.Accent else Color.White.copy(alpha = 0.14f),
                topLeft = androidx.compose.ui.geometry.Offset(cx * s + 2, cy * s + 2),
                size = androidx.compose.ui.geometry.Size(s - 4, s - 4),
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(6f),
            )
            cell(1, 0, y < -0.5f); cell(1, 2, y > 0.5f); cell(0, 1, x < -0.5f); cell(2, 1, x > 0.5f); cell(1, 1, false)
        }
        Mono(label)
    }
}

@Composable
private fun AxesView(axes: AxisSnapshot?) {
    val a = axes ?: AxisSnapshot(0f, 0f, 0f, 0f, 0f, 0f)
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        AxisBar("X", a.x)
        AxisBar("Y", a.y)
        AxisBar("HAT X", a.hatX)
        AxisBar("HAT Y", a.hatY)
        AxisBar("L2", a.leftTrigger)
        AxisBar("R2", a.rightTrigger)
    }
}

@Composable
private fun AxisBar(name: String, value: Float) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Mono(name.padEnd(6))
        Box(
            Modifier.width(200.dp).height(14.dp)
                .background(Lpps3Colors.Surface, RoundedCornerShape(7.dp)),
        ) {
            Box(
                Modifier.fillMaxWidth(abs(value).coerceIn(0f, 1f)).height(14.dp)
                    .background(if (value < 0) Color(0xFFFFB74D) else Lpps3Colors.Accent, RoundedCornerShape(7.dp)),
            )
        }
        Mono("%+.2f".format(value))
    }
}

@Composable private fun Title(text: String) =
    Text(text, color = Lpps3Colors.TextPrimary, fontSize = 24.sp, fontWeight = FontWeight.Bold)

@Composable private fun Label(text: String) =
    Text(text, color = Lpps3Colors.TextSecondary, fontSize = 14.sp)

@Composable private fun Value(text: String) =
    Text(text, color = Lpps3Colors.TextPrimary, fontSize = 18.sp)

@Composable private fun Mono(text: String) =
    Text(text, color = Lpps3Colors.TextSecondary, fontSize = 13.sp, fontFamily = FontFamily.Monospace)
