package com.lucas.lpps3.feature.boot

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first

/** "Pressione qualquer botão" (opcional) depois da abertura. */
@Composable
fun PressAnyButtonScreen(actions: Flow<Any>, onContinue: () -> Unit) {
    val go by rememberUpdatedState(onContinue)
    LaunchedEffect(Unit) { actions.first(); go() }
    val pulse = rememberInfiniteTransition(label = "press").animateFloat(0.35f, 1f, infiniteRepeatable(tween(1100), RepeatMode.Reverse), label = "a")
    Column(
        Modifier.fillMaxSize().clickable(remember { MutableInteractionSource() }, indication = null) { go() },
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(28.dp, Alignment.CenterVertically),
    ) {
        Text("LPPS3", color = Color.White, fontSize = 44.sp, fontWeight = FontWeight.Light, letterSpacing = 10.sp)
        Text(
            "Pressione qualquer botão",
            color = Color.White,
            fontSize = 18.sp,
            letterSpacing = 2.sp,
            modifier = Modifier.graphicsLayer { alpha = pulse.value },
        )
    }
}
