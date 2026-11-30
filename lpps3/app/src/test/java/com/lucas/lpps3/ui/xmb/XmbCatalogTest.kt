package com.lucas.lpps3.ui.xmb

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class XmbCatalogTest {
    private val game = CatalogGame("u1", "Aventura", "Aventura (USA).sfc", "SNES", "Super Nintendo", favorite = true, coverUri = "c1")

    @Test fun systemsOnlyWithGames() {
        val cats = XmbCatalog.build(CatalogInput(games = listOf(game), favorites = listOf(game), recent = emptyList(), folder = FolderStatus.Ok))
        val systems = cats.first { it.id == CategoryId.Systems }.items
        assertEquals(listOf("sys-SNES"), systems.map { it.id })
        assertEquals("1 jogo", systems[0].subtitle)
    }

    @Test fun gameItemsCarryCoverAndFavorite() {
        val cats = XmbCatalog.build(CatalogInput(listOf(game), listOf(game), emptyList(), FolderStatus.Ok))
        val item = cats.first { it.id == CategoryId.Games }.items.single()
        assertEquals("c1", item.coverUri)
        assertTrue(item.isFavorite)
        assertEquals(ItemKind.Game, item.kind)
        assertEquals("Super Nintendo", item.subtitle)
    }

    @Test fun folderNotChosenShowsHint() {
        val cats = XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.NotChosen))
        val folder = cats.first { it.id == CategoryId.Settings }.items.first { it.id == XmbCatalog.SETTINGS_ROM_FOLDER }
        assertEquals("Nenhuma pasta escolhida", folder.subtitle)
    }

    @Test fun allCategoriesInOrder() = assertEquals(
        listOf(CategoryId.Games, CategoryId.Systems, CategoryId.Favorites, CategoryId.Recent, CategoryId.Settings, CategoryId.Exit),
        XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok)).map { it.id },
    )

    @Test fun settingsHasEmulatorsEntry() {
        val cats = XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok))
        assertTrue(cats.first { it.id == CategoryId.Settings }.items.any { it.id == XmbCatalog.SETTINGS_EMULATORS })
    }

    @Test fun settingsListsEmulatorsPerSystem() {
        val items = XmbCatalog.emulatorSystems(
            listOf(SystemEmulatorInfo("PS1", "PlayStation", "DuckStation"), SystemEmulatorInfo("NDS", "Nintendo DS", null)),
        )
        assertEquals(listOf("emu-PS1", "emu-NDS"), items.map { it.id })
        assertEquals("DuckStation", items[0].subtitle)
        assertEquals("Nenhum emulador instalado", items[1].subtitle)
    }
}
