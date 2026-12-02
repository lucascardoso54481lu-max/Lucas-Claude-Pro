package com.lucas.lpps3.ui.xmb

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

internal val CategorySpacing = 132.dp
internal const val MOVE_MS = 240

/** Curva suave de console: arranca rápido e assenta devagar. */
internal val XmbEasing = androidx.compose.animation.core.CubicBezierEasing(0.2f, 0f, 0f, 1f)

/** Linha de categorias. A ativa fica parada em [anchorX]; as outras deslizam. */
@Composable
fun CategoryBar(
    categories: List<XmbCategory>,
    selected: Int,
    anchorX: Dp,
    onTap: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val shift = animateFloatAsState(selected.toFloat(), tween(MOVE_MS, easing = XmbEasing), label = "catShift")
    Box(modifier) {
        categories.forEachIndexed { index, category ->
            val isSelected = index == selected
            val emphasis = animateFloatAsState(if (isSelected) 1f else 0f, tween(MOVE_MS + 80, easing = XmbEasing), label = "catEmphasis")
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .offset(x = anchorX - CategorySpacing / 2)
                    .width(CategorySpacing)
                    .graphicsLayer {
                        translationX = (index - shift.value) * CategorySpacing.toPx()
                        val e = emphasis.value
                        scaleX = 0.74f + 0.26f * e
                        scaleY = scaleX
                        // Longe da ativa, some aos poucos (como na barra de console).
                        val dist = kotlin.math.abs(index - shift.value)
                        alpha = (0.45f + 0.55f * e) * (1f - (dist - 1f).coerceIn(0f, 4f) * 0.12f)
                    }
                    .clickable(remember { MutableInteractionSource() }, indication = null) { onTap(index) },
            ) {
                Icon(
                    XmbIcons.forCategory(category.id),
                    contentDescription = category.title,
                    tint = Color.White,
                    modifier = Modifier.size(52.dp).drawBehind {
                        val e = emphasis.value
                        if (e > 0.01f) {
                            val r = size.minDimension * 0.95f
                            drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha = 0.30f * e), Color.Transparent), center = center, radius = r), radius = r)
                        }
                    },
                )
                Text(
                    category.title,
                    color = Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.graphicsLayer {
                        val e = emphasis.value
                        alpha = e * e
                        translationY = (1f - e) * 6.dp.toPx()
                    },
                )
            }
        }
    }
}
