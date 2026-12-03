package com.lucas.lpps3.extras

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext

/** Nível da bateria e se está na tomada (pelo aviso fixo do Android, sem permissão). */
object BatteryWatch {
    data class Reading(val percent: Int?, val charging: Boolean)

    fun read(intent: Intent?): Reading {
        if (intent == null) return Reading(null, false)
        val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
        val status = intent.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
        val percent = if (level >= 0 && scale > 0) level * 100 / scale else null
        val charging = status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL
        return Reading(percent, charging)
    }

    fun now(context: Context): Reading = read(context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED)))

    fun mode(name: String?): BatteryMode = BatteryMode.entries.firstOrNull { it.name == name } ?: BatteryMode.Off

    fun active(context: Context, modeName: String?): Boolean {
        val r = now(context)
        return BatterySaver.active(mode(modeName), r.percent, r.charging)
    }
}

/** Economia de bateria ligada agora? Acompanha a bateria enquanto a tela está aberta. */
@Composable
fun rememberBatterySaver(modeName: String?): Boolean {
    val context = LocalContext.current
    var reading by remember { mutableStateOf(BatteryWatch.Reading(null, false)) }
    val mode = BatteryWatch.mode(modeName)
    DisposableEffect(mode) {
        if (mode != BatteryMode.Auto) return@DisposableEffect onDispose { }
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(c: Context, intent: Intent) { reading = BatteryWatch.read(intent) }
        }
        context.registerReceiver(receiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))?.let { reading = BatteryWatch.read(it) }
        onDispose { runCatching { context.unregisterReceiver(receiver) } }
    }
    return BatterySaver.active(mode, reading.percent, reading.charging)
}
