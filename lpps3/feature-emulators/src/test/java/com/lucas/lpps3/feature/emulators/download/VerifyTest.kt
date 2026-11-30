package com.lucas.lpps3.feature.emulators.download

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

class VerifyTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun elf(machine: Int, cls: Int = 2) = ByteArray(64).also {
        it[0] = 0x7F; it[1] = 'E'.code.toByte(); it[2] = 'L'.code.toByte(); it[3] = 'F'.code.toByte()
        it[4] = cls.toByte(); it[5] = 1 // little-endian
        it[18] = (machine and 0xFF).toByte(); it[19] = (machine shr 8).toByte()
    }

    private fun zip(vararg entries: Pair<String, ByteArray>) = tmp.newFile().also { f ->
        ZipOutputStream(f.outputStream()).use { z -> entries.forEach { (n, b) -> z.putNextEntry(ZipEntry(n)); z.write(b); z.closeEntry() } }
    }

    @Test fun elfArm64Accepted() = assertTrue(Verify.isArm64Elf(elf(183)))
    @Test fun elfOtherArchRejected() {
        assertFalse(Verify.isArm64Elf(elf(62)))
        assertFalse(Verify.isArm64Elf(elf(183, cls = 1)))
        assertFalse(Verify.isArm64Elf("not an elf".toByteArray()))
    }

    @Test fun zipWithSoExtracts() {
        val dest = tmp.root.resolve("core.so")
        assertTrue(Verify.extractSingleSo(zip("x_libretro_android.so" to elf(183)), dest).isSuccess)
        assertTrue(dest.exists())
    }

    @Test fun zipWithoutSoRejected() = assertTrue(Verify.extractSingleSo(zip("leia.txt" to "oi".toByteArray()), tmp.root.resolve("x.so")).isFailure)

    @Test fun zipWithWrongArchRejected() =
        assertTrue(Verify.extractSingleSo(zip("x_libretro_android.so" to elf(62)), tmp.root.resolve("y.so")).isFailure)

    @Test fun sha256Known() {
        val f = tmp.newFile().apply { writeText("abc") }
        assertEquals("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", Verify.sha256(f))
    }

    @Test fun officialHosts() {
        assertTrue(Verify.isOfficialUrl("https://buildbot.libretro.com/nightly/android/latest/arm64-v8a/x.zip"))
        assertTrue(Verify.isOfficialUrl("https://github.com/azahar-emu/azahar/releases/download/1/a.apk"))
        assertTrue(Verify.isOfficialUrl("https://objects.githubusercontent.com/github-production-release-asset/1"))
        assertFalse(Verify.isOfficialUrl("http://buildbot.libretro.com/x"))
        assertFalse(Verify.isOfficialUrl("https://apkpure.com/x.apk"))
        assertFalse(Verify.isOfficialUrl("https://buildbot.libretro.com.evil.com/x"))
    }
}
