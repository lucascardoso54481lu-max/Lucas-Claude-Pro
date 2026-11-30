package com.lucas.lpps3.feature.library.domain

import org.junit.Assert.assertEquals
import org.junit.Test

class DiscGroupingTest {
    private fun f(name: String, folder: String? = "PS1", size: Long = 100) = RomFile("uri/$name", folder, name, size, 0)

    @Test fun m3uParsesSkippingComments() = assertEquals(
        listOf("Jogo (Disc 1).cue", "Jogo (Disc 2).cue"),
        DiscGrouping.parseM3u("#EXTM3U\nJogo (Disc 1).cue\r\n\n# comentário\nsub/Jogo (Disc 2).cue\n"),
    )

    @Test fun hideReferencedCues() {
        val files = listOf(f("Jogo.m3u"), f("Jogo (Disc 1).cue"), f("Jogo (Disc 2).cue"), f("Outro.cue"))
        val result = DiscGrouping.hideReferenced(files, mapOf("uri/Jogo.m3u" to listOf("Jogo (Disc 1).cue", "Jogo (Disc 2).cue")))
        assertEquals(listOf("Jogo.m3u", "Outro.cue"), result.map { it.fileName })
    }

    @Test fun binNextToCueHidden() {
        val files = listOf(f("Jogo.cue"), f("Jogo.bin"), f("Solto.bin"))
        val result = DiscGrouping.hideReferenced(files, emptyMap())
        assertEquals(listOf("Jogo.cue", "Solto.bin"), result.map { it.fileName })
    }

    @Test fun dedupeSameNameSameSize() {
        val files = listOf(f("Jogo (USA).sfc", "SNES"), f("Jogo (USA) [!].sfc", "SNES"))
        assertEquals(1, DiscGrouping.dedupe(files).size)
    }

    @Test fun dedupeKeepsDifferentSizes() {
        val files = listOf(f("Jogo.sfc", "SNES", 100), f("Jogo (Rev 1).sfc", "SNES", 200))
        assertEquals(2, DiscGrouping.dedupe(files).size)
    }

    @Test fun dedupeKeepsDifferentSystems() {
        val files = listOf(f("Jogo.gb", "GB"), f("Jogo.gbc", "GBC"))
        assertEquals(2, DiscGrouping.dedupe(files).size)
    }

    @Test fun cueParsesFileLines() = assertEquals(
        listOf("Jogo (Track 1).bin", "Jogo (Track 2).bin"),
        DiscGrouping.parseCue("FILE \"Jogo (Track 1).bin\" BINARY\r\n  TRACK 01 MODE2/2352\nfile \"sub/Jogo (Track 2).bin\" BINARY\n"),
    )
}
