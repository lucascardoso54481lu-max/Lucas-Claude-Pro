package com.lucas.lpps3.feature.library.domain

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RomClassifierTest {
    @Test fun folderDecides() = assertEquals(GameSystem.PS1, RomClassifier.classify("PS1", "Jogo.bin"))
    @Test fun uniqueExtOutsideFolder() = assertEquals(GameSystem.GBA, RomClassifier.classify(null, "x.gba"))
    @Test fun ambiguousOutsideFolder_null() {
        assertNull(RomClassifier.classify(null, "x.bin"))
        assertNull(RomClassifier.classify(null, "x.zip"))
        assertNull(RomClassifier.classify("Downloads", "x.iso"))
    }
    @Test fun zipInsideFolder() = assertEquals(GameSystem.SNES, RomClassifier.classify("SNES", "x.zip"))
    @Test fun sevenZipInsideFolder() = assertEquals(GameSystem.MegaDrive, RomClassifier.classify("MegaDrive", "x.7z"))
    @Test fun wrongExtInFolder_null() = assertNull(RomClassifier.classify("NES", "leia.txt"))
    @Test fun biosIgnored() = assertNull(RomClassifier.classify("BIOS", "scph1001.bin"))
    @Test fun caseInsensitive() = assertEquals(GameSystem.PSP, RomClassifier.classify("psp", "X.CSO"))
    @Test fun pbpInPs1VsPsp() {
        assertEquals(GameSystem.PS1, RomClassifier.classify("PS1", "a.pbp"))
        assertEquals(GameSystem.PSP, RomClassifier.classify("PSP", "a.pbp"))
    }
    @Test fun m3uIsPs1() = assertEquals(GameSystem.PS1, RomClassifier.classify(null, "Jogo.m3u"))

    @Test fun aliasesFindSystem() {
        assertEquals(GameSystem.PS1, GameSystem.byAlias("psx"))
        assertEquals(GameSystem.PS1, GameSystem.byAlias("PlayStation 1"))
        assertEquals(GameSystem.GBA, GameSystem.byAlias("Game Boy Advance"))
        assertEquals(GameSystem.MegaDrive, GameSystem.byAlias("genesis"))
        assertEquals(GameSystem.SNES, GameSystem.byAlias("Super_Nintendo"))
        assertEquals(null, GameSystem.byAlias("Minhas Roms"))
    }

    @Test fun newUniqueExtensions() {
        assertEquals(GameSystem.GameGear, RomClassifier.classify(null, "x.gg"))
        assertEquals(GameSystem.SG1000, RomClassifier.classify(null, "x.sg"))
        assertEquals(GameSystem.Sega32X, RomClassifier.classify(null, "x.32x"))
        assertEquals(GameSystem.Dreamcast, RomClassifier.classify(null, "x.gdi"))
        assertEquals(GameSystem.Dreamcast, RomClassifier.classify(null, "x.cdi"))
        assertEquals(GameSystem.N3DS, RomClassifier.classify(null, "x.3ds"))
    }

    @Test fun discFormatsNeedFolder() {
        assertEquals(GameSystem.Saturn, RomClassifier.classify("Saturn", "x.cue"))
        assertEquals(GameSystem.Dreamcast, RomClassifier.classify("Dreamcast", "x.chd"))
        assertEquals(GameSystem.SegaCD, RomClassifier.classify("SegaCD", "x.chd"))
        assertEquals(GameSystem.PS1, RomClassifier.classify(null, "x.chd"))
    }

    @Test fun ciaIgnored() = assertNull(RomClassifier.classify("3DS", "instalador.cia"))

    @Test fun newAliases() {
        assertEquals(GameSystem.GameGear, GameSystem.byAlias("Game Gear"))
        assertEquals(GameSystem.SegaCD, GameSystem.byAlias("Mega-CD"))
        assertEquals(GameSystem.Sega32X, GameSystem.byAlias("32x"))
        assertEquals(GameSystem.Saturn, GameSystem.byAlias("Sega Saturn"))
        assertEquals(GameSystem.Dreamcast, GameSystem.byAlias("dc"))
        assertEquals(GameSystem.N3DS, GameSystem.byAlias("3ds"))
        assertEquals(GameSystem.SG1000, GameSystem.byAlias("SG-1000"))
    }
}
