package com.lucas.lpps3.ui.xmb

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class XmbCatalogExtrasTest {
    private fun game(t: String, play: Long, added: Long) = CatalogGame(t, t, "$t.rom", "SNES", "SNES", false, t.lowercase(), playTimeMs = play, addedAt = added)

    private val input = CatalogInput(
        games = listOf(game("Alpha", 10, 3), game("Beta", 500, 1), game("Gama", 0, 9)),
        favorites = emptyList(), recent = emptyList(), folder = FolderStatus.Ok,
    )

    @Test fun sortOrders() {
        fun titles(sort: String) = XmbCatalog.sorted(input.copy(settings = SettingsSummary(gameSort = sort))).games.map { it.title }
        assertEquals(listOf("Alpha", "Beta", "Gama"), titles("Name"))
        assertEquals(listOf("Beta", "Alpha", "Gama"), titles("MostPlayed"))
        assertEquals(listOf("Gama", "Alpha", "Beta"), titles("Newest"))
    }

    @Test fun photosCategory_emptyHint_andItems() {
        val empty = XmbCatalog.build(input).first { it.id == CategoryId.Photos }
        assertEquals(1, empty.items.size)
        val full = XmbCatalog.build(input.copy(photos = listOf(PhotoRow("content://p/1", "Alpha", 0L)))).first { it.id == CategoryId.Photos }
        assertEquals(XmbCatalog.PHOTO_PREFIX + "content://p/1", full.items.single().id)
    }

    @Test fun currentUserHasStats() {
        val users = XmbCatalog.build(input.copy(profiles = listOf(ProfileRow("p0", "Ana", 0, true)))).first { it.id == CategoryId.Users }
        assertTrue(users.items.any { it.id == XmbCatalog.USER_STATS_PREFIX + "p0" })
        assertTrue(users.items.first().subtitle!!.contains("jogados em 2 jogos"))
    }

    @Test fun newSettingsInGroups() {
        val ids = listOf("system", "theme", "game").flatMap { XmbCatalog.groupItems(XmbCatalog.GROUP_PREFIX + it, input) }.map { it.id }
        listOf(
            XmbCatalog.SETTINGS_SORT, XmbCatalog.SETTINGS_FILTERS, XmbCatalog.SETTINGS_RESUME, XmbCatalog.SETTINGS_BATTERY,
            XmbCatalog.SETTINGS_SAVES_EXPORT, XmbCatalog.SETTINGS_SAVES_IMPORT,
        ).forEach { assertTrue(it, it in ids) }
    }
}
