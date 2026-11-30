package com.lucas.lpps3.player

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class GameFilesTest {
    @Test fun singleFileUsesVirtual() = assertEquals(FilePlan.Single, GameFiles.plan("Jogo.sfc", textOf = { null }))

    @Test fun zipExtracts() = assertEquals(FilePlan.ExtractZip, GameFiles.plan("Jogo.zip", textOf = { null }))

    @Test fun sevenZipUnsupported() = assertTrue(GameFiles.plan("Jogo.7z", textOf = { null }) is FilePlan.Unsupported)

    @Test fun cueBringsItsTracks() = assertEquals(
        FilePlan.Multi(listOf("Jogo (Track 1).bin", "Jogo (Track 2).bin")),
        GameFiles.plan("Jogo.cue", textOf = { "FILE \"Jogo (Track 1).bin\" BINARY\nFILE \"Jogo (Track 2).bin\" BINARY\n" }),
    )

    @Test fun m3uBringsDiscsAndTheirTracks() = assertEquals(
        FilePlan.Multi(listOf("D1.cue", "D1.bin", "D2.chd")),
        GameFiles.plan("Saga.m3u", textOf = { name ->
            when (name) {
                "Saga.m3u" -> "D1.cue\nD2.chd\n"
                "D1.cue" -> "FILE \"D1.bin\" BINARY\n"
                else -> null
            }
        }),
    )

    @Test fun gdiBringsTracks() = assertEquals(
        FilePlan.Multi(listOf("track01.bin", "track02.raw", "track03.bin")),
        GameFiles.plan("Jogo.gdi", textOf = { "3\n1 0 4 2352 track01.bin 0\n2 600 0 2352 track02.raw 0\n3 45000 4 2352 track03.bin 0\n" }),
    )

    // Revisão etapa 8, crítico 1: todos os arquivos na mesma pasta virtual absoluta.
    @Test fun virtualPathsShareAbsoluteFolder() {
        assertEquals("/lpps3/Jogo.cue", GameFiles.virtualPath("Jogo.cue"))
        assertEquals("/lpps3/Jogo (Track 1).bin", GameFiles.virtualPath("Jogo (Track 1).bin"))
    }

    // Revisão etapa 8, importante 5: dentro do .zip, a ROM é o maior arquivo de jogo (não o leia-me).
    @Test fun zipMainIsLargestRom() = assertEquals(
        "Jogo.sfc",
        GameFiles.mainEntry(listOf("leia.txt" to 900_000L, "Jogo.sfc" to 500_000L, "Jogo.srm" to 8_000L)),
    )

    @Test fun zipMainFallsBackToLargest() = assertEquals("x.bin", GameFiles.mainEntry(listOf("x.bin" to 10L, "y.dat" to 5L)))
}
