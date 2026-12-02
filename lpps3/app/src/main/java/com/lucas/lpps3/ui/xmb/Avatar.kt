package com.lucas.lpps3.ui.xmb

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Cores dos 8 avatares (desenho próprio do LPPS3). */
private val AvatarColors = listOf(
    Color(0xFFE6A23C) to Color(0xFFB0661A),
    Color(0xFF4C9BE8) to Color(0xFF1F5FA8),
    Color(0xFFB57BE0) to Color(0xFF6E3AA0),
    Color(0xFF4CC2A0) to Color(0xFF1E7F66),
    Color(0xFFE86A6A) to Color(0xFFA23434),
    Color(0xFF8BC34A) to Color(0xFF4E7E1E),
    Color(0xFF5C6BC0) to Color(0xFF2E3A8C),
    Color(0xFF90A4AE) to Color(0xFF51646E),
)

/** Avatar de usuário: círculo colorido com um símbolo prateado. [index] = -1 mostra o "+" de criar. */
@Composable
fun Avatar(index: Int, size: Dp, modifier: Modifier = Modifier) {
    val (top, bottom) = if (index < 0) Color(0xFF6C7A92) to Color(0xFF3B465A) else AvatarColors[index.mod(AvatarColors.size)]
    Box(
        modifier.size(size).clip(CircleShape)
            .background(Brush.verticalGradient(listOf(top, bottom)))
            .border(1.5.dp, Color.White.copy(alpha = 0.55f), CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Image(if (index < 0) XmbIcons.Plus else XmbIcons.avatarGlyphs[index.mod(XmbIcons.avatarGlyphs.size)], contentDescription = null, modifier = Modifier.size(size * 0.58f))
    }
}
