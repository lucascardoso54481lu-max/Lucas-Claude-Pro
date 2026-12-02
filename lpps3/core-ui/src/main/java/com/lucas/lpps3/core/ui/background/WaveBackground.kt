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
private const val STRANDS = 9
private val FillColor = Color.White.copy(alpha = 0.03f)
private val Glow = Brush.radialGradient(listOf(Color.White.copy(alpha = 0.10f), Color.Transparent))

/**
 * Versão em Canvas para Android 10–12 (o caso do Mi 9T Pro): uma "fita" de fios finos que
 * ondulam juntos com leve defasagem, mais uma faixa translúcida — visual original, não copiado.
 */
private fun DrawScope.drawCanvasWaves(path: Path, gradient: Brush, stroke: Stroke, t: Float) {
    val w = size.width
    val h = size.height
    drawRect(gradient)
    // Brilho suave no alto à esquerda.
    drawCircle(Glow, radius = w * 0.6f, center = androidx.compose.ui.geometry.Offset(w * 0.25f, h * 0.15f))
    // Faixas largas e lentas ao fundo.
    for (i in 0 until 2) {
        path.reset()
        var x = 0f
        path.moveTo(0f, h * band(0f, i, t))
        while (x <= w) { path.lineTo(x, h * band(x / w, i, t)); x += STEP_PX * 2 }
        path.lineTo(w, h); path.lineTo(0f, h); path.close()
        drawPath(path, FillColor)
    }
    // A fita: fios próximos, o do meio mais forte.
    for (k in 0 until STRANDS) {
        val d = (k - STRANDS / 2f) / STRANDS
        val alpha = 0.10f + 0.32f * (1f - kotlin.math.abs(d) * 2f).coerceAtLeast(0f)
        path.reset()
        var x = 0f
        path.moveTo(0f, h * strand(0f, d, t))
        while (x <= w) { path.lineTo(x, h * strand(x / w, d, t)); x += STEP_PX }
        drawPath(path, Color.White.copy(alpha = alpha), style = stroke)
    }
}

private fun band(u: Float, i: Int, t: Float): Float =
    0.58f + 0.08f * i + 0.05f * sin(u * (3f + i) + t * (0.18f + 0.07f * i) + i * 2f)

/** Cada fio segue a mesma onda; a defasagem [d] abre e fecha a fita ao longo da tela. */
private fun strand(u: Float, d: Float, t: Float): Float {
    val main = 0.60f + 0.07f * sin(u * 4.2f + t * 0.35f) + 0.025f * sin(u * 9f - t * 0.55f)
    val spread = 0.035f + 0.025f * sin(u * 2.6f - t * 0.25f)
    return main + d * spread + 0.01f * sin(u * 7f + t * 0.8f + d * 6f)
}

private fun lerpDark(c: Color) = Color(c.red * 0.45f, c.green * 0.45f, c.blue * 0.45f, 1f)

