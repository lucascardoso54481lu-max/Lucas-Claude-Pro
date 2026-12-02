package com.lucas.lpps3.feature.library.data

import com.lucas.lpps3.feature.library.domain.GameSystem
import org.junit.Assert.assertEquals
import org.junit.Test

class ProfileOverlayTest {
    private fun g(uri: String, fav: Boolean = false, last: Long? = null, play: Long = 0) =
        GameEntity(uri, GameSystem.SNES, "$uri.sfc", uri, uri, 1, 1, favorite = fav, lastPlayedAt = last, playTimeMs = play)

    @Test fun otherProfileSeesOnlyItsOwnData() {
        // O primeiro perfil favoritou "a" e jogou "b"; o perfil novo só jogou "c".
        val games = listOf(g("a", fav = true), g("b", last = 10, play = 5), g("c"))
        val mine = listOf(ProfileGameData("p1", "c", favorite = true, playTimeMs = 99, lastPlayedAt = 20))
        val view = ProfileOverlay.apply(games, mine)
        assertEquals(listOf(false, false, true), view.map { it.favorite })
        assertEquals(listOf(null, null, 20L), view.map { it.lastPlayedAt })
        assertEquals(listOf(0L, 0L, 99L), view.map { it.playTimeMs })
    }

    @Test fun favoritesAndRecentFromTheView() {
        val view = listOf(g("b", fav = true, last = 5), g("a", fav = true), g("c", last = 9))
        assertEquals(listOf("a", "b"), ProfileOverlay.favorites(view).map { it.uri })
        assertEquals(listOf("c", "b"), ProfileOverlay.recent(view).map { it.uri })
    }
}
