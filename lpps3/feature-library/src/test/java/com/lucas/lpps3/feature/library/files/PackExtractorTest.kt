package com.lucas.lpps3.feature.library.files

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.InputStream
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

class PackExtractorTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun zipBytes(vararg entries: Pair<String, Int>): ByteArray = ByteArrayOutputStream().also { out ->
        ZipOutputStream(out).use { z -> entries.forEach { (n, size) -> z.putNextEntry(ZipEntry(n)); z.write(ByteArray(size) { 1 }); z.closeEntry() } }
    }.toByteArray()

    private fun extractor() = PackExtractor(File(tmp.root, "packs"))

    @Test fun extractsKeepingFoldersAndRemembersKey() {
        val ex = extractor()
        val bytes = zipBytes("NES/Mario.nes" to 10, "Zelda.nes" to 20)
        assertTrue(ex.extract("k1") { ByteArrayInputStream(bytes) })
        val dir = ex.dirFor("k1")
        assertEquals(10L, File(dir, "NES/Mario.nes").length())
        assertEquals(20L, File(dir, "Zelda.nes").length())
        assertEquals(setOf("k1"), ex.knownKeys())
    }

    @Test fun pathsLeavingTheFolderAreSkipped() {
        val ex = extractor()
        assertTrue(ex.extract("k") { ByteArrayInputStream(zipBytes("../fora.nes" to 5, "/abs.nes" to 5, "ok.nes" to 5)) })
        assertFalse(File(tmp.root, "fora.nes").exists())
        assertFalse(File(tmp.root, "packs/fora.nes").exists())
        assertTrue(File(ex.dirFor("k"), "ok.nes").exists())
    }

    @Test fun brokenDownloadLeavesNothingBehind() {
        val ex = extractor()
        val bytes = zipBytes("a.nes" to 4000, "b.nes" to 4000)
        val broken: () -> InputStream = {
            object : InputStream() {
                var i = 0
                override fun read(): Int = if (i < 3000) bytes[i++].toInt() and 0xff else throw java.io.IOException("cortou")
            }
        }
        assertFalse(ex.extract("k") { broken() })
        assertTrue(ex.knownKeys().isEmpty())
        assertFalse(ex.dirFor("k").exists())
    }

    @Test fun forgetsPacksThatAreGone() {
        val ex = extractor()
        ex.extract("velho") { ByteArrayInputStream(zipBytes("a.nes" to 1)) }
        ex.extract("novo") { ByteArrayInputStream(zipBytes("b.nes" to 1)) }
        ex.removeExcept(setOf("novo"))
        assertEquals(setOf("novo"), ex.knownKeys())
        assertFalse(ex.dirFor("velho").exists())
    }
}
