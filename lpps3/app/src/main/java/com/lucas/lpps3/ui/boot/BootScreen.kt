package com.lucas.lpps3.ui.boot

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

private const val FADE_MS = 300
private const val HOLD_MS = 600L

/** Boot curto com o logo próprio do LPPS3 (≈1,2 s). Qualquer botão ou toque pula. */
@Composable
fun BootScreen(actions: Flow<LauncherAction>, onDone: () -> Unit) {
    val alpha = remember { Animatable(0f) }
    val cross = remember { Animatable(0f) }

    LaunchedEffect(Unit) {
        launch { actions.first(); onDone() }
        launch { cross.animateTo(1f, tween(FADE_MS * 2)) }
        alpha.animateTo(1f, tween(FADE_MS))
        delay(HOLD_MS)
        alpha.animateTo(0f, tween(FADE_MS))
        onDone()
    }

    Column(
        Modifier.fillMaxSize().clickable(remember { MutableInteractionSource() }, indication = null, onClick = onDone),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(20.dp, Alignment.CenterVertically),
    ) {
        // Logo: uma cruz de linhas finas (categorias x itens) com o ponto de foco.
        Canvas(Modifier.size(120.dp).graphicsLayer { this.alpha = alpha.value }) {
            val c = Offset(size.width / 2, size.height / 2)
            val p = cross.value
            drawLine(Color.White, Offset(c.x - size.width / 2 * p, c.y), Offset(c.x + size.width / 2 * p, c.y), strokeWidth = 3f)
            drawLine(Color.White.copy(alpha = 0.6f), Offset(c.x, c.y - size.height / 2 * p), Offset(c.x, c.y + size.height / 2 * p), strokeWidth = 3f)
            drawCircle(Color.White, radius = 9.dp.toPx() * p, center = c)
        }
        Text(
            "LPPS3",
            color = Color.White,
            fontSize = 30.sp,
            fontWeight = FontWeight.Light,
            letterSpacing = 6.sp,
            modifier = Modifier.graphicsLayer { this.alpha = alpha.value },
        )
    }
}
