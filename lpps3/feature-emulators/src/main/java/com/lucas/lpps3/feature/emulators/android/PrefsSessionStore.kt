package com.lucas.lpps3.feature.emulators.android

import android.content.Context
import com.lucas.lpps3.feature.emulators.launch.SessionStore

/** Sessão de jogo salva em disco na hora (commit), antes de abrir o emulador. */
class PrefsSessionStore(context: Context) : SessionStore {
    private val prefs = context.getSharedPreferences("play_session", Context.MODE_PRIVATE)

    override fun save(gameUri: String, startedAt: Long) {
        prefs.edit().putString(URI, gameUri).putLong(STARTED, startedAt).putString(LAST, gameUri).commit()
    }

    override fun load(): Pair<String, Long>? {
        val uri = prefs.getString(URI, null) ?: return null
        return uri to prefs.getLong(STARTED, 0)
    }

    override fun clear() {
        prefs.edit().remove(URI).remove(STARTED).commit()
    }

    override fun lastLaunched(): String? = prefs.getString(LAST, null)

    private companion object {
        const val URI = "uri"
        const val STARTED = "started_at"
        const val LAST = "last_launched"
    }
}
