package com.lucas.lpps3.feature.emulators.launch

/** Mede o tempo entre abrir o emulador e voltar para a launcher. */
class PlaySession(private val clock: () -> Long) {
    private var gameUri: String? = null
    private var startedAt = 0L

    val isActive: Boolean get() = gameUri != null

    /** Falso se outro jogo acabou de ser aberto (evita abrir duas vezes com toque duplo). */
    fun start(gameUri: String): Boolean {
        val now = clock()
        if (this.gameUri != null && now - startedAt < DOUBLE_START_MS) return false
        this.gameUri = gameUri
        startedAt = now
        return true
    }

    /** (jogo, tempo jogado) ou null se não havia sessão ou se foi curta demais para contar. */
    fun finish(): Pair<String, Long>? {
        val uri = gameUri ?: return null
        gameUri = null
        val played = clock() - startedAt
        return if (played < MIN_COUNTED_MS) null else uri to played
    }

    private companion object {
        const val DOUBLE_START_MS = 2_000L
        const val MIN_COUNTED_MS = 5_000L
    }
}
