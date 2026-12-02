package com.lucas.lpps3.ui.status

fun formatClock(hour: Int, minute: Int): String = "%02d:%02d".format(hour, minute)

/** Data e hora curtas da caixa de status: "2/12 9:40". */
fun formatDateTime(day: Int, month: Int, hour: Int, minute: Int): String = "$day/$month $hour:%02d".format(minute)

/** Porcentagem da bateria a partir dos extras do ACTION_BATTERY_CHANGED; null se inválido. */
fun batteryPercent(level: Int, scale: Int): Int? {
    if (level < 0 || scale <= 0) return null
    return (level * 100f / scale).toInt().coerceIn(0, 100)
}
