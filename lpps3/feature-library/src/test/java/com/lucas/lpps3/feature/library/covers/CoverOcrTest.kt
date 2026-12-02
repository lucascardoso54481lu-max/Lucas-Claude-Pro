package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** Texto como o leitor de texto do celular tira das capas (maiúsculas, quebras, lixo da caixa). */
class CoverOcrTest {
    private val library = listOf(
        OcrGame("u1", "Mario Kart DS (USA).nds", GameSystem.NDS),
        OcrGame("u2", "Super Mario Kart (USA).sfc", GameSystem.SNES),
        OcrGame("u3", "Pokemon - Black Version (USA, Europe).nds", GameSystem.NDS),
        OcrGame("u4", "Pokemon - Black Version 2 (USA, Europe).nds", GameSystem.NDS),
        OcrGame("u5", "Top Gear (USA).sfc", GameSystem.SNES),
        OcrGame("u6", "Street Fighter II Turbo (USA).sfc", GameSystem.SNES),
        OcrGame("u7", "Pokemon - Yellow Version - Special Pikachu Edition (USA, Europe).gbc", GameSystem.GBC),
        OcrGame("u8", "Ultimate Mortal Kombat 3 (USA).sfc", GameSystem.SNES),
        OcrGame("u9", "Animal Crossing - Wild World (USA).nds", GameSystem.NDS),
        OcrGame("u10", "Doom (USA).sfc", GameSystem.SNES),
        OcrGame("u11", "Donkey Kong Country (USA).sfc", GameSystem.SNES),
    )

    @Test fun readsTheConsoleBanner() {
        assertEquals(GameSystem.NDS, CoverOcr.consoleOf("NINTENDO\nDS\nMARIOKART\nDS\nEVERYONE"))
        assertEquals(GameSystem.SNES, CoverOcr.consoleOf("TOPGEAR\nSUPER NINTENDO\nENTERTAINMENT SYSTEM\nKEMCO"))
        assertEquals(GameSystem.GB, CoverOcr.consoleOf("Nintendo\nGAME BOY\nPokémon\nYELLOW VERSION"))
        assertNull(CoverOcr.consoleOf("APENAS UM TEXTO"))
    }

    @Test fun marioKartDsNotTheSnesOne() {
        assertEquals("u1", CoverOcr.identify("NINTENDO DS\nMARIOKART\nDS\nEVERYONE\nNintendo", library))
    }

    @Test fun superMarioKartOnSnes() {
        assertEquals("u2", CoverOcr.identify("SUPER\nMARIO KART\nSUPER NINTENDO\nENTERTAINMENT SYSTEM\nKA", library))
    }

    @Test fun sequelNumberPicksTheRightGame() {
        assertEquals("u4", CoverOcr.identify("NINTENDO DS\nPokémon\nBLACK 2\nVERSION\nThe Pokémon Company", library))
        assertEquals("u3", CoverOcr.identify("NINTENDO DS\nPokémon\nBLACK\nVERSION", library))
    }

    @Test fun romanNumeralsAndStylizedText() {
        assertEquals("u6", CoverOcr.identify("STREET FIGHTER II\nTURBO\nCAPCOM\nSUPER NINTENDO", library))
        assertEquals("u5", CoverOcr.identify("TOPGEAR\nTWO PLAYER SIMULTANEOUS RACING!\nSUPER NINTENDO\nKEMCO", library))
    }

    @Test fun gameBoyCoverFindsTheGbcRom() {
        assertEquals("u7", CoverOcr.identify("Nintendo\nGAME BOY\nPokémon\nSpecial Pikachu Edition\nYELLOW VERSION", library))
    }

    @Test fun missingSequelNumberOnTheBoxStillWorks() {
        assertEquals("u8", CoverOcr.identify("ULTIMATE\nMORTAL KOMBAT\nThe ULTIMATE Fighting Game!\nSUPER NINTENDO\nWilliams MIDWAY", library))
    }

    @Test fun shortTitles() {
        assertEquals("u10", CoverOcr.identify("SUPER FX\nDOOM\nSUPER NINTENDO\nocean", library))
        assertEquals("u9", CoverOcr.identify("NINTENDO DS\nWelcome to\nAnimal Crossing\nWild World", library))
    }

    @Test fun unknownCoverMatchesNothing() {
        assertNull(CoverOcr.identify("SUPER NINTENDO\nFINAL FIGHT\nCAPCOM", library))
        assertNull(CoverOcr.identify("", library))
    }
}
