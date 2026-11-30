package com.lucas.lpps3.core.ui.sound

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import com.lucas.lpps3.core.ui.R

enum class UiSound { Move, Category, Confirm, Back }

/** Quem toca os sons da interface (falso nos testes). */
fun interface UiSoundSink {
    fun play(sound: UiSound)
}

/**
 * Sons curtos de navegação com SoundPool (baixa latência).
 * USAGE_GAME vai pelo volume de mídia: toca no modo silencioso da MIUI e obedece às teclas de volume.
 */
class SoundPlayer(context: Context) : UiSoundSink {

    @Volatile var enabled: Boolean = true

    private val pool = SoundPool.Builder()
        .setMaxStreams(4)
        .setAudioAttributes(
            AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build(),
        )
        .build()

    private val ids: Map<UiSound, Int> = mapOf(
        UiSound.Move to pool.load(context, R.raw.nav_move, 1),
        UiSound.Category to pool.load(context, R.raw.nav_category, 1),
        UiSound.Confirm to pool.load(context, R.raw.nav_confirm, 1),
        UiSound.Back to pool.load(context, R.raw.nav_back, 1),
    )

    override fun play(sound: UiSound) {
        if (!enabled) return
        ids[sound]?.let { pool.play(it, 1f, 1f, 1, 0, 1f) }
    }

    fun release() = pool.release()
}
