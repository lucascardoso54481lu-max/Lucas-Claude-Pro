package com.lucas.lpps3.feature.settings.miui

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class MiuiStepsTest {
    @Test fun miuiOrder() = assertEquals(
        listOf(MiuiStep.Battery, MiuiStep.Autostart, MiuiStep.BackgroundPopups, MiuiStep.Overlay, MiuiStep.DoNotDisturb),
        MiuiSteps.ordered(isMiui = true),
    )

    @Test fun nonMiuiSkipsMiuiOnlySteps() = assertEquals(
        listOf(MiuiStep.Battery, MiuiStep.Overlay, MiuiStep.DoNotDisturb),
        MiuiSteps.ordered(isMiui = false),
    )

    @Test fun everyStepHasHelpText() = MiuiStep.entries.forEach {
        assertTrue(MiuiSteps.title(it).isNotBlank())
        assertTrue(MiuiSteps.help(it).isNotBlank())
    }

    @Test fun progressCountsOnlyKnownDone() {
        val statuses = listOf(StepStatus(MiuiStep.Battery, true), StepStatus(MiuiStep.Autostart, null), StepStatus(MiuiStep.Overlay, false))
        assertEquals("1 de 3 confirmados", MiuiSteps.progress(statuses))
    }
}
