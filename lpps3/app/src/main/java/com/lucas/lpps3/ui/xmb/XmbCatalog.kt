package com.lucas.lpps3.ui.xmb

enum class FolderStatus { NotChosen, Ok, PermissionLost }

/** Um jogo como a tela precisa dele (sem depender do Room). */
data class CatalogGame(
    val uri: String,
    val title: String,
    val fileName: String,
    val systemId: String,
    val systemName: String,
    val favorite: Boolean,
    val coverUri: String?,
    val sortTitle: String = title.lowercase(),
)

/** Emulador atual de um sistema (para a lista em Configurações). */
data class SystemEmulatorInfo(val systemId: String, val systemName: String, val currentName: String?)

data class EmulatorChoices(val options: List<EmulatorOption>, val current: String?)

data class CatalogInput(
    val games: List<CatalogGame>,
    val favorites: List<CatalogGame>,
    val recent: List<CatalogGame>,
    val folder: FolderStatus,
)

/** Monta as categorias da tela em cruz a partir da biblioteca. */
object XmbCatalog {
    const val SETTINGS_ROM_FOLDER = "settings-rom-folder"
    const val SETTINGS_RESCAN = "settings-rescan"
    const val SETTINGS_EMULATORS = "settings-emulators"
    const val EMULATOR_PREFIX = "emu-"
    const val SETTINGS_CONTROLLER_TEST = "settings-controller-test"
    const val SETTINGS_REMAP = "settings-remap"
    const val EXIT_CONSOLE = "exit-console"
    const val SYSTEM_PREFIX = "sys-"

    fun build(input: CatalogInput): List<XmbCategory> {
        val systems = input.games.groupBy { it.systemId }
            .map { (id, games) ->
                XmbItem(
                    id = SYSTEM_PREFIX + id,
                    title = games.first().systemName,
                    subtitle = if (games.size == 1) "1 jogo" else "${games.size} jogos",
                    kind = ItemKind.System,
                )
            }
            .sortedBy { it.title.lowercase() }

        return listOf(
            XmbCategory(CategoryId.Games, "Jogos", input.games.map(::gameItem)),
            XmbCategory(CategoryId.Systems, "Sistemas", systems),
            XmbCategory(CategoryId.Favorites, "Favoritos", input.favorites.map(::gameItem)),
            XmbCategory(CategoryId.Recent, "Recentes", input.recent.map(::gameItem)),
            XmbCategory(CategoryId.Settings, "Configurações", settings(input.folder)),
            XmbCategory(
                CategoryId.Exit,
                "Sair",
                listOf(XmbItem(EXIT_CONSOLE, "Sair do modo console", "Volta para a tela inicial do celular")),
            ),
        )
    }

    fun emulatorSystems(infos: List<SystemEmulatorInfo>): List<XmbItem> = infos.map {
        XmbItem(
            id = EMULATOR_PREFIX + it.systemId,
            title = it.systemName,
            subtitle = it.currentName ?: "Nenhum emulador instalado",
            kind = ItemKind.Setting,
        )
    }

    fun gameItem(game: CatalogGame) = XmbItem(
        id = game.uri,
        title = game.title,
        subtitle = game.systemName,
        coverUri = game.coverUri,
        kind = ItemKind.Game,
        isFavorite = game.favorite,
        sortKey = game.sortTitle,
    )

    private fun settings(folder: FolderStatus) = listOf(
        XmbItem(
            SETTINGS_ROM_FOLDER,
            "Pasta de ROMs",
            when (folder) {
                FolderStatus.NotChosen -> "Nenhuma pasta escolhida"
                FolderStatus.Ok -> "Pasta escolhida. Toque para trocar"
                FolderStatus.PermissionLost -> "Sem acesso à pasta. Escolha de novo"
            },
            kind = ItemKind.Setting,
        ),
        XmbItem(SETTINGS_RESCAN, "Procurar jogos agora", "Lê a pasta LPPS3 de novo", kind = ItemKind.Setting),
        XmbItem(SETTINGS_EMULATORS, "Emuladores", "Escolha o emulador de cada sistema", kind = ItemKind.Setting),
        XmbItem(SETTINGS_CONTROLLER_TEST, "Testar controle", "Veja o que cada botão manda", kind = ItemKind.Setting),
        XmbItem(SETTINGS_REMAP, "Remapear botões", "Escolha o botão de cada ação", kind = ItemKind.Setting),
    )
}
