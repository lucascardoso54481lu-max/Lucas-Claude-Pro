package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class XmbStateTest {
    private fun items(n: Int) = (0 until n).map { XmbItem("i$it", "Item $it") }

    private val state = XmbState(
        listOf(
            XmbCategory(CategoryId.Games, "Jogos", items(5)),
            XmbCategory(CategoryId.Systems, "Sistemas", items(3)),
            XmbCategory(CategoryId.Favorites, "Favoritos", emptyList()),
        ),
    )

    @Test fun rightMovesCategory_effectMoved() {
        val r = state.reduce(LauncherAction.Right)
        assertEquals(1, r.state.categoryIndex)
        assertEquals(XmbEffect.Moved(MoveKind.Category), r.effect)
    }

    @Test fun rightAtLast_staysNoEffect() {
        val last = state.selectCategory(2)
        val r = last.reduce(LauncherAction.Right)
        assertEquals(2, r.state.categoryIndex)
        assertNull(r.effect)
    }

    @Test fun r1ActsLikeRight() = assertEquals(1, state.reduce(LauncherAction.NextCategory).state.categoryIndex)

    @Test fun l1AtFirst_stays() = assertEquals(0, state.reduce(LauncherAction.PrevCategory).state.categoryIndex)

    @Test fun downMovesItem() {
        val r = state.reduce(LauncherAction.Down)
        assertEquals(1, r.state.focusedIndex)
        assertEquals(XmbEffect.Moved(MoveKind.Item), r.effect)
    }

    @Test fun downAtLast_stays() {
        val atLast = state.focusItem(4)
        val r = atLast.reduce(LauncherAction.Down)
        assertEquals(4, r.state.focusedIndex)
        assertNull(r.effect)
    }

    @Test fun focusRememberedPerCategory() {
        val s = state.reduce(LauncherAction.Down).state.reduce(LauncherAction.Down).state
            .reduce(LauncherAction.Right).state
        assertEquals(0, s.focusedIndex)
        assertEquals(2, s.reduce(LauncherAction.Left).state.focusedIndex)
    }

    @Test fun confirmActivatesFocused() {
        val r = state.focusItem(3).reduce(LauncherAction.Confirm)
        assertEquals(XmbEffect.Activate(CategoryId.Games, XmbItem("i3", "Item 3")), r.effect)
    }

    @Test fun emptyCategory_confirmNoEffect_downNoCrash() {
        val empty = state.selectCategory(2)
        assertNull(empty.focusedItem)
        assertNull(empty.reduce(LauncherAction.Confirm).effect)
        assertNull(empty.reduce(LauncherAction.Down).effect)
        assertNull(empty.reduce(LauncherAction.Up).effect)
    }

    // ◯/B no nível principal abre o assistente (dentro de sub-listas continua sendo "Voltar").
    @Test fun backAtTopLevelOpensAssistant() {
        val r = state.focusItem(3).reduce(LauncherAction.Back)
        assertEquals(3, r.state.focusedIndex)
        assertEquals(XmbEffect.OpenAssistant, r.effect)
    }

    // □/X favorita o jogo focado direto, sem abrir o menu do Start.
    @Test fun squareTogglesFavoriteOfFocusedGame() {
        val game = XmbItem("g1", "Jogo", kind = ItemKind.Game)
        val s = XmbState(listOf(XmbCategory(CategoryId.Games, "Jogos", listOf(game))))
        assertEquals(XmbEffect.ToggleFavorite(game), s.reduce(LauncherAction.Favorite).effect)
    }

    @Test fun squareOnNonGameDoesNothing() = assertNull(state.reduce(LauncherAction.Favorite).effect)

    @Test fun focusItemClamps() = assertEquals(4, state.focusItem(99).focusedIndex)
}
