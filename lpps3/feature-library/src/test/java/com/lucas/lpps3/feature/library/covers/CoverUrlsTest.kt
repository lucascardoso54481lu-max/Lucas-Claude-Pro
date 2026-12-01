package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import org.junit.Assert.assertEquals
import org.junit.Test

class CoverUrlsTest {
    // thumbnails.libretro.com responde 404 (conferido em 2026-12-01); as capas vêm do GitHub oficial do libretro.
    @Test fun nesBoxart() = assertEquals(
        "https://raw.githubusercontent.com/libretro-thumbnails/Nintendo_-_Nintendo_Entertainment_System/master/Named_Boxarts/Jogo%20Teste%20%28USA%29.png",
        CoverUrls.boxart(GameSystem.NES, "Jogo Teste (USA).nes"),
    )

    @Test fun specialsReplacedThenEncoded() = assertEquals(
        "https://raw.githubusercontent.com/libretro-thumbnails/Sony_-_PlayStation/master/Named_Boxarts/A_B_%20C%C3%A3o.png",
        CoverUrls.boxart(GameSystem.PS1, "A&B: Cão.chd"),
    )

    @Test fun repoNames() {
        assertEquals("Sega_-_Mega-CD_-_Sega_CD", CoverUrls.repo(GameSystem.SegaCD))
        assertEquals("Nintendo_-_Nintendo_3DS", CoverUrls.repo(GameSystem.N3DS))
    }

    @Test fun byIndexName() = assertEquals(
        "https://raw.githubusercontent.com/libretro-thumbnails/Nintendo_-_Super_Nintendo_Entertainment_System/master/Named_Boxarts/Legend%20of%20Zelda%2C%20The%20-%20A%20Link%20to%20the%20Past%20%28USA%29.png",
        CoverUrls.boxartByName(GameSystem.SNES, "Legend of Zelda, The - A Link to the Past (USA)"),
    )
}
