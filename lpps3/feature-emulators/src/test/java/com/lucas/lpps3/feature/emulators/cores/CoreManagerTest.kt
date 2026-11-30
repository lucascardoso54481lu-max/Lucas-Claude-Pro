package com.lucas.lpps3.feature.emulators.cores

import com.lucas.lpps3.feature.emulators.download.Progress
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.io.IOException
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

class CoreManagerTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun elf(machine: Int) = ByteArray(64).also {
        it[0] = 0x7F; it[1] = 'E'.code.toByte(); it[2] = 'L'.code.toByte(); it[3] = 'F'.code.toByte()
        it[4] = 2; it[5] = 1; it[18] = machine.toByte()
    }

    private class FakeFetcher(val payload: () -> ByteArray?) : CoreFetcher {
        var calls = 0
        override fun fetch(url: String, dest: File, onProgress: (Progress) -> Unit, isCancelled: () -> Boolean): Result<File> {
            calls++
            val bytes = payload() ?: return Result.failure(IOException("sem rede"))
            ZipOutputStream(dest.outputStream()).use { z -> z.putNextEntry(ZipEntry("core_libretro_android.so")); z.write(bytes); z.closeEntry() }
            onProgress(Progress(10, 10, 0))
            return Result.success(dest)
        }
    }

    private class FakeRemote(var lastModified: String? = "v1") : CoreRemote {
        override fun info(url: String) = RemoteInfo(lastModified, 1234)
    }

    private fun manager(fetcher: CoreFetcher, remote: CoreRemote = FakeRemote()) = CoreManager(tmp.root, fetcher, remote)

    @Test fun startsNotInstalled() = assertEquals(CoreState.NotInstalled, manager(FakeFetcher { elf(183) }).state("snes9x"))

    @Test fun installThenInstalled() = runTest {
        val m = manager(FakeFetcher { elf(183) })
        assertTrue(m.install("snes9x").isSuccess)
        assertEquals(CoreState.Installed("v1"), m.state("snes9x"))
        assertTrue(m.corePath("snes9x")!!.exists())
    }

    @Test fun failedVerifyIsError() = runTest {
        val m = manager(FakeFetcher { elf(62) })
        assertTrue(m.install("snes9x").isFailure)
        assertTrue(m.state("snes9x") is CoreState.Error)
        assertEquals(null, m.corePath("snes9x"))
    }

    @Test fun networkErrorIsError() = runTest {
        val m = manager(FakeFetcher { null })
        assertTrue(m.install("snes9x").isFailure)
        assertTrue(m.state("snes9x") is CoreState.Error)
    }

    @Test fun updateDetectedByLastModified() = runTest {
        val remote = FakeRemote("v1")
        val m = manager(FakeFetcher { elf(183) }, remote)
        m.install("snes9x")
        remote.lastModified = "v2"
        m.checkUpdates()
        assertEquals(CoreState.UpdateAvailable("v1", "v2"), m.state("snes9x"))
    }

    @Test fun removeDeletes() = runTest {
        val m = manager(FakeFetcher { elf(183) })
        m.install("snes9x")
        m.remove("snes9x")
        assertEquals(CoreState.NotInstalled, m.state("snes9x"))
        assertFalse(File(tmp.root, "snes9x_libretro_android.so").exists())
    }

    @Test fun stateSurvivesNewInstance() = runTest {
        manager(FakeFetcher { elf(183) }).install("snes9x")
        assertEquals(CoreState.Installed("v1"), manager(FakeFetcher { elf(183) }).state("snes9x"))
    }

    @Test fun unknownCoreFails() = runTest { assertTrue(manager(FakeFetcher { elf(183) }).install("naoexiste").isFailure) }
}
