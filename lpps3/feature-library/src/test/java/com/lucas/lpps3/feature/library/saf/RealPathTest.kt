package com.lucas.lpps3.feature.library.saf

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RealPathTest {
    @Test fun primary() = assertEquals("/storage/emulated/0/ROMs/PS1/x.cue", RealPath.fromTreeDocumentId("primary:ROMs/PS1/x.cue"))
    @Test fun primaryRoot() = assertEquals("/storage/emulated/0", RealPath.fromTreeDocumentId("primary:"))
    @Test fun sdCard() = assertEquals("/storage/1234-ABCD/Jogos/x.gba", RealPath.fromTreeDocumentId("1234-ABCD:Jogos/x.gba"))
    @Test fun raw() = assertEquals("/storage/emulated/0/Download/x.nes", RealPath.fromTreeDocumentId("raw:/storage/emulated/0/Download/x.nes"))
    @Test fun unknown_null() {
        assertNull(RealPath.fromTreeDocumentId("msf:1234"))
        assertNull(RealPath.fromTreeDocumentId("semdoispontos"))
    }
    @Test fun encodedSpaces() = assertEquals("/storage/emulated/0/My Games/a b.nes", RealPath.fromTreeDocumentId("primary:My Games/a b.nes"))
}
