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

/** Valores atuais das configurações, para os subtítulos. */
data class SettingsSummary(
    val colorKey: String = "Auto",
    val colorLabel: String = "Automática",
    val sounds: Boolean = true,
    val music: Boolean = true,
    val showCovers: Boolean = true,
    /** Nome da pasta de capas escolhida (null = pasta Download). */
    val coverFolderName: String? = null,
    /** "Acesso a todos os arquivos" liberado: a pasta Download também é lida. */
    val downloadsAccess: Boolean = false,
    /** Nome de WeatherMode: Location, City ou Off. */
    val weatherMode: String = "Location",
    val weatherCity: String = "",
    /** Nome de AnalogMode, ou null = automático pelo console. */
    val analogGlobal: String? = null,
    val analogEightWay: Boolean = true,
    val waveSpeed: Float = 1.3f,
    val wavesPaused: Boolean = false,
    /** Nome de BootStyle: Full, Short ou Off. */
    val bootStyle: String = "Full",
    val bootVolume: Int = 70,
    val pressAnyButton: Boolean = false,
    val deadzonePercent: Int = 25,
    val gameModeDnd: Boolean = false,
    val fastForwardSpeed: Int = 2,
)

data class CatalogInput(
    val games: List<CatalogGame>,
    val favorites: List<CatalogGame>,
    val recent: List<CatalogGame>,
    val folder: FolderStatus,
    val settings: SettingsSummary = SettingsSummary(),
    /** Perfis de usuário (vazio = só o primeiro). */
    val profiles: List<ProfileRow> = emptyList(),
)

/** Um perfil na categoria Usuários. [avatar] = 0..7. */
data class ProfileRow(val id: String, val name: String, val avatar: Int, val current: Boolean)

/** Monta as categorias da tela em cruz a partir da biblioteca. */
object XmbCatalog {
    const val SETTINGS_ROM_FOLDER = "settings-rom-folder"
    const val SETTINGS_RESCAN = "settings-rescan"
    const val SETTINGS_DOWNLOADS = "settings-downloads"
    const val SETTINGS_SCAN_LOG = "settings-scan-log"
    const val SETTINGS_WEATHER = "settings-weather"
    const val SETTINGS_WAVE_SPEED = "settings-wave-speed"
    const val SETTINGS_WAVE_PAUSE = "settings-wave-pause"
    const val SETTINGS_ANALOG = "settings-analog"
    const val SETTINGS_ANALOG_SYSTEM = "settings-analog-system"
    /** Prefixo da escolha de um console: "analog-sys:NDS". */
    const val ANALOG_SYSTEM_PREFIX = "analog-sys:"
    const val SETTINGS_ANALOG_DIAGONALS = "settings-analog-diagonals"
    /** Valor = nome da cidade (vem da caixa de texto, não de uma escolha). */
    const val SETTINGS_WEATHER_CITY = "settings-weather-city"
    const val SETTINGS_COVERS = "settings-covers"
    const val SETTINGS_GAME_IMAGE = "settings-game-image"
    const val SETTINGS_COVER_FOLDER = "settings-cover-folder"
    const val SETTINGS_EMULATORS = "settings-emulators"
    const val SETTINGS_MANAGER = "settings-manager"
    const val SETTINGS_SELF_UPDATE = "settings-self-update"
    const val EMULATOR_PREFIX = "emu-"
    const val SETTINGS_COLOR = "settings-color"
    const val SETTINGS_SOUNDS = "settings-sounds"
    const val SETTINGS_MUSIC = "settings-music"
    const val SETTINGS_BOOT = "settings-boot"
    const val SETTINGS_BOOT_VOLUME = "settings-boot-volume"
    const val SETTINGS_PRESS_ANY = "settings-press-any"
    const val SETTINGS_DND = "settings-dnd"
    const val SETTINGS_DEADZONE = "settings-deadzone"
    const val SETTINGS_FAST_FORWARD = "settings-fast-forward"
    const val SETTINGS_HOME = "settings-home"
    const val SETTINGS_MIUI = "settings-miui"
    const val SETTINGS_BACKUP = "settings-backup"
    const val SETTINGS_RESTORE = "settings-restore"
    const val SETTINGS_CONTROLLER_TEST = "settings-controller-test"
    const val SETTINGS_REMAP = "settings-remap"
    const val EXIT_CONSOLE = "exit-console"
    const val SYSTEM_PREFIX = "sys-"
    const val USER_PREFIX = "user-"
    const val USER_NEW = "user-new"
    const val USER_ACTIONS_PREFIX = "user-actions:"
    const val USER_AVATAR_PREFIX = "user-avatar:"
    const val USER_DELETE_PREFIX = "user-delete:"

    private fun users(input: CatalogInput): List<XmbItem> {
        val rows = input.profiles.ifEmpty { listOf(ProfileRow("p0", "Jogador 1", 0, current = true)) }
        return rows.map { p ->
            XmbItem(
                USER_PREFIX + p.id,
                p.name,
                if (p.current) "Usuário atual · Start: opções" else "Trocar para este usuário",
                kind = ItemKind.Setting,
                iconKey = "avatar-${p.avatar}",
            )
        } + XmbItem(USER_NEW, "Criar novo usuário", "Cada usuário tem favoritos, saves e configurações próprios", kind = ItemKind.Setting, iconKey = "avatar-new")
    }

    val coverFolderChoices = listOf(ChoiceEntry("pick", "Escolher uma pasta (JPG, PNG, WEBP, GIF, BMP, HEIC)"), ChoiceEntry("download", "Usar a pasta Download"))

    val avatarChoices = listOf("Estrela", "Controle", "Disco", "Cubo", "Cartucho", "Quadro", "Relógio", "Engrenagem")
        .mapIndexed { i, name -> ChoiceEntry(i.toString(), "Avatar ${i + 1}: $name") }
    const val GROUP_PREFIX = "settings-group-"
    const val SETTINGS_DATE_TIME = "settings-date-time"

    /** Grupos de Configurações, como na XMB: ícone, título, descrição e os itens de cada um. */
    private class Group(val key: String, val title: String, val subtitle: String, val ids: List<String>)

    private val groups = listOf(
        Group(
            "system", "Configurações do Sistema", "Pastas de jogos, capas, atualização, backup e permissões",
            listOf(
                SETTINGS_ROM_FOLDER, SETTINGS_DOWNLOADS, SETTINGS_RESCAN, SETTINGS_SCAN_LOG, SETTINGS_GAME_IMAGE, SETTINGS_COVER_FOLDER, SETTINGS_COVERS,
                SETTINGS_SELF_UPDATE, SETTINGS_HOME, SETTINGS_MIUI, SETTINGS_BACKUP, SETTINGS_RESTORE,
            ),
        ),
        Group(
            "theme", "Configurações de Tema", "Cor, ondas, abertura, sons e música",
            listOf(SETTINGS_COLOR, SETTINGS_WAVE_SPEED, SETTINGS_WAVE_PAUSE, SETTINGS_BOOT, SETTINGS_BOOT_VOLUME, SETTINGS_PRESS_ANY, SETTINGS_SOUNDS, SETTINGS_MUSIC),
        ),
        Group(
            "controller", "Configurações de Controle", "Analógico, zona morta, teste e botões",
            listOf(SETTINGS_ANALOG, SETTINGS_ANALOG_SYSTEM, SETTINGS_ANALOG_DIAGONALS, SETTINGS_DEADZONE, SETTINGS_CONTROLLER_TEST, SETTINGS_REMAP),
        ),
        Group(
            "game", "Configurações de Jogo", "Emuladores, avanço rápido e modo jogo",
            listOf(SETTINGS_MANAGER, SETTINGS_FAST_FORWARD, SETTINGS_DND),
        ),
        Group("clock", "Data, Hora e Clima", "Clima na barra e data do celular", listOf(SETTINGS_WEATHER, SETTINGS_DATE_TIME)),
    )

    private fun groupHeaders() = groups.map { g -> XmbItem(GROUP_PREFIX + g.key, g.title, g.subtitle, kind = ItemKind.Setting, iconKey = g.key) }

    /** Todas as configurações, sem grupos (para busca, testes e o assistente). */
    fun settingItems(input: CatalogInput): List<XmbItem> = settings(input.folder, input.settings)

    /** Itens de um grupo (id "settings-group-…"), na ordem do grupo. */
    fun groupItems(groupId: String, input: CatalogInput): List<XmbItem> {
        val g = groups.firstOrNull { GROUP_PREFIX + it.key == groupId } ?: return emptyList()
        val byId = settingItems(input).associateBy { it.id }
        return g.ids.mapNotNull { byId[it]?.copy(iconKey = g.key) }
    }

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
            XmbCategory(CategoryId.Users, "Usuários", users(input)),
            XmbCategory(CategoryId.Games, "Jogos", input.games.map(::gameItem)),
            XmbCategory(CategoryId.Systems, "Sistemas", systems),
            XmbCategory(CategoryId.Favorites, "Favoritos", input.favorites.map(::gameItem)),
            XmbCategory(CategoryId.Recent, "Recentes", input.recent.map(::gameItem)),
            XmbCategory(CategoryId.Settings, "Configurações", groupHeaders()),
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

    private fun onOff(on: Boolean, female: Boolean = false, plural: Boolean = false) = when {
        plural -> if (on) "Ligados" else "Desligados"
        female -> if (on) "Ligada" else "Desligada"
        else -> if (on) "Ligado" else "Desligado"
    }

    private fun settings(folder: FolderStatus, s: SettingsSummary) = listOfNotNull(
        XmbItem(SETTINGS_MANAGER, "Gerenciador de Emuladores", "Baixe e atualize emuladores e BIOS", kind = ItemKind.Setting),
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
        XmbItem(
            SETTINGS_DOWNLOADS,
            "Jogos da pasta Download",
            if (s.downloadsAccess) "Ligado: jogos baixados aparecem sozinhos" else "Desligado. Toque para dar acesso aos arquivos",
            kind = ItemKind.Setting,
        ),
        XmbItem(SETTINGS_RESCAN, "Procurar jogos agora", "Lê a pasta de ROMs de novo", kind = ItemKind.Setting),
        XmbItem(SETTINGS_SCAN_LOG, "Relatório da última busca", "Por que um arquivo não virou jogo", kind = ItemKind.Setting),
        XmbItem(SETTINGS_GAME_IMAGE, "Imagem dos jogos", if (s.showCovers) "Capas" else "Discos", kind = ItemKind.Setting),
        XmbItem(SETTINGS_COVER_FOLDER, "Pasta de capas", s.coverFolderName?.let { "Pasta: $it" } ?: "Pasta Download (padrão)", kind = ItemKind.Setting)
            .takeIf { s.showCovers },
        XmbItem(SETTINGS_COVERS, "Procurar capas agora", "Usa as imagens da pasta de capas com o nome do jogo", kind = ItemKind.Setting).takeIf { s.showCovers },
        XmbItem(SETTINGS_COLOR, "Cor do fundo", s.colorLabel, kind = ItemKind.Setting),
        XmbItem(SETTINGS_WAVE_SPEED, "Velocidade das ondas", speedText(s.waveSpeed), kind = ItemKind.Setting),
        XmbItem(SETTINGS_WAVE_PAUSE, "Pausar ondas", onOff(s.wavesPaused), kind = ItemKind.Setting),
        XmbItem(
            SETTINGS_WEATHER,
            "Clima na barra",
            when (s.weatherMode) {
                "City" -> "Cidade: ${s.weatherCity}"
                "Off" -> "Desligado"
                else -> "Pela localização aproximada"
            },
            kind = ItemKind.Setting,
        ),
        XmbItem(SETTINGS_SOUNDS, "Sons", onOff(s.sounds, plural = true), kind = ItemKind.Setting),
        XmbItem(SETTINGS_MUSIC, "Música de fundo", onOff(s.music, female = true), kind = ItemKind.Setting),
        XmbItem(SETTINGS_BOOT, "Tela de abertura", bootChoices.firstOrNull { it.value == s.bootStyle }?.label ?: "Completa (~6 s)", kind = ItemKind.Setting),
        XmbItem(SETTINGS_BOOT_VOLUME, "Volume da abertura", "${s.bootVolume}%", kind = ItemKind.Setting),
        XmbItem(SETTINGS_PRESS_ANY, "Tela \"Pressione qualquer botão\"", onOff(s.pressAnyButton, female = true), kind = ItemKind.Setting),
        XmbItem(SETTINGS_DND, "Modo jogo: Não Perturbe", onOff(s.gameModeDnd), kind = ItemKind.Setting),
        XmbItem(
            SETTINGS_ANALOG,
            "Analógico nos jogos",
            analogChoices.firstOrNull { it.value == (s.analogGlobal ?: "auto") }?.label ?: "Automático (pelo console)",
            kind = ItemKind.Setting,
        ),
        XmbItem(SETTINGS_ANALOG_SYSTEM, "Analógico por console", "Ex.: DS = Setinha, N64 = Nativo", kind = ItemKind.Setting),
        XmbItem(SETTINGS_ANALOG_DIAGONALS, "Diagonais do analógico", if (s.analogEightWay) "8 direções" else "4 direções", kind = ItemKind.Setting),
        XmbItem(SETTINGS_DEADZONE, "Zona morta do analógico", "${s.deadzonePercent}% · na launcher e nos jogos", kind = ItemKind.Setting),
        XmbItem(SETTINGS_FAST_FORWARD, "Velocidade do avanço rápido", "${s.fastForwardSpeed}x · Select + R1 no jogo", kind = ItemKind.Setting),
        XmbItem(SETTINGS_CONTROLLER_TEST, "Testar controle", "Veja o que cada botão manda", kind = ItemKind.Setting),
        XmbItem(SETTINGS_REMAP, "Remapear botões", "Escolha o botão de cada ação", kind = ItemKind.Setting),
        XmbItem(SETTINGS_HOME, "Tela inicial padrão", "Usar ou deixar de usar o LPPS3 como tela inicial", kind = ItemKind.Setting),
        XmbItem(SETTINGS_MIUI, "Assistente da MIUI", "Permissões para a launcher funcionar bem", kind = ItemKind.Setting),
        XmbItem(SETTINGS_BACKUP, "Fazer backup", "Salva favoritos, tempo jogado e configurações", kind = ItemKind.Setting),
        XmbItem(SETTINGS_RESTORE, "Restaurar backup", "Volta um backup salvo", kind = ItemKind.Setting),
        XmbItem(SETTINGS_SELF_UPDATE, "Atualizar LPPS3", "Procura a versão nova e atualiza sem perder nada", kind = ItemKind.Setting),
        XmbItem(SETTINGS_DATE_TIME, "Data e hora do celular", "Abre o ajuste de data e hora do Android", kind = ItemKind.Setting),
    )

    /** Opções de cada configuração que abre um seletor. */
    val colorChoices = listOf(
        ChoiceEntry("Auto", "Automática (pela hora)"), ChoiceEntry("Blue", "Azul"), ChoiceEntry("Teal", "Verde-água"),
        ChoiceEntry("Purple", "Roxo"), ChoiceEntry("Amber", "Âmbar"), ChoiceEntry("Green", "Verde"), ChoiceEntry("Red", "Vermelho"),
    )
    val onOffChoices = listOf(ChoiceEntry("on", "Ligar"), ChoiceEntry("off", "Desligar"))
    val deadzoneChoices = listOf(10, 15, 20, 25, 30, 40).map { ChoiceEntry(it.toString(), "$it%") }
    val weatherChoices = listOf(ChoiceEntry("location", "Usar localização aproximada"), ChoiceEntry("city", "Digitar a cidade"), ChoiceEntry("off", "Desligar"))
    fun speedText(v: Float) =
        String.format(java.util.Locale("pt", "BR"), "%.2fx", v) + " · " + com.lucas.lpps3.core.ui.background.WaveClock.label(v)

    val analogChoices = listOf(
        ChoiceEntry("auto", "Automático (pelo console)"),
        ChoiceEntry("Dpad", "Analógico = Setinha"),
        ChoiceEntry("Native", "Analógico nativo"),
        ChoiceEntry("Both", "Os dois"),
    )
    val diagonalChoices = listOf(ChoiceEntry("8", "8 direções (com diagonais)"), ChoiceEntry("4", "4 direções"))
    val bootChoices = listOf(ChoiceEntry("Full", "Completa (~6 s)"), ChoiceEntry("Short", "Curta (~2 s)"), ChoiceEntry("Off", "Desligada"))
    val bootVolumeChoices = listOf(0, 25, 50, 70, 100).map { ChoiceEntry(it.toString(), "$it%") }
    val gameImageChoices = listOf(ChoiceEntry("discs", "Discos"), ChoiceEntry("covers", "Capas"))
    val fastForwardChoices = listOf(2, 3, 4).map { ChoiceEntry(it.toString(), "${it}x") }
}
