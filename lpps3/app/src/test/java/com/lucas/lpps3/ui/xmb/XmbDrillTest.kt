package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class XmbDrillTest {
    private fun games(vararg titles: String) = titles.mapIndexed { i, t -> XmbItem("g$i", t, kind = ItemKind.Game) }

    private val state = XmbState(
        listOf(
            XmbCategory(CategoryId.Games, "Jogos", games("Alfa", "Bravo", "Charlie", "Delta", "Eco")),
            XmbCategory(CategoryId.Systems, "Sistemas", listOf(XmbItem("sys-NES", "NES", kind = ItemKind.System))),
        ),
    )

    @Test fun drillDownIntoSystem() {
        val s = state.selectCategory(1).drillDown(SubList("sys-NES", "NES", games("Um", "Dois")))
        assertEquals("Um", s.focusedItem?.title)
        val r = s.reduce(LauncherAction.Down)
        assertEquals("Dois", r.state.focusedItem?.title)
        assertEquals(XmbEffect.Activate(CategoryId.Systems, r.state.focusedItem!!), r.state.reduce(LauncherAction.Confirm).effect)
    }

    @Test fun backDrillsUp() {
        val s = state.selectCategory(1).drillDown(SubList("sys-NES", "NES", games("Um", "Dois")))
        val r = s.reduce(LauncherAction.Down).state.reduce(LauncherAction.Back)
        assertNull(r.state.subList)
        assertEquals("NES", r.state.focusedItem?.title)
        assertEquals(XmbEffect.Moved(MoveKind.Item), r.effect)
    }

    @Test fun sideMovesLeaveSubList() {
        val s = state.selectCategory(1).drillDown(SubList("sys-NES", "NES", games("Um")))
        val r = s.reduce(LauncherAction.Left)
        assertNull(r.state.subList)
        assertEquals(0, r.state.categoryIndex)
    }

    @Test fun letterJumpGoesToFirstMatch() {
        assertEquals("Charlie", state.jumpToLetter('C').state.focusedItem?.title)
        assertEquals("Delta", state.jumpToLetter('D').state.focusedItem?.title)
    }

    @Test fun letterJumpWithoutMatchGoesToNextLetter() =
        assertEquals("Eco", state.jumpToLetter('E').state.focusedItem?.title).also {
            assertEquals("Eco", state.jumpToLetter('E').state.focusedItem?.title)
        }

    @Test fun letterJumpPastEndGoesToLast() = assertEquals("Eco", state.jumpToLetter('Z').state.focusedItem?.title)

    @Test fun optionsOnGameEmitsOptions() {
        val r = state.reduce(LauncherAction.Options)
        assertEquals(XmbEffect.Options(state.focusedItem!!), r.effect)
    }

    @Test fun optionsOnSystem_noEffect() = assertNull(state.selectCategory(1).reduce(LauncherAction.Options).effect)

    @Test fun searchEmitsSearch() = assertEquals(XmbEffect.Search, state.reduce(LauncherAction.Search).effect)

    // Revisão da etapa 4, item 3: o salto usa a mesma chave da ordenação (sem artigo).
    @Test fun letterJumpUsesSortKey() {
        val items = listOf(
            XmbItem("a", "Aladdin", kind = ItemKind.Game, sortKey = "aladdin"),
            XmbItem("l", "The Legend", kind = ItemKind.Game, sortKey = "legend"),
            XmbItem("m", "Mario", kind = ItemKind.Game, sortKey = "mario"),
        )
        val s = XmbState(listOf(XmbCategory(CategoryId.Games, "Jogos", items)))
        assertEquals("Mario", s.jumpToLetter('M').state.focusedItem?.title)
    }
}
