package com.lucas.lpps3.ui.status

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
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

/** Relógio, bateria e controle conectado, no canto superior direito. */
@Composable
fun StatusBar(modifier: Modifier = Modifier, viewModel: StatusViewModel = hiltViewModel()) {
    val gamepads by viewModel.gamepads.collectAsStateWithLifecycle()
    val clock = rememberClock()
    val battery = rememberBatteryPercent()
    val weather by viewModel.weatherNow.collectAsStateWithLifecycle()

    Box(modifier.fillMaxWidth().padding(top = 18.dp, end = 32.dp), contentAlignment = Alignment.TopEnd) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(18.dp)) {
            if (gamepads.isNotEmpty()) {
                Icon(XmbIcons.Games, contentDescription = "Controle conectado", tint = Color.White, modifier = Modifier.size(22.dp))
            }
            weather?.let { w ->
                Text(
                    "${com.lucas.lpps3.feature.assistant.weather.WeatherCodes.glyph(w.weather.code, w.weather.isDay)} ${w.weather.temperatureC}°",
                    color = Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Light,
                )
            }
            battery?.let { Text("$it%", color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Light) }
            Text(clock, color = Color.White, fontSize = 17.sp, fontWeight = FontWeight.Normal)
        }
    }
}

/** Dicas de botão no rodapé, com os símbolos do controle conectado. */
@Composable
fun ButtonHints(confirmLabel: String, backLabel: String, modifier: Modifier = Modifier, viewModel: StatusViewModel = hiltViewModel()) {
    val gamepads by viewModel.gamepads.collectAsStateWithLifecycle()
    val family = gamepads.firstOrNull()?.family ?: return
    Box(modifier.fillMaxWidth().padding(end = 32.dp, bottom = 20.dp), contentAlignment = Alignment.BottomEnd) {
        Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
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
    return formatClock(now.get(Calendar.HOUR_OF_DAY), now.get(Calendar.MINUTE))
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

