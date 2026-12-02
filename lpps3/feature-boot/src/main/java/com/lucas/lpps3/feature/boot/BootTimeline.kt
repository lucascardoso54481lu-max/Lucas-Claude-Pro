package com.lucas.lpps3.feature.boot

import kotlin.math.exp

/** Completa (~6 s), curta (~2 s) ou desligada. */
enum class BootMode { Full, Short, Off }

/** O que aparece num instante da abertura (cada valor de 0 a 1). */
data class BootFrame(
    /** Tela preta por cima das ondas: 1 = tudo preto; 0 = ondas aparecendo inteiras. */
    val blackout: Float,
    /** Feixe de luz no centro abrindo para os lados. */
    val beam: Float,
    val particles: Float,
    /** Clarão do pico (bate com o pico do som). */
    val flash: Float,
    val logo: Float,
    /** Tempo da versão completa equivalente (move partículas e ondas). */
    val fullTime: Float,
)

/**
 * Roteiro da abertura, em segundos da versão completa:
 * preto → feixe (0,5–1,6) → partículas e ondas surgindo → clarão em 2,7 (pico do som)
 * → logo (2,75–3,6) → logo some e o preto já saiu (até 6,2): a XMB entra com as ondas sem corte.
 * A curta é o mesmo roteiro a partir de 1,8 s, 2,2× mais rápido.
 */
object BootTimeline {
    /** Pico do arquivo de som (tools/music/gen_boot.py, PEAK = 2,7). */
    const val SOUND_PEAK_MS = 2_700L

    private const val FULL_S = 6.2f
    private const val PEAK_S = 2.7f
    private const val SHORT_START_S = 1.8f
    private const val SHORT_S = 2.0f
    private const val SHORT_SPEED = (FULL_S - SHORT_START_S) / SHORT_S

    fun durationMs(mode: BootMode): Long = when (mode) {
        BootMode.Full -> (FULL_S * 1000).toLong()
        BootMode.Short -> (SHORT_S * 1000).toLong()
        BootMode.Off -> 0
    }

    /** Onde o som começa a tocar para o pico cair junto com o clarão. */
    fun soundOffsetMs(mode: BootMode): Long = when (mode) {
        BootMode.Short -> SOUND_PEAK_MS - ((PEAK_S - SHORT_START_S) / SHORT_SPEED * 1000).toLong()
        else -> 0
    }

    /** [seconds] desde o começo desta abertura. */
    fun at(mode: BootMode, seconds: Float): BootFrame {
        val f = if (mode == BootMode.Short) SHORT_START_S + seconds * SHORT_SPEED else seconds
        val frame = full(f.coerceIn(0f, FULL_S))
        // A curta também começa no preto, só que bem rápido.
        return if (mode == BootMode.Short) frame.copy(blackout = maxOf(frame.blackout, 1f - ramp(seconds, 0f, 0.15f))) else frame
    }

    private fun full(f: Float) = BootFrame(
        blackout = 1f - ramp(f, 1.5f, 4.2f),
        beam = ramp(f, 0.5f, 1.6f) * (1f - ramp(f, 2.75f, 3.5f)),
        particles = ramp(f, 1.4f, 2.0f) * (1f - ramp(f, 4.4f, 5.6f)),
        flash = exp(-((f - PEAK_S) / 0.18f).let { it * it }),
        logo = ramp(f, 2.75f, 3.6f) * (1f - ramp(f, 5.3f, 6.1f)),
        fullTime = f,
    )

    /** 0 antes de [a], 1 depois de [b], curva suave no meio. */
    internal fun ramp(x: Float, a: Float, b: Float): Float {
        val t = ((x - a) / (b - a)).coerceIn(0f, 1f)
        return t * t * (3 - 2 * t)
    }
}
