package com.lucas.lpps3.core.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/** Cores base do LPPS3. O visual final é próprio; o Material 3 é só a base. */
object Lpps3Colors {
    val Background = Color(0xFF05070D)
    val Surface = Color(0xFF11151F)
    val Accent = Color(0xFF4FC3F7)
    val TextPrimary = Color(0xFFF2F5FA)
    val TextSecondary = Color(0xFF8A94A8)
}

@Composable
fun Lpps3Theme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = darkColorScheme(
            background = Lpps3Colors.Background,
            surface = Lpps3Colors.Surface,
            primary = Lpps3Colors.Accent,
            onBackground = Lpps3Colors.TextPrimary,
            onSurface = Lpps3Colors.TextPrimary,
        ),
        typography = Lpps3Typography,
        content = content,
    )
}
