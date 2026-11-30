package com.lucas.lpps3.feature.emulators.launch

/** Onde a sessão fica guardada (sobrevive à launcher ser fechada pelo sistema durante o jogo). */
interface SessionStore {
    fun save(gameUri: String, startedAt: Long)
    fun load(): Pair<String, Long>?
    fun clear()
    /** Último jogo aberto (para voltar focado nele). */
    fun lastLaunched(): String?
}

class InMemorySessionStore : SessionStore {
    private var current: Pair<String, Long>? = null
    private var last: String? = null
    override fun save(gameUri: String, startedAt: Long) { current = gameUri to startedAt; last = gameUri }
    override fun load() = current
    override fun clear() { current = null }
    override fun lastLaunched() = last
}

/** Mede o tempo entre abrir o emulador e voltar para a launcher. */
class PlaySession(private val clock: () -> Long, private val store: SessionStore = InMemorySessionStore()) {

    val isActive: Boolean get() = store.load() != null

    /** Falso se outro jogo acabou de ser aberto (evita abrir duas vezes com toque duplo). */
    fun start(gameUri: String): Boolean {
        val now = clock()
        val current = store.load()
        if (current != null && now - current.second in 0 until DOUBLE_START_MS) return false
        store.save(gameUri, now)
        return true
    }

    /** (jogo, tempo jogado) ou null se não havia sessão ou se foi curta demais (ou o celular reiniciou). */
    fun finish(): Pair<String, Long>? {
        val (uri, startedAt) = store.load() ?: return null
        store.clear()
        val played = clock() - startedAt
        return if (played < MIN_COUNTED_MS) null else uri to played
    }

    private companion object {
        const val DOUBLE_START_MS = 2_000L
        const val MIN_COUNTED_MS = 5_000L
    }
}
