package com.lucas.lpps3.feature.emulators.cores

import org.junit.Assert.assertEquals
import org.junit.Test

class EngineChoiceTest {
    @Test fun recommendedCoreWhenInstalled() =
        assertEquals(Engine.Core("swanstation"), EngineChoice.decide("PS1", null, null, setOf("swanstation", "pcsx_rearmed")))

    @Test fun otherInstalledCoreWhenRecommendedMissing() =
        assertEquals(Engine.Core("pcsx_rearmed"), EngineChoice.decide("PS1", null, null, setOf("pcsx_rearmed")))

    @Test fun externalWhenNoCoreInstalled() = assertEquals(Engine.External, EngineChoice.decide("PS1", null, null, emptySet()))

    @Test fun gameOverrideCoreWins() =
        assertEquals(Engine.Core("pcsx_rearmed"), EngineChoice.decide("PS1", "core:pcsx_rearmed", "core:swanstation", setOf("swanstation", "pcsx_rearmed")))

    @Test fun overrideToExternalApp() = assertEquals(Engine.External, EngineChoice.decide("PS1", null, "duckstation", setOf("swanstation")))

    @Test fun chosenCoreMissingAsksDownload() =
        assertEquals(Engine.NeedCore("swanstation"), EngineChoice.decide("PS1", null, "core:swanstation", emptySet()))

    @Test fun systemWithoutCores_external() = assertEquals(Engine.External, EngineChoice.decide("Desconhecido", null, null, emptySet()))
}
