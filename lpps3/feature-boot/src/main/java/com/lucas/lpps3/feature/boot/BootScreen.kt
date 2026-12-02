package com.lucas.lpps3.feature.boot

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.core.ui.theme.UiFont
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlin.math.sin
import kotlin.random.Random

/**
 * Abertura de cinema, desenhada em Canvas por cima das ondas do fundo (que já estão rodando):
 * preto → feixe de luz → partículas que viram ondas → clarão com o pico do som → logo → XMB.
 *
 * Por que Canvas e não vídeo/Lottie: no Adreno 640 são poucos desenhos por quadro (≈170 pontos,
 * 3 degradês e um texto), sem tempo de abrir decodificador, sem faixas no degradê, em qualquer
 * resolução, e o fim é contínuo com as ondas de verdade (um vídeo teria corte na troca).
 *
 * Qualquer botão do controle ou toque pula ([onDone] com skipped = true).
 */
@Composable
fun BootScreen(mode: BootMode, volume: Float, actions: Flow<Any>, onDone: (skipped: Boolean) -> Unit) {
    val done by rememberUpdatedState(onDone)
    if (mode == BootMode.Off) {
        LaunchedEffect(Unit) { done(false) }
        return
    }
    val context = LocalContext.current
    val sound = remember { BootSound(context.applicationContext) }
    val time = remember { mutableFloatStateOf(0f) }
    val finished = remember { booleanArrayOf(false) }
    fun finish(skipped: Boolean) {
        if (finished[0]) return
        finished[0] = true
        if (skipped) sound.fadeOut()
        done(skipped)
    }

    LaunchedEffect(Unit) {
        launch { actions.first(); finish(skipped = true) }
        sound.start(BootTimeline.soundOffsetMs(mode), volume)
        val total = BootTimeline.durationMs(mode) / 1000f
        val start = withFrameNanos { it }
        while (time.floatValue < total) {
            withFrameNanos { time.floatValue = (it - start) / 1_000_000_000f }
        }
        finish(skipped = false)
    }
    DisposableEffect(Unit) { onDispose { if (!finished[0]) sound.fadeOut() } }

    val particles = remember { Particle.make(170) }
    val measurer = rememberTextMeasurer()
    val logo = remember(measurer) {
        measurer.measure(
            "LPPS3",
            TextStyle(
                fontFamily = UiFont,
                fontWeight = FontWeight.Light,
                fontSize = 64.sp,
                letterSpacing = 14.sp,
                color = Color.White,
                shadow = Shadow(Color.White.copy(alpha = 0.85f), blurRadius = 36f),
            ),
        )
    }
    val tagline = remember(measurer) {
        measurer.measure("MODO CONSOLE", TextStyle(fontFamily = UiFont, fontWeight = FontWeight.Normal, fontSize = 13.sp, letterSpacing = 8.sp, color = Color.White))
    }

    Canvas(
        Modifier.fillMaxSize().clickable(remember { MutableInteractionSource() }, indication = null) { finish(skipped = true) },
    ) {
        val frame = BootTimeline.at(mode, time.floatValue)
        drawFrame(frame, particles)
        if (frame.logo > 0.001f) {
            val s = 1.06f - 0.06f * frame.logo
            val tl = Offset((size.width - logo.size.width) / 2f, size.height * 0.40f - logo.size.height / 2f)
            scale(s, pivot = center) { drawText(logo, topLeft = tl, alpha = frame.logo) }
            drawText(
                tagline,
                topLeft = Offset((size.width - tagline.size.width) / 2f, tl.y + logo.size.height + 6f),
                alpha = frame.logo * 0.7f,
            )
        }
    }
}

private class Particle(val x0: Float, val birth: Float, val vx: Float, val vy: Float, val size: Float, val phase: Float) {
    companion object {
        fun make(n: Int): List<Particle> {
            val r = Random(42)
            return List(n) {
                val x0 = r.nextFloat() * 2 - 1
                Particle(
                    x0 = x0,
                    birth = 1.4f + r.nextFloat() * 1.4f,
                    vx = (r.nextFloat() * 2 - 1) * 0.03f + x0 * 0.03f,
                    vy = (r.nextFloat() * 2 - 1) * 0.12f,
                    size = 1.2f + r.nextFloat() * 2.2f,
                    phase = r.nextFloat() * 6.28f,
                )
            }
        }
    }
}

private fun DrawScope.drawFrame(f: BootFrame, particles: List<Particle>) {
    val w = size.width
    val h = size.height
    val c = Offset(w / 2, h * 0.5f)
    val t = f.fullTime

    // Preto por cima das ondas (que já rodam atrás): sai aos poucos.
    if (f.blackout > 0.001f) drawRect(Color.Black.copy(alpha = f.blackout))

    // Feixe: brilho alongado + linha fina.
    if (f.beam > 0.001f) {
        val half = w * 0.5f * f.beam
        val r = h * 0.14f
        scale(scaleX = (half / r).coerceAtLeast(0.01f), scaleY = 1f, pivot = c) {
            drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha = 0.32f * f.beam), Color.Transparent), center = c, radius = r), r, c)
        }
        drawRect(
            Brush.horizontalGradient(listOf(Color.Transparent, Color.White.copy(alpha = 0.95f * f.beam), Color.Transparent), startX = c.x - half, endX = c.x + half),
            topLeft = Offset(c.x - half, c.y - 1.5f),
            size = Size(half * 2, 3f),
        )
    }

    // Partículas saindo do feixe e se alinhando numa onda.
    if (f.particles > 0.001f) {
        val wave = smooth(t, 2.7f, 4.6f)
        for (p in particles) {
            val life = t - p.birth
            if (life <= 0f) continue
            val fade = smooth(life, 0f, 0.3f) * (1f - smooth(life, 1.8f, 3.2f))
            if (fade <= 0.01f) continue
            val x = c.x + p.x0 * w * 0.45f + p.vx * w * life
            val free = c.y + p.vy * h * life
            val onWave = h * 0.56f + sin(x / w * 6.3f + t * 0.8f + p.phase * 0.15f) * h * 0.05f
            val y = free + (onWave - free) * wave
            val tw = 0.7f + 0.3f * sin(t * 6f + p.phase)
            drawCircle(Color.White.copy(alpha = (f.particles * fade * tw).coerceIn(0f, 1f)), p.size * density / 2f, Offset(x, y))
        }
    }

    // Clarão no pico do som.
    if (f.flash > 0.01f) {
        drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha = 0.42f * f.flash), Color.Transparent), center = c, radius = w * 0.7f), w * 0.7f, c)
    }
}

private fun smooth(x: Float, a: Float, b: Float): Float {
    val t = ((x - a) / (b - a)).coerceIn(0f, 1f)
    return t * t * (3 - 2 * t)
}
