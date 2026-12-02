package com.lucas.lpps3.feature.library.scan

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ScanLogTextTest {
    private val log = ScanLog(
        at = 0, roots = listOf("Pasta de ROMs", "Download"), foldersRead = 12, gamesFound = 34, added = 2, removed = 1,
        ignored = listOf(
            IgnoredFile("Download/a.iso", IgnoreReason.DiscNeedsSystemFolder),
            IgnoredFile("Download/b.iso", IgnoreReason.DiscNeedsSystemFolder),
            IgnoredFile("Download/foto.jpg", IgnoreReason.NotAGame),
        ),
        packsExtracted = 1,
    )

    @Test fun linesSummarizeTheScan() {
        val lines = ScanLogText.lines(log, dateText = "02/12 10:00")
        assertEquals("Última busca: 02/12 10:00", lines[0])
        assertTrue("Pastas lidas: Pasta de ROMs, Download (12 pastas)" in lines)
        assertTrue("Jogos: 34 (2 novos, 1 removido)" in lines)
        assertTrue("Pacotes .zip abertos: 1" in lines)
        assertTrue("Ignorados: 3" in lines)
        assertTrue(lines.any { it.startsWith("2 × jogo de disco") })
        assertTrue("• Download/foto.jpg" in lines)
    }

    @Test fun errorComesFirst() {
        val lines = ScanLogText.lines(log.copy(error = "Sem acesso"), dateText = "x")
        assertEquals("Erro: Sem acesso", lines[1])
    }
}
