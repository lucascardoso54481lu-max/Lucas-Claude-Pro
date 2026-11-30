package com.lucas.lpps3.ui.xmb

/** Dados de exemplo até a biblioteca de jogos (etapa 4) existir. Nomes inventados. */
object SampleData {

    val systems = listOf(
        "NES", "SNES", "Game Boy", "Game Boy Color", "Game Boy Advance",
        "Mega Drive", "Master System", "Nintendo 64", "Nintendo DS", "PS1", "PSP",
    )

    private val adjectives = listOf("Pixel", "Neon", "Turbo", "Cristal", "Sombra", "Aurora", "Trovão", "Galáxia")
    private val nouns = listOf("Aventura", "Corrida", "Lenda", "Missão", "Torre")

    fun categories(): List<XmbCategory> = listOf(
        XmbCategory(
            CategoryId.Games,
            "Jogos",
            nouns.flatMap { n -> adjectives.map { a -> "$n $a" } }.mapIndexed { i, title ->
                XmbItem(id = "game-$i", title = title, subtitle = systems[i % systems.size])
            },
        ),
        XmbCategory(CategoryId.Systems, "Sistemas", systems.map { XmbItem(id = "sys-$it", title = it) }),
        XmbCategory(CategoryId.Favorites, "Favoritos", emptyList()),
        XmbCategory(CategoryId.Recent, "Recentes", emptyList()),
        XmbCategory(
            CategoryId.Settings,
            "Configurações",
            listOf(
                XmbItem(SETTINGS_CONTROLLER_TEST, "Testar controle", "Veja o que cada botão manda"),
                XmbItem(SETTINGS_REMAP, "Remapear botões", "Escolha o botão de cada ação"),
            ),
        ),
        XmbCategory(
            CategoryId.Exit,
            "Sair",
            listOf(XmbItem(EXIT_CONSOLE, "Sair do modo console", "Volta para a tela inicial do celular")),
        ),
    )

    const val SETTINGS_CONTROLLER_TEST = "settings-controller-test"
    const val SETTINGS_REMAP = "settings-remap"
    const val EXIT_CONSOLE = "exit-console"
}
