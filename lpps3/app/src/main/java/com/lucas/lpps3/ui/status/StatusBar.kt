package com.lucas.lpps3.ui.status

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lucas.lpps3.ui.xmb.XmbIcons
import kotlinx.coroutines.delay
import java.util.Calendar

/**
 * Caixa de status no canto superior direito (visual próprio): vidro claro com borda fina,
 * encostada na borda direita da tela. Clima, controle, bateria, data/hora e relógio.
 */
@Composable
fun StatusBar(modifier: Modifier = Modifier, viewModel: StatusViewModel = hiltViewModel()) {
    val gamepads by viewModel.gamepads.collectAsStateWithLifecycle()
    val clock = rememberClock()
    val battery = rememberBatteryPercent()
    val weather by viewModel.weatherNow.collectAsStateWithLifecycle()
    // Cantos arredondados só à esquerda; a caixa passa um pouco da borda direita (a borda dali some).
    val shape = RoundedCornerShape(topStart = 6.dp, bottomStart = 6.dp)

    Box(modifier.fillMaxWidth().padding(top = 18.dp), contentAlignment = Alignment.TopEnd) {
        Row(
            Modifier
                .offset(x = 2.dp)
                .clip(shape)
                .background(Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.12f), Color.White.copy(alpha = 0.07f))))
                .border(1.dp, Color.White.copy(alpha = 0.40f), shape)
                .padding(start = 16.dp, end = 22.dp, top = 6.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            weather?.let { w ->
                Text(
                    "${com.lucas.lpps3.feature.assistant.weather.WeatherCodes.glyph(w.weather.code, w.weather.isDay)} ${w.weather.temperatureC}°",
                    color = Color.White,
                    fontSize = 15.sp,
                )
            }
            if (gamepads.isNotEmpty()) {
                Icon(XmbIcons.Games, contentDescription = "Controle conectado", tint = Color.White, modifier = Modifier.size(20.dp))
            }
            battery?.let {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    BatteryIcon(it)
                    Text("$it%", color = Color.White, fontSize = 15.sp)
                }
            }
            Text(clock, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Medium)
            ClockIcon()
        }
    }
}

@Composable
private fun BatteryIcon(percent: Int) {
    Canvas(Modifier.size(width = 22.dp, height = 12.dp)) {
        val body = Size(size.width - 3.dp.toPx(), size.height)
        val r = CornerRadius(2.dp.toPx())
        drawRoundRect(Color.White.copy(alpha = 0.9f), size = body, cornerRadius = r, style = Stroke(1.2.dp.toPx()))
        drawRect(Color.White.copy(alpha = 0.9f), topLeft = Offset(body.width + 0.5.dp.toPx(), size.height * 0.3f), size = Size(2.dp.toPx(), size.height * 0.4f))
        val pad = 2.dp.toPx()
        val fill = (body.width - pad * 2) * (percent / 100f)
        drawRoundRect(
            if (percent <= 15) Color(0xFFFF8A80) else Color.White,
            topLeft = Offset(pad, pad),
            size = Size(fill.coerceAtLeast(0f), body.height - pad * 2),
            cornerRadius = CornerRadius(1.dp.toPx()),
        )
    }
}

@Composable
private fun ClockIcon() {
    Canvas(Modifier.size(16.dp)) {
        val r = size.minDimension / 2
        drawCircle(Color.White.copy(alpha = 0.9f), r - 0.75.dp.toPx(), style = Stroke(1.4.dp.toPx()))
        drawLine(Color.White, center, center + Offset(0f, -r * 0.55f), strokeWidth = 1.4.dp.toPx(), cap = StrokeCap.Round)
        drawLine(Color.White, center, center + Offset(r * 0.45f, 0f), strokeWidth = 1.4.dp.toPx(), cap = StrokeCap.Round)
    }
}

/** Dicas de botão no rodapé, com os símbolos do controle conectado. */
@Composable
fun ButtonHints(
    confirmLabel: String,
    backLabel: String,
    modifier: Modifier = Modifier,
    viewModel: StatusViewModel = hiltViewModel(),
    /** Mostra "□/X Favoritar" (quando o foco está num jogo). */
    favoriteLabel: String? = null,
) {
    val gamepads by viewModel.gamepads.collectAsStateWithLifecycle()
    val family = gamepads.firstOrNull()?.family ?: return
    Box(modifier.fillMaxWidth().padding(end = 32.dp, bottom = 20.dp), contentAlignment = Alignment.BottomEnd) {
        Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
            favoriteLabel?.let { Hint(ButtonGlyphs.favorite(family), it) }
            Hint(ButtonGlyphs.confirm(family), confirmLabel)
            Hint(ButtonGlyphs.back(family), backLabel)
        }
    }
}

@Composable
private fun Hint(glyph: String, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        com.lucas.lpps3.core.ui.components.GlyphBadge(glyph)
        Text(label, color = Color.White.copy(alpha = 0.85f), fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun rememberClock(): String {
    var text by remember { mutableStateOf(nowText()) }
    LaunchedEffect(Unit) {
        while (true) {
            val now = Calendar.getInstance()
            // Espera até a virada do próximo minuto.
            delay(((60 - now.get(Calendar.SECOND)) * 1000L).coerceAtLeast(1000L))
            text = nowText()
        }
    }
    return text
}

private fun nowText(): String {
    val now = Calendar.getInstance()
    return formatDateTime(now.get(Calendar.DAY_OF_MONTH), now.get(Calendar.MONTH) + 1, now.get(Calendar.HOUR_OF_DAY), now.get(Calendar.MINUTE))
}

@Composable
private fun rememberBatteryPercent(): Int? {
    val context = LocalContext.current
    var percent by remember { mutableStateOf<Int?>(null) }
    DisposableEffect(context) {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(c: Context, intent: Intent) {
                percent = batteryPercent(
                    intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1),
                    intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1),
                )
            }
        }
        // Broadcast "sticky": já devolve o valor atual ao registrar.
        context.registerReceiver(receiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))?.let { receiver.onReceive(context, it) }
        onDispose { context.unregisterReceiver(receiver) }
    }
    return percent
}

