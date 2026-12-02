package com.lucas.lpps3.core.ui.background

import android.os.Build
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.toArgb
import kotlin.math.sin

/**
 * Fundo com ondas fluidas. O tempo só é lido na fase de desenho,
 * então a animação não recompõe a tela a cada frame.
 */
@Composable
fun WaveBackground(color: Color, modifier: Modifier = Modifier) {
    val animatedColor by animateColorAsState(color, tween(2_000), label = "waveColor")
    val time = remember { mutableFloatStateOf(0f) }

    LaunchedEffect(Unit) {
        val start = withFrameNanos { it }
        while (true) {
            withFrameNanos { time.floatValue = (it - start) / 1_000_000_000f }
        }
    }

    val drawModifier = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        val wave = remember { WaveShader() }
        val brush = remember(wave) { ShaderBrush(wave.shader) }
        Modifier.drawBehind {
            wave.update(size.width, size.height, time.floatValue, android.graphics.Color.valueOf(animatedColor.toArgb()))
            drawRect(brush)
        }
    } else {
        val path = remember { Path() }
        // Gradiente e traço criados uma vez por cor, não a cada frame.
        val gradient = remember(animatedColor) { Brush.verticalGradient(listOf(animatedColor, lerpDark(animatedColor))) }
        val stroke = remember { Stroke(width = 1.6f) }
        Modifier.drawBehind { drawCanvasWaves(path, gradient, stroke, time.floatValue) }
    }

    Box(modifier.fillMaxSize().then(drawModifier))
}

private const val STEP_PX = 10f
private const val STRANDS = 5
private val Glow = Brush.radialGradient(listOf(Color.White.copy(alpha = 0.08f), Color.Transparent))
private val BandFill = Brush.verticalGradient(
    0f to Color.White.copy(alpha = 0.0f),
    0.35f to Color.White.copy(alpha = 0.10f),
    0.55f to Color.White.copy(alpha = 0.05f),
    1f to Color.White.copy(alpha = 0.0f),
)

/**
 * Versão em Canvas para Android 10–12 (o caso do Mi 9T Pro): uma faixa larga de luz translúcida
 * que ondula devagar, com bordas finas brilhantes e alguns fios por dentro (desenho original).
 */
private fun DrawScope.drawCanvasWaves(path: Path, gradient: Brush, stroke: Stroke, t: Float) {
    val w = size.width
    val h = size.height
    drawRect(gradient)
    drawCircle(Glow, radius = w * 0.6f, center = androidx.compose.ui.geometry.Offset(w * 0.3f, h * 0.1f))

    // Corpo da faixa: entre a borda de cima e a de baixo.
    path.reset()
    var x = 0f
    path.moveTo(0f, h * edge(0f, -1f, t))
    while (x <= w) { path.lineTo(x, h * edge(x / w, -1f, t)); x += STEP_PX * 2 }
    x = w
    while (x >= 0f) { path.lineTo(x, h * edge(x / w, 1f, t)); x -= STEP_PX * 2 }
    path.close()
    drawPath(path, BandFill)

    // Bordas e fios: brilhantes nas bordas, fracos no meio.
    for (k in 0..STRANDS + 1) {
        val side = -1f + 2f * k / (STRANDS + 1)
        val isEdge = k == 0 || k == STRANDS + 1
        path.reset()
        x = 0f
        path.moveTo(0f, h * edge(0f, side, t))
        while (x <= w) { path.lineTo(x, h * edge(x / w, side, t)); x += STEP_PX }
        drawPath(path, Color.White.copy(alpha = if (isEdge) 0.28f else 0.07f), style = stroke)
    }
}

/** Ponto da faixa: [side] vai de -1 (borda de cima) a 1 (borda de baixo); a largura respira ao longo da tela. */
private fun edge(u: Float, side: Float, t: Float): Float {
    val center = 0.56f + 0.06f * sin(u * 3.4f + t * 0.22f) + 0.02f * sin(u * 7.5f - t * 0.35f)
    val half = 0.045f + 0.03f * sin(u * 2.2f - t * 0.17f + 1f)
    return center + side * half + 0.006f * sin(u * 11f + t * 0.6f + side * 3f)
}

private fun lerpDark(c: Color) = Color(c.red * 0.45f, c.green * 0.45f, c.blue * 0.45f, 1f)

