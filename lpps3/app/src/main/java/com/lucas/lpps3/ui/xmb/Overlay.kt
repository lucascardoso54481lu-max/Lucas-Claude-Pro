package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction

enum class OptionId { ToggleFavorite, ChooseCover }

data class OptionEntry(val id: OptionId, val label: String)

sealed interface OverlayResult {
    data class Chosen(val item: XmbItem, val option: OptionId) : OverlayResult
    data class Letter(val letter: Char) : OverlayResult
}

data class OverlayStep(val overlay: Overlay?, val result: OverlayResult? = null)

/** Janelas por cima da tela em cruz, também navegadas pelo controle. */
sealed interface Overlay {
    fun reduce(action: LauncherAction): OverlayStep

    data class Options(val item: XmbItem, val entries: List<OptionEntry>, val focused: Int = 0) : Overlay {
        override fun reduce(action: LauncherAction): OverlayStep = when (action) {
            LauncherAction.Up -> OverlayStep(copy(focused = (focused - 1).coerceAtLeast(0)))
            LauncherAction.Down -> OverlayStep(copy(focused = (focused + 1).coerceAtMost(entries.size - 1)))
            LauncherAction.Confirm -> OverlayStep(null, OverlayResult.Chosen(item, entries[focused].id))
            LauncherAction.Back, LauncherAction.Options -> OverlayStep(null)
            else -> OverlayStep(this)
        }
    }

    data class Letters(val focused: Int = 0) : Overlay {
        override fun reduce(action: LauncherAction): OverlayStep = when (action) {
            LauncherAction.Left, LauncherAction.Up -> OverlayStep(copy(focused = (focused - 1).coerceAtLeast(0)))
            LauncherAction.Right, LauncherAction.Down -> OverlayStep(copy(focused = (focused + 1).coerceAtMost(LETTERS.length - 1)))
            LauncherAction.Confirm -> OverlayStep(null, OverlayResult.Letter(LETTERS[focused]))
            LauncherAction.Back, LauncherAction.Search -> OverlayStep(null)
            else -> OverlayStep(this)
        }

        companion object {
            const val LETTERS = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        }
    }

    companion object {
        fun optionsFor(item: XmbItem) = Options(
            item,
            listOf(
                OptionEntry(OptionId.ToggleFavorite, if (item.isFavorite) "Desfavoritar" else "Favoritar"),
                OptionEntry(OptionId.ChooseCover, "Escolher capa"),
            ),
        )
    }
}
