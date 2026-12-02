package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

/** As capas que o usuário mandou (renomeadas pelo jogo), contra nomes de ROM comuns. */
class UserCoversTest {
    @get:Rule val tmp = TemporaryFolder()

    private val covers = listOf(
        "Pokemon - Yellow Version - Special Pikachu Edition (USA, Europe).jpg",
        "SNES/Aladdin (USA).jpg", "SNES/Donkey Kong Country (USA).jpg", "SNES/Doom (USA).jpg", "SNES/Final Fight (USA).jpg",
        "SNES/Mega Man X (USA).jpg", "SNES/Metroid - Super Zero Mission.jpg", "SNES/Street Fighter II Turbo (USA).jpg",
        "SNES/Super Bomberman 5 (Japan).jpg", "SNES/Super Mario Kart (USA).jpg", "SNES/Super Mario World 2 - Yoshi's Island (USA).jpg",
        "SNES/Top Gear (USA).jpg", "SNES/Ultimate Mortal Kombat 3 (USA).jpg", "GB/Pokemon - Blue Version (USA, Europe).jpg",
        "NDS/Animal Crossing - Wild World (USA).jpg", "NDS/Mario Kart DS (USA).jpg", "NDS/Mega Man ZX (USA).jpg",
        "NDS/New Super Mario Bros. (USA).png", "NDS/Pokemon - Black Version 2 (USA, Europe) (NDSi Enhanced).jpg",
        "NDS/Pokemon - HeartGold Version (USA).jpg", "NDS/Pokemon - Platinum Version (USA) (Rev 1).jpg",
        "NDS/Pokemon - White Version (USA, Europe) (NDSi Enhanced).jpg",
    )

    private fun check(cases: List<Triple<String, GameSystem, String?>>) {
        covers.forEach { File(tmp.root, it).apply { parentFile?.mkdirs(); writeBytes(ByteArray(4)) } }
        val images = LocalCovers.scan(listOf(tmp.root))
        val got = LocalCovers.match(cases.map { it.first to it.second }, images).map { it?.baseName }
        cases.zip(got).forEach { (c, g) -> assertEquals(c.first, c.third, g) }
    }

    @Test fun officialRomNames() = check(
        listOf(
            Triple("Mario Kart DS (USA) (En,Fr,De,Es,It).nds", GameSystem.NDS, "Mario Kart DS (USA)"),
            Triple("Mega Man ZX (USA).nds", GameSystem.NDS, "Mega Man ZX (USA)"),
            Triple("New Super Mario Bros. (USA, Australia).nds", GameSystem.NDS, "New Super Mario Bros. (USA)"),
            Triple("Pokemon - HeartGold Version (USA).nds", GameSystem.NDS, "Pokemon - HeartGold Version (USA)"),
            Triple("Pokemon - Black Version 2 (USA, Europe) (NDSi Enhanced).nds", GameSystem.NDS, "Pokemon - Black Version 2 (USA, Europe) (NDSi Enhanced)"),
            Triple("Pokemon - White Version (USA, Europe) (NDSi Enhanced).nds", GameSystem.NDS, "Pokemon - White Version (USA, Europe) (NDSi Enhanced)"),
            Triple("Animal Crossing - Wild World (USA, Australia) (En,Fr,Es).nds", GameSystem.NDS, "Animal Crossing - Wild World (USA)"),
            Triple("Mega Man X (USA).sfc", GameSystem.SNES, "Mega Man X (USA)"),
            Triple("Super Mario Kart (USA).sfc", GameSystem.SNES, "Super Mario Kart (USA)"),
            Triple("Aladdin (USA).sfc", GameSystem.SNES, "Aladdin (USA)"),
            Triple("Ultimate Mortal Kombat 3 (USA).sfc", GameSystem.SNES, "Ultimate Mortal Kombat 3 (USA)"),
            Triple("Doom (USA).sfc", GameSystem.SNES, "Doom (USA)"),
            Triple("Final Fight (USA).sfc", GameSystem.SNES, "Final Fight (USA)"),
            Triple("Top Gear (USA).sfc", GameSystem.SNES, "Top Gear (USA)"),
            Triple("Super Mario World 2 - Yoshi's Island (USA, Asia) (Rev 1).sfc", GameSystem.SNES, "Super Mario World 2 - Yoshi's Island (USA)"),
            Triple("Super Bomberman 5 (Japan).sfc", GameSystem.SNES, "Super Bomberman 5 (Japan)"),
            Triple("Street Fighter II Turbo (USA) (Rev 1).sfc", GameSystem.SNES, "Street Fighter II Turbo (USA)"),
            Triple("Donkey Kong Country (USA) (Rev 2).sfc", GameSystem.SNES, "Donkey Kong Country (USA)"),
            Triple("Pokemon - Blue Version (USA, Europe) (SGB Enhanced).gb", GameSystem.GB, "Pokemon - Blue Version (USA, Europe)"),
            Triple("Pokemon - Yellow Version - Special Pikachu Edition (USA, Europe) (CGB+SGB Enhanced).gbc", GameSystem.GBC, "Pokemon - Yellow Version - Special Pikachu Edition (USA, Europe)"),
        ),
    )

    @Test fun shortRomNames() = check(
        listOf(
            Triple("Mario Kart DS.nds", GameSystem.NDS, "Mario Kart DS (USA)"),
            Triple("pokemon heartgold.nds", GameSystem.NDS, "Pokemon - HeartGold Version (USA)"),
            Triple("Doom.sfc", GameSystem.SNES, "Doom (USA)"),
            Triple("Yoshi's Island.sfc", GameSystem.SNES, null),
            Triple("Donkey Kong Country.smc", GameSystem.SNES, "Donkey Kong Country (USA)"),
        ),
    )

    @Test fun similarGamesDoNotTakeTheWrongCover() = check(
        listOf(
            Triple("Super Mario World (USA).sfc", GameSystem.SNES, null),
            Triple("Mega Man X2 (USA).sfc", GameSystem.SNES, null),
            Triple("Donkey Kong Country 2 - Diddy's Kong Quest (USA).sfc", GameSystem.SNES, null),
            Triple("Pokemon - Black Version (USA, Europe).nds", GameSystem.NDS, null),
            Triple("Super Metroid (USA, Europe).sfc", GameSystem.SNES, null),
        ),
    )
}
