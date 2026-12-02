package com.lucas.lpps3.sound

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper
import com.lucas.lpps3.R

/**
 * Música calma da tela inicial (composição própria, gerada por tools/music/gen_ambient.py).
 * Toca só quando ligada E com a tela visível; entra e sai com fade. Erros nunca derrubam a launcher.
 */
class BackgroundMusic(private val context: Context) {

    private var player: MediaPlayer? = null
    private val handler = Handler(Looper.getMainLooper())
    private var volume = 0f
    /** Onde a música parou (o player é liberado ao sair da tela inicial e recriado ao voltar). */
    private var resumeAt = 0
    private var target = 0f

    var enabled: Boolean = true
        set(value) { field = value; refresh() }

    private var visible = false

    /** Só depois da abertura (o som dela não briga com a música). */
    var bootFinished: Boolean = false
        set(value) { field = value; refresh() }

    fun onVisible() { visible = true; refresh() }
    fun onHidden() { visible = false; refresh() }

    fun release() {
        handler.removeCallbacksAndMessages(null)
        player?.release()
        player = null
    }

    private fun refresh() {
        target = if (enabled && visible && bootFinished) MAX_VOLUME else 0f
        if (target > 0f) ensurePlaying()
        handler.removeCallbacks(fadeStep)
        handler.post(fadeStep)
    }

    private fun ensurePlaying() {
        val p = player ?: runCatching {
            MediaPlayer.create(
                context,
                R.raw.lpps3_ambient,
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build(),
                0,
            )?.apply { isLooping = true; setVolume(0f, 0f); if (resumeAt > 0) seekTo(resumeAt) }
        }.getOrNull().also { player = it } ?: return
        if (!p.isPlaying) runCatching { p.start() }
    }

    private val fadeStep = object : Runnable {
        override fun run() {
            val p = player ?: return
            val step = if (target > volume) FADE_IN_STEP else FADE_OUT_STEP
            volume = if (target > volume) minOf(target, volume + step) else maxOf(target, volume - step)
            runCatching { p.setVolume(volume, volume) }
            when {
                volume != target -> handler.postDelayed(this, TICK_MS)
                // Calou: libera o decodificador (a RAM fica para o jogo); volta do mesmo ponto depois.
                volume == 0f -> {
                    resumeAt = runCatching { p.currentPosition }.getOrDefault(0)
                    runCatching { p.release() }
                    player = null
                }
            }
        }
    }

    private companion object {
        const val MAX_VOLUME = 0.45f
        const val TICK_MS = 50L
        const val FADE_IN_STEP = MAX_VOLUME / 50f   // ~2,5 s para entrar
        const val FADE_OUT_STEP = MAX_VOLUME / 8f   // ~0,4 s para sair
    }
}
