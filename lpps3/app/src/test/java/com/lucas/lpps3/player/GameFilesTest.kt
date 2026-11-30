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
}
