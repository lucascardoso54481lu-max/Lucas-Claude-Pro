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
        val folder = XmbCatalog.settingItems(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.NotChosen)).first { it.id == XmbCatalog.SETTINGS_ROM_FOLDER }
        assertEquals("Nenhuma pasta escolhida", folder.subtitle)
    }

    @Test fun allCategoriesInOrder() = assertEquals(
        listOf(CategoryId.Users, CategoryId.Games, CategoryId.Systems, CategoryId.Favorites, CategoryId.Recent, CategoryId.Settings, CategoryId.Exit),
        XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok)).map { it.id },
    )

    @Test fun usersCategoryListsProfilesAndCreate() {
        val input = CatalogInput(
            emptyList(), emptyList(), emptyList(), FolderStatus.Ok,
            profiles = listOf(ProfileRow("p0", "Jogador 1", 0, current = true), ProfileRow("p1", "Ana", 3, current = false)),
        )
        val users = XmbCatalog.build(input).first { it.id == CategoryId.Users }
        assertEquals("Usuários", users.title)
        assertEquals(listOf("user-p0", "user-p1", XmbCatalog.USER_NEW), users.items.map { it.id })
        assertEquals("Usuário atual · Start: opções", users.items[0].subtitle)
        assertEquals("Trocar para este usuário", users.items[1].subtitle)
        assertEquals(listOf("avatar-0", "avatar-3", "avatar-new"), users.items.map { it.iconKey })
    }

    @Test fun coverFolderItem() {
        fun sub(s: SettingsSummary) = XmbCatalog.settingItems(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s))
            .first { it.id == XmbCatalog.SETTINGS_COVER_FOLDER }.subtitle
        assertEquals("Pasta Download (padrão)", sub(SettingsSummary()))
        assertEquals("Pasta: Capas", sub(SettingsSummary(coverFolderName = "Capas")))
    }

    @Test fun xmbStartsOnGamesEvenWithUsersFirst() {
        val state = XmbState(XmbCatalog.build(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok)))
        assertEquals(CategoryId.Games, state.currentCategory?.id)
    }

    // O padrão de cada console é escolhido no Gerenciador de Emuladores; o item antigo "Emuladores" saiu.
    @Test fun settingsUseManagerInsteadOfEmulatorsEntry() {
        val items = XmbCatalog.settingItems(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok))
        assertTrue(items.none { it.id == XmbCatalog.SETTINGS_EMULATORS })
        assertTrue(items.any { it.id == XmbCatalog.SETTINGS_MANAGER })
    }

    // Organização como na XMB: Configurações mostra grupos; cada grupo abre suas opções.
    @Test fun settingsCategoryShowsGroups() {
        val input = CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok)
        val groups = XmbCatalog.build(input).first { it.id == CategoryId.Settings }.items
        assertEquals(
            listOf("Configurações do Sistema", "Configurações de Tema", "Configurações de Controle", "Configurações de Jogo", "Data, Hora e Clima"),
            groups.map { it.title },
        )
        assertTrue(groups.all { it.id.startsWith(XmbCatalog.GROUP_PREFIX) && it.iconKey != null })
        assertEquals(XmbCatalog.SETTINGS_ROM_FOLDER, XmbCatalog.groupItems(groups.first().id, input).first().id)
    }

    @Test fun everySettingIsInExactlyOneGroup() {
        val input = CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = SettingsSummary(showCovers = true))
        val groups = XmbCatalog.build(input).first { it.id == CategoryId.Settings }.items
        val inGroups = groups.flatMap { g -> XmbCatalog.groupItems(g.id, input).map { it.id } }
        val all = XmbCatalog.settingItems(input).map { it.id }
        assertEquals(all.sorted(), inGroups.sorted())
        assertEquals(inGroups.size, inGroups.toSet().size)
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
        fun items(covers: Boolean) = XmbCatalog.settingItems(
            CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = SettingsSummary(showCovers = covers)),
        ).associateBy { it.id }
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
        val items = XmbCatalog.settingItems(input).associateBy { it.id }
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
        fun items(s: SettingsSummary) = XmbCatalog.settingItems(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s)).associateBy { it.id }
        assertEquals("Automático (pelo console)", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_ANALOG).subtitle)
        assertEquals("Analógico = Setinha", items(SettingsSummary(analogGlobal = "Dpad")).getValue(XmbCatalog.SETTINGS_ANALOG).subtitle)
        assertEquals("8 direções", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_ANALOG_DIAGONALS).subtitle)
        assertEquals("4 direções", items(SettingsSummary(analogEightWay = false)).getValue(XmbCatalog.SETTINGS_ANALOG_DIAGONALS).subtitle)
        assertTrue(XmbCatalog.SETTINGS_ANALOG_SYSTEM in items(SettingsSummary()))
    }

    @Test fun waveItemsShowSpeedAndPause() {
        fun items(s: SettingsSummary) = XmbCatalog.settingItems(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s)).associateBy { it.id }
        assertEquals("1,30x · Normal", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_WAVE_SPEED).subtitle)
        assertEquals("0,40x · Muito lento", items(SettingsSummary(waveSpeed = 0.4f)).getValue(XmbCatalog.SETTINGS_WAVE_SPEED).subtitle)
        assertEquals("Desligado", items(SettingsSummary()).getValue(XmbCatalog.SETTINGS_WAVE_PAUSE).subtitle)
    }

    @Test fun weatherItemShowsSource() {
        fun sub(s: SettingsSummary) = XmbCatalog.settingItems(CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = s)).first { it.id == XmbCatalog.SETTINGS_WEATHER }.subtitle
        assertEquals("Pela localização aproximada", sub(SettingsSummary(weatherMode = "Location")))
        assertEquals("Cidade: Campinas", sub(SettingsSummary(weatherMode = "City", weatherCity = "Campinas")))
        assertEquals("Desligado", sub(SettingsSummary(weatherMode = "Off")))
    }

    @Test fun downloadsItemShowsAccess() {
        fun item(access: Boolean) = XmbCatalog.settingItems(
            CatalogInput(emptyList(), emptyList(), emptyList(), FolderStatus.Ok, settings = SettingsSummary(downloadsAccess = access)),
        ).first { it.id == XmbCatalog.SETTINGS_DOWNLOADS }
        assertEquals("Ligado: jogos baixados aparecem sozinhos", item(true).subtitle)
        assertEquals("Desligado. Toque para dar acesso aos arquivos", item(false).subtitle)
    }
}
