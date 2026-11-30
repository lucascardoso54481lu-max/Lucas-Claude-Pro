package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class OverlayTest {
    private val game = XmbItem("g1", "Jogo", kind = ItemKind.Game, isFavorite = false)

    @Test fun optionsListsFavoriteAndCover() {
        val o = Overlay.optionsFor(game)
        assertEquals(listOf(OptionId.ToggleFavorite, OptionId.ChooseEmulator, OptionId.ChooseCover), o.entries.map { it.id })
        assertEquals("Favoritar", o.entries[0].label)
        assertEquals("Desfavoritar", Overlay.optionsFor(game.copy(isFavorite = true)).entries[0].label)
    }

    @Test fun optionsNavigateAndChoose() {
        val o = Overlay.optionsFor(game)
        val down = o.reduce(LauncherAction.Down).overlay!!.reduce(LauncherAction.Down)
        assertEquals(2, (down.overlay as Overlay.Options).focused)
        val chosen = down.overlay!!.reduce(LauncherAction.Confirm)
        assertNull(chosen.overlay)
        assertEquals(OverlayResult.Chosen(game, OptionId.ChooseCover), chosen.result)
    }

    @Test fun backCloses() = assertNull(Overlay.optionsFor(game).reduce(LauncherAction.Back).overlay)

    @Test fun lettersPickJump() {
        val l = Overlay.Letters()
        val r = l.reduce(LauncherAction.Right).overlay!!.reduce(LauncherAction.Right).overlay!!.reduce(LauncherAction.Confirm)
        assertNull(r.overlay)
        assertEquals(OverlayResult.Letter('B'), r.result) // "#", "A", "B"
    }

    @Test fun lettersClampAtEnds() {
        val l = Overlay.Letters()
        assertEquals(0, (l.reduce(LauncherAction.Left).overlay as Overlay.Letters).focused)
    }

    @Test fun gameOptionsIncludeEmulator() =
        assertEquals("Emulador deste jogo", Overlay.optionsFor(game).entries.first { it.id == OptionId.ChooseEmulator }.label)

    @Test fun emulatorPickerListsInstalledPlusDefault() {
        val picker = Overlay.emulatorPicker(
            target = EmulatorTarget.Game("g1", "PS1"),
            choices = listOf(EmulatorOption("duckstation", "DuckStation", installed = true), EmulatorOption("retroarch", "RetroArch", installed = false)),
            current = null,
        )
        assertEquals(listOf("Padrão do sistema", "DuckStation"), picker.entries.map { it.label })
        assertEquals(0, picker.focused)
        val r = picker.reduce(LauncherAction.Down).overlay!!.reduce(LauncherAction.Confirm)
        assertEquals(OverlayResult.EmulatorChosen(EmulatorTarget.Game("g1", "PS1"), "duckstation"), r.result)
    }

    @Test fun emulatorPickerFocusesCurrent() {
        val picker = Overlay.emulatorPicker(
            EmulatorTarget.System("PS1"),
            listOf(EmulatorOption("duckstation", "DuckStation", true), EmulatorOption("retroarch", "RetroArch", true)),
            current = "retroarch",
        )
        assertEquals(2, picker.focused)
    }

    @Test fun choiceNavigatesAndReturnsValue() {
        val c = Overlay.choice("sounds", "Sons", listOf(ChoiceEntry("on", "Ligados"), ChoiceEntry("off", "Desligados")), current = "on")
        assertEquals(0, c.focused)
        val r = c.reduce(LauncherAction.Down).overlay!!.reduce(LauncherAction.Confirm)
        assertEquals(OverlayResult.ChoiceMade("sounds", "off"), r.result)
        assertNull(r.overlay)
    }

    @Test fun choiceFocusesCurrent() =
        assertEquals(1, Overlay.choice("k", "T", listOf(ChoiceEntry("a", "A"), ChoiceEntry("b", "B")), current = "b").focused)
}
