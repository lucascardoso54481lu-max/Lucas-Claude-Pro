package com.lucas.lpps3.feature.emulators.select

import com.lucas.lpps3.feature.emulators.config.EmulatorDef
import com.lucas.lpps3.feature.emulators.config.RomArg
import com.lucas.lpps3.feature.emulators.config.RomMode
import org.junit.Assert.assertEquals
import org.junit.Test

class EmulatorResolverTest {
    private fun e(id: String) = EmulatorDef(id, id, "pkg.$id", rom = RomArg(RomMode.DataUri))
    private val duck = e("duckstation")
    private val ra = e("retroarch")
    private val list = listOf(duck, ra)
    private val all = setOf("pkg.duckstation", "pkg.retroarch")

    @Test fun defaultIsFirstInstalled() = assertEquals(Resolution.Use(duck), EmulatorResolver.resolve(list, null, null, all))

    @Test fun gameOverrideWins() = assertEquals(Resolution.Use(ra), EmulatorResolver.resolve(list, "retroarch", "duckstation", all))

    @Test fun systemOverrideBeatsDefault() = assertEquals(Resolution.Use(ra), EmulatorResolver.resolve(list, null, "retroarch", all))

    // Revisão da etapa 5: sem escolha explícita, usar o próximo instalado não é aviso.
    @Test fun uninstalledDefaultFallsBackSilently() =
        assertEquals(Resolution.Use(ra), EmulatorResolver.resolve(list, null, null, setOf("pkg.retroarch")))

    @Test fun chosenUninstalledFallsBackToFirstInstalled() =
        assertEquals(Resolution.Use(duck, fallbackFrom = ra), EmulatorResolver.resolve(list, "retroarch", null, setOf("pkg.duckstation")))

    @Test fun unknownOverrideIgnored() = assertEquals(Resolution.Use(duck), EmulatorResolver.resolve(list, "sumiu", null, all))

    @Test fun noneInstalled_suggestsFirst() = assertEquals(Resolution.NoneInstalled(duck), EmulatorResolver.resolve(list, null, null, emptySet()))

    @Test fun emptyCandidates_unknown() = assertEquals(Resolution.Unknown, EmulatorResolver.resolve(emptyList(), null, null, all))
}
