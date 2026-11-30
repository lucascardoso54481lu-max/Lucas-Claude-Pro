package com.lucas.lpps3.launch

import android.app.NotificationManager
import android.content.Context
import com.lucas.lpps3.feature.settings.SettingsStore
import kotlinx.coroutines.flow.first

/** Modo jogo: liga o Não Perturbe ao abrir o jogo e volta ao normal ao sair (só se houver permissão). */
class GameMode(private val context: Context, private val settings: SettingsStore) {
    private val prefs = context.getSharedPreferences("game_mode", Context.MODE_PRIVATE)
    private val nm get() = context.getSystemService(NotificationManager::class.java)

    suspend fun enter() {
        if (!settings.settings.first().gameModeDnd) return
        if (!nm.isNotificationPolicyAccessGranted) return
        // Guarda em disco: se a launcher for fechada durante o jogo, ainda sabe restaurar.
        if (!prefs.contains(PREVIOUS)) prefs.edit().putInt(PREVIOUS, nm.currentInterruptionFilter).commit()
        runCatching { nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY) }
    }

    fun exit() {
        if (!prefs.contains(PREVIOUS)) return
        val previous = prefs.getInt(PREVIOUS, NotificationManager.INTERRUPTION_FILTER_ALL)
        prefs.edit().remove(PREVIOUS).commit()
        if (nm.isNotificationPolicyAccessGranted) runCatching { nm.setInterruptionFilter(previous) }
    }

    private companion object {
        const val PREVIOUS = "previous_filter"
    }
}
