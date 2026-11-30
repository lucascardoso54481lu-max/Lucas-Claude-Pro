package com.lucas.lpps3.ui.xmb

/** Dados de exemplo (testes). Nomes inventados. */
object SampleData {

    private val systems = listOf(
        "NES" to "NES", "SNES" to "SNES", "GB" to "Game Boy", "GBC" to "Game Boy Color", "GBA" to "Game Boy Advance",
        "MegaDrive" to "Mega Drive", "MasterSystem" to "Master System", "N64" to "Nintendo 64", "NDS" to "Nintendo DS",
        "PS1" to "PlayStation", "PSP" to "PSP",
    )

    private val adjectives = listOf("Pixel", "Neon", "Turbo", "Cristal", "Sombra", "Aurora", "Trovão", "Galáxia")
    private val nouns = listOf("Aventura", "Corrida", "Lenda", "Missão", "Torre")

    fun input(): CatalogInput {
        val games = nouns.flatMap { n -> adjectives.map { a -> "$n $a" } }.mapIndexed { i, title ->
            val (id, name) = systems[i % systems.size]
            CatalogGame("game-$i", title, "$title.rom", id, name, favorite = false, coverUri = null)
        }.sortedBy { it.sortTitle }
        return CatalogInput(games = games, favorites = emptyList(), recent = emptyList(), folder = FolderStatus.Ok)
    }

    fun categories(): List<XmbCategory> = XmbCatalog.build(input())
}
