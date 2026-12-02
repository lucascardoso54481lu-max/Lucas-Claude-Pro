package com.lucas.lpps3.feature.assistant

import com.lucas.lpps3.feature.assistant.weather.DayForecast
import com.lucas.lpps3.feature.assistant.weather.Weather
import com.lucas.lpps3.feature.assistant.weather.WeatherResult
import com.lucas.lpps3.feature.library.scan.IgnoreReason
import com.lucas.lpps3.feature.library.scan.IgnoredFile
import com.lucas.lpps3.feature.library.scan.ScanLog
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AssistantTest {

    private class FakeTools(
        var library: LibraryFacts = LibraryFacts(folderChosen = true, folderAccessOk = true, downloadsAccess = true, games = 12, lastScan = null),
        var weather: WeatherFacts = WeatherFacts(null, "Sem internet para buscar o clima."),
        var controllers: ControllerFacts = ControllerFacts(emptyList()),
        var system: SystemFacts = SystemFacts(2_000, 6_000, false, 30_000, batteryOptimized = true, isMiui = true),
        var emulators: Map<String, EmulatorFacts> = emptyMap(),
        var analog: AnalogFacts = AnalogFacts(emptyList(), eightWay = true, deadzonePercent = 25),
    ) : AssistantTools {
        override suspend fun diagnoseAnalog() = analog.also { called += "diagnoseAnalog" }
        val called = mutableListOf<String>()
        override suspend fun getWeather() = weather.also { called += "getWeather" }
        override suspend fun diagnoseLibrary() = library.also { called += "diagnoseLibrary" }
        override suspend fun diagnoseEmulator(systemId: String) = emulators[systemId].also { called += "diagnoseEmulator:$systemId" }
        override suspend fun diagnoseController() = controllers.also { called += "diagnoseController" }
        override suspend fun diagnoseSystem() = system.also { called += "diagnoseSystem" }
    }

    @Test fun lostFolderPermissionIsExplainedWithFixButton() = runTest {
        val tools = FakeTools(LibraryFacts(folderChosen = true, folderAccessOk = false, downloadsAccess = false, games = 0, lastScan = null))
        val reply = Assistant(tools).answer("meus jogos não estão aparecendo")
        assertEquals(listOf("diagnoseLibrary"), tools.called)
        assertTrue(reply.text, reply.text.contains("perdeu o acesso"))
        assertEquals(ActionKind.PickRomFolder, reply.actions.first().kind)
        assertEquals("Liberar pasta", reply.actions.first().label)
    }

    @Test fun noFolderAtAll() = runTest {
        val tools = FakeTools(LibraryFacts(folderChosen = false, folderAccessOk = false, downloadsAccess = false, games = 0, lastScan = null))
        val reply = Assistant(tools).answer("nao acho minhas roms")
        assertTrue(reply.actions.map { it.kind }.containsAll(listOf(ActionKind.PickRomFolder, ActionKind.AllowDownloads)))
    }

    @Test fun ignoredDiscsAreExplainedFromTheScanLog() = runTest {
        val log = ScanLog(0, listOf("Download"), 3, 0, 0, 0, listOf(IgnoredFile("Download/God.iso", IgnoreReason.DiscNeedsSystemFolder)))
        val tools = FakeTools(LibraryFacts(true, true, true, 0, log))
        val reply = Assistant(tools).answer("o jogo que eu baixei sumiu")
        assertTrue(reply.text, reply.text.contains("God.iso"))
        assertTrue(reply.text, reply.text.contains("pasta com o nome do console"))
        assertTrue(reply.actions.any { it.kind == ActionKind.OpenScanReport })
    }

    @Test fun weatherUsesTheTool() = runTest {
        val w = Weather(24, 61, true, listOf(DayForecast("2026-12-02", 61, 27, 18), DayForecast("2026-12-03", 0, 29, 19)))
        val tools = FakeTools(weather = WeatherFacts(WeatherResult(w, "Campinas", 0, stale = false), null))
        val reply = Assistant(tools).answer("Como está o clima?")
        assertEquals(listOf("getWeather"), tools.called)
        assertTrue(reply.text, reply.text.startsWith("Agora em Campinas: Chuva fraca, 24°."))
        assertTrue(reply.text, reply.text.contains("Amanhã: Céu limpo, 19° a 29°"))
    }

    @Test fun weatherProblemOffersFixes() = runTest {
        val reply = Assistant(FakeTools()).answer("vai chover hoje?")
        assertTrue(reply.text.contains("Sem internet"))
        assertTrue(reply.actions.any { it.kind == ActionKind.TypeCity })
    }

    @Test fun noControllerConnected() = runTest {
        val tools = FakeTools()
        val reply = Assistant(tools).answer("meu controle não funciona")
        assertEquals(listOf("diagnoseController"), tools.called)
        assertTrue(reply.text.contains("Nenhum controle"))
        assertTrue(reply.actions.any { it.kind == ActionKind.OpenControllerTest })
    }

    @Test fun controllerListed() = runTest {
        val tools = FakeTools(controllers = ControllerFacts(listOf(ControllerFact("Wireless Controller", "genérico", "Bluetooth", customProfile = false))))
        val reply = Assistant(tools).answer("controle")
        assertTrue(reply.text, reply.text.contains("Wireless Controller (Bluetooth"))
    }

    @Test fun pspEmulatorQuestion() = runTest {
        val psp = EmulatorFacts(
            "PSP", "PSP",
            cores = listOf(CoreFact("ppsspp", "PPSSPP", installed = false, partial = false, requiredBiosMissing = emptyList())),
            apps = listOf(AppFact("PPSSPP", "org.ppsspp.ppsspp", installed = false)),
        )
        val tools = FakeTools(emulators = mapOf("PSP" to psp))
        val reply = Assistant(tools).answer("Qual emulador usar pro PSP?")
        assertEquals(listOf("diagnoseEmulator:PSP"), tools.called)
        assertTrue(reply.text, reply.text.contains("PPSSPP"))
        assertTrue(reply.actions.any { it.kind == ActionKind.OpenManager })
        assertTrue(reply.actions.any { it.kind == ActionKind.OpenPlayStore && it.arg == "org.ppsspp.ppsspp" && it.label == "Instalar PPSSPP" })
    }

    @Test fun ps1MissingBios() = runTest {
        val ps1 = EmulatorFacts("PS1", "PlayStation", listOf(CoreFact("swanstation", "SwanStation", installed = true, partial = false, requiredBiosMissing = listOf("scph5501.bin"))), emptyList())
        val reply = Assistant(FakeTools(emulators = mapOf("PS1" to ps1))).answer("meu jogo de ps1 não abre")
        assertTrue(reply.text, reply.text.contains("scph5501.bin"))
    }

    @Test fun analogQuestionUsesTheLog() = runTest {
        val tools = FakeTools(
            analog = AnalogFacts(
                listOf(
                    AnalogApplied("Super Mario 64", "N64", "Motor embutido", "Analógico nativo", "analógico enviado como analógico", 0),
                    AnalogApplied("Mario Kart DS", "NDS", "melonDS", "Analógico = Setinha", "melonDS: passo a passo mostrado, mas o jogo foi aberto sem confirmar", 0),
                ),
                eightWay = true, deadzonePercent = 25,
            ),
        )
        val reply = Assistant(tools).answer("Meu analógico não funciona no Mario Kart DS")
        assertEquals(listOf("diagnoseAnalog"), tools.called)
        assertTrue(reply.text, reply.text.contains("Mario Kart DS"))
        assertTrue(reply.text, reply.text.contains("sem confirmar"))
        assertTrue(reply.actions.any { it.kind == ActionKind.OpenControllerTest })
    }

    @Test fun analogWithoutHistory() = runTest {
        val reply = Assistant(FakeTools()).answer("o analógico não funciona")
        assertTrue(reply.text, reply.text.contains("Start"))
    }

    @Test fun systemStatus() = runTest {
        val reply = Assistant(FakeTools()).answer("o celular está lento, quanto de memória tem?")
        assertTrue(reply.text, reply.text.contains("RAM livre: 2,0 de 5,9 GB"))
        assertTrue(reply.actions.any { it.kind == ActionKind.OpenMiuiAssistant })
    }

    @Test fun faqAnswersWithoutTools() = runTest {
        val tools = FakeTools()
        val reply = Assistant(tools).answer("como faço pra pular a abertura?")
        assertTrue(tools.called.isEmpty())
        assertTrue(reply.text, reply.text.contains("Tela de abertura"))
    }

    @Test fun unknownSuggestsTopics() = runTest {
        val reply = Assistant(FakeTools()).answer("qual a capital da França")
        assertTrue(reply.text.contains("Não entendi"))
    }

    @Test fun faqHasAtLeast15UniqueEntries() {
        assertTrue(Faq.entries.size >= 15)
        assertEquals(Faq.entries.size, Faq.entries.map { it.id }.toSet().size)
        Faq.entries.forEach { assertTrue(it.id, it.keywords.isNotEmpty() && it.answer.length > 20) }
    }

    @Test fun everyFaqIsReachableByItsQuestion() = runTest {
        Faq.entries.forEach { e ->
            val reply = Assistant(FakeTools()).answer(e.question)
            assertEquals(e.id, e.answer, reply.text)
        }
    }
}
