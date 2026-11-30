package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class OverlayTest {
    private val game = XmbItem("g1", "Jogo", kind = ItemKind.Game, isFavorite = false)

    @Test fun optionsListsFavoriteAndCover() {
        val o = Overlay.optionsFor(game)
        assertEquals(listOf(OptionId.ToggleFavorite, OptionId.ChooseCover), o.entries.map { it.id })
        assertEquals("Favoritar", o.entries[0].label)
        assertEquals("Desfavoritar", Overlay.optionsFor(game.copy(isFavorite = true)).entries[0].label)
    }

    @Test fun optionsNavigateAndChoose() {
        val o = Overlay.optionsFor(game)
        val down = o.reduce(LauncherAction.Down)
        assertEquals(1, (down.overlay as Overlay.Options).focused)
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
}
