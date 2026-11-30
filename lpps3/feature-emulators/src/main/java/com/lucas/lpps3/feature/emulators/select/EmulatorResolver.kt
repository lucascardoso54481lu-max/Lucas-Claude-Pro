package com.lucas.lpps3.feature.emulators.select

import com.lucas.lpps3.feature.emulators.config.EmulatorDef

sealed interface Resolution {
    /** Usar [emulator]; [fallbackFrom] diz qual foi escolhido mas não está instalado. */
    data class Use(val emulator: EmulatorDef, val fallbackFrom: EmulatorDef? = null) : Resolution

    /** Nenhum emulador do sistema instalado: sugerir instalar [suggested]. */
    data class NoneInstalled(val suggested: EmulatorDef) : Resolution

    /** Sistema sem emulador na configuração. */
    data object Unknown : Resolution
}

/** Qual emulador abre o jogo: escolha do jogo → do sistema → ordem do JSON, só entre os instalados. */
object EmulatorResolver {

    fun resolve(
        candidates: List<EmulatorDef>,
        gameOverride: String?,
        systemOverride: String?,
        installed: Set<String>,
    ): Resolution {
        if (candidates.isEmpty()) return Resolution.Unknown
        val chosen = listOfNotNull(gameOverride, systemOverride)
            .firstNotNullOfOrNull { id -> candidates.firstOrNull { it.id == id } }
            ?: candidates.first()
        if (chosen.packageName in installed) return Resolution.Use(chosen)
        val fallback = candidates.firstOrNull { it.packageName in installed }
            ?: return Resolution.NoneInstalled(candidates.first())
        // Só avisa quando o usuário escolheu um emulador que não está instalado.
        val wasExplicit = chosen.id == gameOverride || chosen.id == systemOverride
        return Resolution.Use(fallback, fallbackFrom = chosen.takeIf { wasExplicit })
    }
}
