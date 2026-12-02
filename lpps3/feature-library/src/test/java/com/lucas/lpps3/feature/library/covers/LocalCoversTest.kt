package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class LocalCoversTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun img(path: String) = File(tmp.root, path).apply { parentFile?.mkdirs(); writeBytes(ByteArray(10)) }

    @Test fun findsImagesInDownloadAndSubfolders() {
        img("Super Mario World (USA).png")
        img("Capas/SNES/Tetris.jpg")
        img("Android/data/x/ignorado.png")
        img(".oculto/a.png")
        File(tmp.root, "jogo.sfc").writeBytes(ByteArray(10))
        val images = LocalCovers.scan(listOf(tmp.root))
        assertEquals(setOf("Super Mario World (USA)", "Tetris"), images.map { it.baseName }.toSet())
        assertEquals(GameSystem.SNES, images.first { it.baseName == "Tetris" }.system)
    }

    @Test fun acceptsEveryCommonImageType() {
        listOf("a.jpg", "b.JPEG", "c.png", "d.webp", "e.gif", "f.bmp", "g.heic", "h.heif").forEach { img(it) }
        File(tmp.root, "nao.txt").writeText("x")
        assertEquals(8, LocalCovers.scan(listOf(tmp.root)).size)
    }

    @Test fun matchesByNamePreferringTheConsoleFolder() {
        val nes = img("NES/Tetris.png")
        val snes = img("SNES/Tetris.png")
        val smw = img("Super Mario World.png")
        val images = LocalCovers.scan(listOf(tmp.root))
        val result = LocalCovers.match(
            listOf("Tetris (USA).nes" to GameSystem.NES, "Tetris (USA).sfc" to GameSystem.SNES, "Super Mario World (USA).sfc" to GameSystem.SNES, "Zelda.nes" to GameSystem.NES),
            images,
        )
        assertEquals(nes.absolutePath, result[0]?.path)
        assertEquals(snes.absolutePath, result[1]?.path)
        assertEquals(smw.absolutePath, result[2]?.path)
        assertNull(result[3])
    }
}
