package com.lucas.lpps3.feature.emulators.cores

/** Onde o jogo roda. */
sealed interface Engine {
    /** Dentro do LPPS3, com este núcleo. */
    data class Core(val id: String) : Engine

    /** Num app externo (emulators.json). */
    data object External : Engine

    /** O usuário escolheu este núcleo, mas ele ainda não foi baixado. */
    data class NeedCore(val id: String) : Engine
}

/**
 * Escolha do motor: escolha do jogo → do sistema → núcleo embutido instalado (recomendado primeiro)
 * → app externo. Escolhas de núcleo são gravadas como "core:<id>"; qualquer outro valor é um app externo.
 */
object EngineChoice {
    const val CORE_PREFIX = "core:"

    fun decide(system: String, gameOverride: String?, systemOverride: String?, installedCores: Set<String>): Engine {
        val chosen = gameOverride ?: systemOverride
        if (chosen != null) {
            if (!chosen.startsWith(CORE_PREFIX)) return Engine.External
            val id = chosen.removePrefix(CORE_PREFIX)
            return if (id in installedCores) Engine.Core(id) else Engine.NeedCore(id)
        }
        val core = CoreCatalog.forSystem(system).firstOrNull { it.id in installedCores }
        return core?.let { Engine.Core(it.id) } ?: Engine.External
    }
}
