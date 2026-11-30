package com.lucas.lpps3.feature.settings.backup

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class BackupCodecTest {
    private val game = GameUserData("SNES", "Jogo (USA).sfc", favorite = true, playTimeMs = 3_600_000, lastPlayedAt = 1_700_000_000_000, emulatorOverride = "snes9x-ex", customCover = "content://cover")
    private val backup = Backup(settings = mapOf("color" to "Purple", "sounds" to "off"), systemEmulators = mapOf("PS1" to "retroarch"), games = listOf(game))

    @Test fun roundTrip() = assertEquals(backup, BackupCodec.decode(BackupCodec.encode(backup)).getOrThrow())

    @Test fun rejectsOtherFormat() = assertTrue(BackupCodec.decode("""{"format":"outra-coisa","version":1,"settings":{},"systemEmulators":{},"games":[]}""").isFailure)

    @Test fun rejectsNewerVersion() = assertTrue(BackupCodec.decode("""{"format":"lpps3-backup","version":2,"settings":{},"systemEmulators":{},"games":[]}""").isFailure)

    @Test fun rejectsGarbage() = assertTrue(BackupCodec.decode("isto não é json").isFailure)

    // Review Focus 1: casa por sistema + nome do arquivo, mesmo com outra pasta (outro uri).
    @Test fun matchesBySystemAndFileName() {
        val current = listOf(CurrentGame("content://nova/SNES/Jogo%20(USA).sfc", "SNES", "Jogo (USA).sfc"))
        assertEquals(mapOf("content://nova/SNES/Jogo%20(USA).sfc" to game), BackupCodec.matchGames(listOf(game), current))
    }

    @Test fun unmatchedIgnored() {
        val current = listOf(CurrentGame("u", "GBA", "Jogo (USA).sfc"), CurrentGame("v", "SNES", "Outro.sfc"))
        assertTrue(BackupCodec.matchGames(listOf(game), current).isEmpty())
    }

    // Revisão da etapa 6, item 1: JSON qualquer (ou o emulators.json) não é backup.
    @Test fun rejectsEmptyObject() = assertTrue(BackupCodec.decode("{}").isFailure)

    @Test fun rejectsEmulatorsJson() =
        assertTrue(BackupCodec.decode("""{"version":1,"systems":[{"system":"NES","emulators":[]}]}""").isFailure)

    // Revisão da etapa 6, item 2: mensagem em português, sem texto técnico.
    @Test fun garbageGivesFriendlyMessage() =
        assertEquals("Este arquivo não é um backup do LPPS3.", BackupCodec.decode("isto não é json").exceptionOrNull()?.message)
}
