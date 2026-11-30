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
}
