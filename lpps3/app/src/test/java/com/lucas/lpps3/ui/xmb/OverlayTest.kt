package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class OverlayTest {
    private val game = XmbItem("g1", "Jogo", kind = ItemKind.Game, isFavorite = false)

    @Test fun optionsListsFavoriteAndCover() {
        val o = Overlay.optionsFor(game)
        assertEquals(listOf(OptionId.ToggleFavorite, OptionId.CycleAnalog, OptionId.ChooseEmulator, OptionId.ChooseCover), o.entries.map { it.id })
        assertEquals("Favoritar", o.entries[0].label)
        assertEquals("Desfavoritar", Overlay.optionsFor(game.copy(isFavorite = true)).entries[0].label)
    }

    @Test fun optionsNavigateAndChoose() {
        val o = Overlay.optionsFor(game)
        val down = o.reduce(LauncherAction.Down).overlay!!.reduce(LauncherAction.Down).overlay!!.reduce(LauncherAction.Down)
        assertEquals(3, (down.overlay as Overlay.Options).focused)
        val chosen = down.overlay!!.reduce(LauncherAction.Confirm)
        assertNull(chosen.overlay)
        assertEquals(OverlayResult.Chosen(game, OptionId.ChooseCover), chosen.result)
    }

    @Test fun analogEntryStaysOpenOnConfirmAndY() {
        val o = Overlay.optionsFor(game).reduce(LauncherAction.Down).overlay!!
        val confirm = o.reduce(LauncherAction.Confirm)
        assertEquals(o, confirm.overlay)
        assertEquals(OverlayResult.Chosen(game, OptionId.CycleAnalog), confirm.result)
        assertEquals(OverlayResult.Chosen(game, OptionId.CycleAnalog), Overlay.optionsFor(game).reduce(LauncherAction.Voice).result)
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

    @Test fun sliderStepsClampsRestoresAndCancels() {
        var s: Overlay = Overlay.Slider("k", "Velocidade", value = 1.3f, min = 0.25f, max = 2.0f, step = 0.05f, default = 1.3f, original = 1.3f)
        s = s.reduce(LauncherAction.Right).overlay!!
        assertEquals(1.35f, (s as Overlay.Slider).value, 0.0001f)
        repeat(40) { s = s.reduce(LauncherAction.Right).overlay!! }
        assertEquals(2.0f, (s as Overlay.Slider).value, 0.0001f)
        repeat(60) { s = s.reduce(LauncherAction.Left).overlay!! }
        assertEquals(0.25f, (s as Overlay.Slider).value, 0.0001f)
        s = s.reduce(LauncherAction.Options).overlay!!
        assertEquals(1.3f, (s as Overlay.Slider).value, 0.0001f)
        s = s.reduce(LauncherAction.Left).overlay!!
        val saved = s.reduce(LauncherAction.Confirm)
        assertNull(saved.overlay)
        assertEquals(OverlayResult.ChoiceMade("k", "1.25"), saved.result)
        val cancel = s.reduce(LauncherAction.Back)
        assertNull(cancel.overlay)
        assertEquals(OverlayResult.ChoiceMade("k", "1.30"), cancel.result)
    }
}
