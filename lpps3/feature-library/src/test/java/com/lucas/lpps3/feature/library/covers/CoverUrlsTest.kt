package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import org.junit.Assert.assertEquals
import org.junit.Test

class CoverUrlsTest {
    @Test fun nesBoxart() = assertEquals(
        "https://thumbnails.libretro.com/Nintendo%20-%20Nintendo%20Entertainment%20System/Named_Boxarts/Jogo%20Teste%20%28USA%29.png",
        CoverUrls.boxart(GameSystem.NES, "Jogo Teste (USA).nes"),
    )

    @Test fun specialsReplacedThenEncoded() = assertEquals(
        "https://thumbnails.libretro.com/Sony%20-%20PlayStation/Named_Boxarts/A_B_%20C%C3%A3o.png",
        CoverUrls.boxart(GameSystem.PS1, "A&B: Cão.chd"),
    )
}
