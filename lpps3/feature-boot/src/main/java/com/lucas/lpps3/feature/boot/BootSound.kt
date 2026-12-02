package com.lucas.lpps3.feature.boot

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper

/** Som da abertura (composição própria: tools/music/gen_boot.py). Erros nunca travam a abertura. */
class BootSound(private val context: Context) {
    private var player: MediaPlayer? = null
    private val handler = Handler(Looper.getMainLooper())

    /** [volume] de 0 a 1; [offsetMs] faz o pico cair junto com o clarão. */
    fun start(offsetMs: Long, volume: Float) {
        if (volume <= 0f) return
        player = runCatching {
            MediaPlayer.create(
                context,
                R.raw.lpps3_boot,
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build(),
                0,
            )?.apply {
                setVolume(volume, volume)
                if (offsetMs > 0) seekTo(offsetMs.toInt())
                setOnCompletionListener { release(); if (player === it) player = null }
                start()
            }
        }.getOrNull()
    }

    /** Pulou a abertura: o som some em ~0,3 s. */
    fun fadeOut() {
        val p = player ?: return
        player = null
        var v = 1f
        val step = object : Runnable {
            override fun run() {
                v -= 0.15f
                if (v <= 0f) { runCatching { p.release() }; return }
                runCatching { p.setVolume(v * 0.7f, v * 0.7f) }
                handler.postDelayed(this, 40)
            }
        }
        handler.post(step)
    }
}
