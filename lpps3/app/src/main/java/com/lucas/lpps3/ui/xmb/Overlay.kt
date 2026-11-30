package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction

enum class OptionId { ToggleFavorite, ChooseEmulator, ChooseCover }

/** Para quem o emulador está sendo escolhido. */
sealed interface EmulatorTarget {
    data class Game(val gameId: String, val systemId: String) : EmulatorTarget
    data class System(val systemId: String) : EmulatorTarget
}

data class EmulatorOption(val id: String, val name: String, val installed: Boolean)

/** Uma opção de um seletor genérico de configuração. */
data class ChoiceEntry(val value: String, val label: String)

/** Uma linha do seletor; [emulatorId] null = "Padrão do sistema". */
data class PickerEntry(val emulatorId: String?, val label: String)

data class OptionEntry(val id: OptionId, val label: String)

sealed interface OverlayResult {
    data class Chosen(val item: XmbItem, val option: OptionId) : OverlayResult
    data class Letter(val letter: Char) : OverlayResult
    data class EmulatorChosen(val target: EmulatorTarget, val emulatorId: String?) : OverlayResult
    data class ChoiceMade(val key: String, val value: String) : OverlayResult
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

    data class EmulatorPicker(val target: EmulatorTarget, val entries: List<PickerEntry>, val focused: Int = 0) : Overlay {
        override fun reduce(action: LauncherAction): OverlayStep = when (action) {
            LauncherAction.Up -> OverlayStep(copy(focused = (focused - 1).coerceAtLeast(0)))
            LauncherAction.Down -> OverlayStep(copy(focused = (focused + 1).coerceAtMost(entries.size - 1)))
            LauncherAction.Confirm -> OverlayStep(null, OverlayResult.EmulatorChosen(target, entries[focused].emulatorId))
            LauncherAction.Back, LauncherAction.Options -> OverlayStep(null)
            else -> OverlayStep(this)
        }
    }

    data class Choice(val key: String, val title: String, val entries: List<ChoiceEntry>, val focused: Int = 0) : Overlay {
        override fun reduce(action: LauncherAction): OverlayStep = when (action) {
            LauncherAction.Up -> OverlayStep(copy(focused = (focused - 1).coerceAtLeast(0)))
            LauncherAction.Down -> OverlayStep(copy(focused = (focused + 1).coerceAtMost(entries.size - 1)))
            LauncherAction.Confirm -> OverlayStep(null, OverlayResult.ChoiceMade(key, entries[focused].value))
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
                OptionEntry(OptionId.ChooseEmulator, "Emulador deste jogo"),
                OptionEntry(OptionId.ChooseCover, "Escolher capa"),
            ),
        )

        fun choice(key: String, title: String, entries: List<ChoiceEntry>, current: String?): Choice =
            Choice(key, title, entries, entries.indexOfFirst { it.value == current }.coerceAtLeast(0))

        /** "Padrão do sistema" + emuladores instalados; o foco começa no escolhido hoje. */
        fun emulatorPicker(target: EmulatorTarget, choices: List<EmulatorOption>, current: String?): EmulatorPicker {
            val entries = listOf(PickerEntry(null, "Padrão do sistema")) +
                choices.filter { it.installed }.map { PickerEntry(it.id, it.name) }
            val focused = entries.indexOfFirst { it.emulatorId == current }.coerceAtLeast(0)
            return EmulatorPicker(target, entries, focused)
        }
    }
}
