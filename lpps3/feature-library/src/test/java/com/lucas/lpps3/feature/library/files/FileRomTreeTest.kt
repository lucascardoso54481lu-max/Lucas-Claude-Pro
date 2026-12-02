package com.lucas.lpps3.feature.library.files

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

class FileRomTreeTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun zip(file: File, vararg names: String) = ZipOutputStream(file.outputStream()).use { z ->
        names.forEach { z.putNextEntry(ZipEntry(it)); z.write(ByteArray(10)); z.closeEntry() }
    }

    @Test fun listsChildrenWithFileUrisAndRealPaths() {
        val root = tmp.newFolder("Download")
        File(root, "Jogo.gba").writeBytes(ByteArray(3))
        File(root, "PS1").mkdir()
        val tree = FileRomTree()
        val kids = tree.children(root.absolutePath).associateBy { it.name }
        val game = kids.getValue("Jogo.gba")
        assertEquals(File(root, "Jogo.gba").absolutePath, game.id)
        assertEquals(File(root, "Jogo.gba").toURI().toString().replace("file:/", "file:///"), game.uri)
        assertEquals(3L, game.size)
        assertTrue(kids.getValue("PS1").isDirectory)
        assertEquals(game.id, tree.realPath(game))
    }

    @Test fun missingFolderThrowsSoNothingIsDeleted() {
        val tree = FileRomTree()
        val result = runCatching { tree.children(File(tmp.root, "nao-existe").absolutePath) }
        assertTrue(result.isFailure)
    }

    @Test fun zipEntryNamesReadsCentralDirectory() {
        val z = File(tmp.root, "pack.zip")
        zip(z, "a/Mario.nes", "b/Zelda.nes", "leia.txt")
        val tree = FileRomTree()
        val entry = tree.children(tmp.root.absolutePath).first { it.name == "pack.zip" }
        assertEquals(listOf("a/Mario.nes", "b/Zelda.nes", "leia.txt"), tree.zipEntryNames(entry.uri, max = 10))
        assertEquals(listOf("a/Mario.nes"), tree.zipEntryNames(entry.uri, max = 1))
    }

    @Test fun readTextAndBadZip() {
        val f = File(tmp.root, "x.cue").apply { writeText("FILE \"x.bin\" BINARY") }
        val tree = FileRomTree()
        val entry = tree.children(tmp.root.absolutePath).first()
        assertEquals("FILE \"x.bin\" BINARY", tree.readText(entry.uri))
        assertEquals(emptyList<String>(), tree.zipEntryNames(entry.uri))
        assertNull(tree.readText("file:///nao/existe.cue"))
        f.delete()
    }
}
