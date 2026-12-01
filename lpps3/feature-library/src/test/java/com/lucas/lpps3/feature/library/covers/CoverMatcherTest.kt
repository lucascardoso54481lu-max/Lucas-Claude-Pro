package com.lucas.lpps3.feature.library.covers

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class CoverMatcherTest {
    private val index = listOf(
        "Super Mario World (Europe)",
        "Super Mario World (USA)",
        "Super Mario World (Europe) (Rev 1)",
        "Super Mario All-Stars + Super Mario World (USA)",
        "Legend of Zelda, The - A Link to the Past (Europe)",
        "Legend of Zelda, The - A Link to the Past (USA)",
        "Donkey Kong Country (USA) (Rev 2)",
        "Donkey Kong Country (USA)",
        "Chrono Trigger (USA)",
        "Pokemon - Emerald Version (USA, Europe)",
        "Street Fighter II Turbo (USA)",
        "Mega Man X (USA)",
    )

    @Test fun exactNameWins() = assertEquals("Super Mario World (Europe)", CoverMatcher.match("Super Mario World (Europe).sfc", index))

    @Test fun noTagPrefersUsa() = assertEquals("Super Mario World (USA)", CoverMatcher.match("super mario world.sfc", index))

    @Test fun articleMoved() =
        assertEquals("Legend of Zelda, The - A Link to the Past (USA)", CoverMatcher.match("The Legend of Zelda - A Link to the Past.sfc", index))

    @Test fun underscoresAndCase() = assertEquals("Chrono Trigger (USA)", CoverMatcher.match("CHRONO_TRIGGER.smc", index))

    @Test fun accentsAndPunctuation() = assertEquals("Pokemon - Emerald Version (USA, Europe)", CoverMatcher.match("Pokémon Emerald Version.gba", index))

    @Test fun prefersCleanOverRevision() = assertEquals("Donkey Kong Country (USA)", CoverMatcher.match("Donkey Kong Country.sfc", index))

    @Test fun smallDifferenceStillMatches() = assertEquals("Street Fighter II Turbo (USA)", CoverMatcher.match("Street Fighter 2 Turbo.sfc", index))

    @Test fun unrelatedNameNoMatch() = assertNull(CoverMatcher.match("Jogo Que Nao Existe.sfc", index))

    @Test fun doesNotTakeCompilationForSingleGame() = assertEquals("Mega Man X (USA)", CoverMatcher.match("Mega Man X.sfc", index))
}
