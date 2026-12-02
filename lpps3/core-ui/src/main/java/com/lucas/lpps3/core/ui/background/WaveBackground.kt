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
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshotFlow
import kotlinx.coroutines.flow.first
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithCache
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
fun WaveBackground(
    color: Color,
    modifier: Modifier = Modifier,
    /** Multiplicador da velocidade (1,3x por padrão). */
    speed: Float = WaveClock.DEFAULT_SPEED,
    /** Ondas paradas (economiza bateria: não redesenha). */
    paused: Boolean = false,
) {
    val animatedColor by animateColorAsState(color, tween(2_000), label = "waveColor")
    val time = remember { mutableFloatStateOf(0f) }
    val target by rememberUpdatedState(if (paused) 0f else speed.coerceIn(WaveClock.MIN_SPEED, WaveClock.MAX_SPEED))

    LaunchedEffect(Unit) {
        // A fase é acumulada (tempo × velocidade a cada quadro): mudar a velocidade nunca dá pulo.
        val clock = WaveClock(target)
        var last = withFrameNanos { it }
        while (true) {
            if (clock.settled(0f) && target == 0f) {
                // Pausado e parado: espera despausar sem pedir quadros.
                snapshotFlow { target }.first { it > 0f }
                last = withFrameNanos { it }
            }
            withFrameNanos { now ->
                clock.advance((now - last) / 1_000_000_000f, target)
                last = now
                time.floatValue = clock.phase
            }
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
        // Gradiente criado uma vez por cor; degradês das folhas e traços, uma vez por tamanho de tela.
        val gradient = remember(animatedColor) { Brush.verticalGradient(listOf(animatedColor, lerpDark(animatedColor))) }
        Modifier.drawWithCache {
            val cache = WaveCache(size.width, size.height)
            onDrawBehind { drawCanvasWaves(path, gradient, cache, time.floatValue) }
        }
    }

    Box(modifier.fillMaxSize().then(drawModifier))
}

private const val POINTS = 120
private val Glow = Brush.radialGradient(listOf(Color.White.copy(alpha = 0.08f), Color.Transparent))

/** Uma folha de luz: centro, amplitude, frequência, velocidade, fase, espessura, opacidade. */
private class Sheet(val c: Float, val a: Float, val f: Float, val s: Float, val p: Float, val th: Float, val o: Float)

private val Sheets = listOf(
    Sheet(0.54f, 0.07f, 2.6f, 0.16f, 0f, 0.24f, 1f),
    Sheet(0.57f, 0.06f, 3.3f, -0.11f, 2f, 0.22f, 0.8f),
    Sheet(0.60f, 0.05f, 2.1f, 0.08f, 4f, 0.26f, 0.6f),
)

/** Brilho falso da borda: traço largo e fraco, médio, e fino forte (larguras numa tela de 1170 px). */
private val EdgeLayers = listOf(14f to 0.025f, 6f to 0.05f, 1.4f to 0.45f)

/** Objetos de desenho que só dependem do tamanho da tela (nada é criado a cada quadro). */
private class WaveCache(w: Float, h: Float) {
    private val scale = w / 1170f
    val glowCenter = androidx.compose.ui.geometry.Offset(w * 0.3f, h * 0.1f)
    val glowRadius = w * 0.6f
    val sheetFills: List<Brush> = Sheets.map { sh ->
        val mid = sh.c * h
        Brush.verticalGradient(
            0f to Color.White.copy(alpha = 0.13f * sh.o),
            0.5f to Color.White.copy(alpha = 0.05f * sh.o),
            1f to Color.Transparent,
            startY = mid - sh.a * h,
            endY = mid + (sh.a + 0.15f) * h,
        )
    }
    val edgeStrokes: List<Stroke> = EdgeLayers.map { (width, _) -> Stroke(width * scale, cap = androidx.compose.ui.graphics.StrokeCap.Round) }
    val edgeColors: List<List<Color>> = Sheets.map { sh -> EdgeLayers.map { (_, alpha) -> Color.White.copy(alpha = alpha * sh.o) } }
}

/**
 * Versão em Canvas para Android 10–12 (o caso do Mi 9T Pro): três folhas de luz translúcidas
 * que ondulam devagar e se cruzam; cada uma acende na borda de cima e some para baixo.
 */
private fun DrawScope.drawCanvasWaves(path: Path, gradient: Brush, cache: WaveCache, t: Float) {
    val w = size.width
    val h = size.height
    drawRect(gradient)
    drawCircle(Glow, radius = cache.glowRadius, center = cache.glowCenter)
    Sheets.forEachIndexed { si, sh ->
        // Corpo da folha.
        path.reset()
        for (i in 0..POINTS) {
            val u = i / POINTS.toFloat()
            if (i == 0) path.moveTo(0f, h * topY(sh, u, t)) else path.lineTo(u * w, h * topY(sh, u, t))
        }
        for (i in POINTS downTo 0) {
            val u = i / POINTS.toFloat()
            path.lineTo(u * w, h * (topY(sh, u, t) + sh.th + 0.03f * sin(u * 1.7f + t * 0.12f + sh.p * 1.3f)))
        }
        path.close()
        drawPath(path, cache.sheetFills[si])
        // Borda de cima com brilho.
        path.reset()
        for (i in 0..POINTS) {
            val u = i / POINTS.toFloat()
            if (i == 0) path.moveTo(0f, h * topY(sh, u, t)) else path.lineTo(u * w, h * topY(sh, u, t))
        }
        for (k in EdgeLayers.indices) drawPath(path, cache.edgeColors[si][k], style = cache.edgeStrokes[k])
    }
}

private fun topY(sh: Sheet, u: Float, t: Float): Float =
    sh.c + sh.a * sin(u * sh.f + t * sh.s + sh.p) + 0.015f * sin(u * 6.3f - t * 0.3f + sh.p)

private fun lerpDark(c: Color) = Color(c.red * 0.45f, c.green * 0.45f, c.blue * 0.45f, 1f)

