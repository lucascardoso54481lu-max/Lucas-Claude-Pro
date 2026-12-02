package com.lucas.lpps3.feature.library.scan

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class ScanLogStoreTest {
    @get:Rule val tmp = TemporaryFolder()

    @Test fun roundTrip() {
        val store = ScanLogStore(tmp.root)
        val log = ScanLog(
            at = 123L,
            roots = listOf("Pasta escolhida", "Download"),
            foldersRead = 7,
            gamesFound = 10,
            added = 2,
            removed = 1,
            ignored = listOf(IgnoredFile("Download/foto.jpg", IgnoreReason.NotAGame), IgnoredFile("Download/a\tb.chd", IgnoreReason.DiscNeedsSystemFolder)),
            packsExtracted = 1,
            error = "Sem acesso à pasta",
        )
        store.save(log)
        assertEquals(log.copy(ignored = listOf(log.ignored[0], IgnoredFile("Download/a b.chd", IgnoreReason.DiscNeedsSystemFolder))), store.last())
    }

    @Test fun nothingSavedYet() {
        assertNull(ScanLogStore(tmp.root).last())
    }

    @Test fun reasonsAreExplainedInPortuguese() {
        IgnoreReason.entries.forEach { assert(it.explain().isNotBlank()) }
    }
}
