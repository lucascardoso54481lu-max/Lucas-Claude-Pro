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

    // O padrão de cada console é escolhido no Gerenciador de Emuladores; o item antigo "Emuladores" saiu.
    @Test fun settingsUseManagerInsteadOfEmulatorsEntry() {
        val items = XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok)).first { it.id == CategoryId.Settings }.items
        assertTrue(items.none { it.id == XmbCatalog.SETTINGS_EMULATORS })
        assertTrue(items.first().id == XmbCatalog.SETTINGS_MANAGER)
    }

    @Test fun settingsListsEmulatorsPerSystem() {
        val items = XmbCatalog.emulatorSystems(
            listOf(SystemEmulatorInfo("PS1", "PlayStation", "DuckStation"), SystemEmulatorInfo("NDS", "Nintendo DS", null)),
        )
        assertEquals(listOf("emu-PS1", "emu-NDS"), items.map { it.id })
        assertEquals("DuckStation", items[0].subtitle)
        assertEquals("Nenhum emulador instalado", items[1].subtitle)
    }

    @Test fun discsModeHidesCoverSearch() {
        fun items(covers: Boolean) = XmbCatalog.build(
            CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = SettingsSummary(showCovers = covers)),
        ).first { it.id == CategoryId.Settings }.items.associateBy { it.id }
        assertEquals("Discos", items(false).getValue(XmbCatalog.SETTINGS_GAME_IMAGE).subtitle)
        assertTrue(XmbCatalog.SETTINGS_COVERS !in items(false))
        assertEquals("Capas", items(true).getValue(XmbCatalog.SETTINGS_GAME_IMAGE).subtitle)
        assertTrue(XmbCatalog.SETTINGS_COVERS in items(true))
    }

    @Test fun settingsShowCurrentValues() {
        val input = CatalogInput(
            emptyList(), emptyList(), emptyList(), FolderStatus.Ok,
            settings = SettingsSummary(colorLabel = "Roxo", sounds = false, music = true, bootStyle = "Short", bootVolume = 40, pressAnyButton = true, deadzonePercent = 25, gameModeDnd = false),
        )
        val items = XmbCatalog.build(input).first { it.id == CategoryId.Settings }.items.associateBy { it.id }
        assertEquals("Roxo", items.getValue(XmbCatalog.SETTINGS_COLOR).subtitle)
        assertEquals("Desligados", items.getValue(XmbCatalog.SETTINGS_SOUNDS).subtitle)
        assertEquals("Ligada", items.getValue(XmbCatalog.SETTINGS_MUSIC).subtitle)
        assertEquals("Curta (~2 s)", items.getValue(XmbCatalog.SETTINGS_BOOT).subtitle)
        assertEquals("40%", items.getValue(XmbCatalog.SETTINGS_BOOT_VOLUME).subtitle)
        assertEquals("Ligada", items.getValue(XmbCatalog.SETTINGS_PRESS_ANY).subtitle)
        assertEquals("25% · na launcher e nos jogos", items.getValue(XmbCatalog.SETTINGS_DEADZONE).subtitle)
        assertEquals("Desligado", items.getValue(XmbCatalog.SETTINGS_DND).subtitle)
        listOf(XmbCatalog.SETTINGS_HOME, XmbCatalog.SETTINGS_MIUI, XmbCatalog.SETTINGS_BACKUP, XmbCatalog.SETTINGS_RESTORE)
            .forEach { assertTrue(it in items) }
    }

    @Test fun analogItemsShowCurrentValues() {
        fun items(s: SettingsSummary) = XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s))
            .first { it.id == CategoryId.Settings }.items.associateBy { it.id }
        assertEquals("Automático (pelo console)", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_ANALOG).subtitle)
        assertEquals("Analógico = Setinha", items(SettingsSummary(analogGlobal = "Dpad")).getValue(XmbCatalog.SETTINGS_ANALOG).subtitle)
        assertEquals("8 direções", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_ANALOG_DIAGONALS).subtitle)
        assertEquals("4 direções", items(SettingsSummary(analogEightWay = false)).getValue(XmbCatalog.SETTINGS_ANALOG_DIAGONALS).subtitle)
        assertTrue(XmbCatalog.SETTINGS_ANALOG_SYSTEM in items(SettingsSummary()))
    }

    @Test fun waveItemsShowSpeedAndPause() {
        fun items(s: SettingsSummary) = XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s))
            .first { it.id == CategoryId.Settings }.items.associateBy { it.id }
        assertEquals("1,30x · Normal", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_WAVE_SPEED).subtitle)
        assertEquals("0,40x · Muito lento", items(SettingsSummary(waveSpeed = 0.4f)).getValue(XmbCatalog.SETTINGS_WAVE_SPEED).subtitle)
        assertEquals("Desligado", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_WAVE_PAUSE).subtitle)
    }

    @Test fun weatherItemShowsSource() {
        fun sub(s: SettingsSummary) = XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s))
            .first { it.id == CategoryId.Settings }.items.first { it.id == XmbCatalog.SETTINGS_WEATHER }.subtitle
        assertEquals("Pela localização aproximada", sub(SettingsSummary(weatherMode = "Location")))
        assertEquals("Cidade: Campinas", sub(SettingsSummary(weatherMode = "City", weatherCity = "Campinas")))
        assertEquals("Desligado", sub(SettingsSummary(weatherMode = "Off")))
    }

    @Test fun downloadsItemShowsAccess() {
        fun item(access: Boolean) = XmbCatalog.build(
            CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = SettingsSummary(downloadsAccess = access)),
        ).first { it.id == CategoryId.Settings }.items.first { it.id == XmbCatalog.SETTINGS_DOWNLOADS }
        assertEquals("Ligado: jogos baixados aparecem sozinhos", item(true).subtitle)
        assertEquals("Desligado. Toque para dar acesso aos arquivos", item(false).subtitle)
    }
}
