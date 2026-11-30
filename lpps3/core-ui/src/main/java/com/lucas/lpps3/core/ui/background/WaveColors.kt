package com.lucas.lpps3.core.ui.background

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp

/** Cor do fundo conforme a hora do dia. Paleta própria do LPPS3. */
object WaveColors {
    private class Band(val startHour: Int, val color: Color)

    private val bands = listOf(
        Band(0, Color(0xFF0B1A3A)),  // madrugada
        Band(6, Color(0xFF0F6E8C)),  // manhã
        Band(11, Color(0xFF1E4FA8)), // dia
        Band(17, Color(0xFF8C4A12)), // tarde
        Band(20, Color(0xFF3A1A6E)), // noite
    )

    private const val TRANSITION_MIN = 60

    /** Cores fixas que o usuário pode escolher (nome = BackgroundColor do app). */
    fun fixed(name: String): Color? = when (name) {
        "Blue" -> Color(0xFF1E4FA8)
        "Teal" -> Color(0xFF0F6E8C)
        "Purple" -> Color(0xFF3A1A6E)
        "Amber" -> Color(0xFF8C4A12)
        "Green" -> Color(0xFF1F6B3A)
        "Red" -> Color(0xFF7A1A24)
        else -> null
    }

    fun forTime(hour: Int, minute: Int): Color {
        val t = (hour.coerceIn(0, 23)) * 60 + minute.coerceIn(0, 59)
        val index = bands.indexOfLast { it.startHour * 60 <= t }
        val current = bands[index]
        val next = bands[(index + 1) % bands.size]
        val nextStart = if (next.startHour == 0) 24 * 60 else next.startHour * 60
        val transitionStart = nextStart - TRANSITION_MIN
        if (t < transitionStart) return current.color
        val fraction = (t - transitionStart).toFloat() / TRANSITION_MIN
        return lerp(current.color, next.color, fraction)
    }
}

/** Cor do fundo que acompanha o relógio (confere a cada 30 s). */
@androidx.compose.runtime.Composable
fun rememberTimeOfDayColor(): Color {
    val color = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(currentColor()) }
    androidx.compose.runtime.LaunchedEffect(Unit) {
        while (true) {
            kotlinx.coroutines.delay(30_000)
            color.value = currentColor()
        }
    }
    return color.value
}

private fun currentColor(): Color {
    val now = java.util.Calendar.getInstance()
    return WaveColors.forTime(now.get(java.util.Calendar.HOUR_OF_DAY), now.get(java.util.Calendar.MINUTE))
}
