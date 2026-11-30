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
        val stroke = remember { Stroke(width = 2.5f) }
        Modifier.drawBehind { drawCanvasWaves(path, gradient, stroke, time.floatValue) }
    }

    Box(modifier.fillMaxSize().then(drawModifier))
}

private const val STEP_PX = 8f
private val LineColor = Color.White.copy(alpha = 0.30f)
private val FillColor = Color.White.copy(alpha = 0.035f)

/** Versão em Canvas para Android 10–12 (o caso do Mi 9T Pro). */
private fun DrawScope.drawCanvasWaves(path: Path, gradient: Brush, stroke: Stroke, t: Float) {
    val w = size.width
    val h = size.height
    drawRect(gradient)
    for (i in 0 until 3) {
        val base = 0.52f + 0.09f * i
        val freq1 = 4f + i * 1.7f
        val speed = 0.30f + 0.12f * i
        val phase = i * 2.1f
        path.reset()
        var x = 0f
        path.moveTo(0f, h * waveY(0f, base, freq1, speed, phase, t, i))
        while (x <= w) {
            path.lineTo(x, h * waveY(x / w, base, freq1, speed, phase, t, i))
            x += STEP_PX
        }
        drawPath(path, LineColor, style = stroke)
        path.lineTo(w, h)
        path.lineTo(0f, h)
        path.close()
        drawPath(path, FillColor)
    }
}

private fun waveY(u: Float, base: Float, freq: Float, speed: Float, phase: Float, t: Float, i: Int): Float =
    base + 0.045f * sin(u * freq + t * speed + phase) + 0.020f * sin(u * (9f + i) - t * 0.5f)

private fun lerpDark(c: Color) = Color(c.red * 0.45f, c.green * 0.45f, c.blue * 0.45f, 1f)

