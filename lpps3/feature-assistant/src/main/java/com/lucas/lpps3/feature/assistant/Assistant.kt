package com.lucas.lpps3.feature.assistant

import com.lucas.lpps3.feature.assistant.weather.WeatherCodes
import com.lucas.lpps3.feature.library.scan.IgnoreReason
import java.util.Locale

/**
 * Assistente offline: um roteador por palavras-chave escolhe a ferramenta (que lê o app de verdade)
 * ou uma resposta pronta do [Faq]. Nunca afirma nada sobre o app sem chamar a ferramenta.
 */
class Assistant(private val tools: AssistantTools) {

    private enum class Topic { Weather, Library, Controller, Emulator, System, Analog, Greeting, Thanks }

    private val topicKeywords: Map<Topic, List<String>> = mapOf(
        Topic.Weather to listOf("clima", "tempo hoje", "previsao", "chover", "chuva", "temperatura", "frio", "calor", "sol"),
        Topic.Library to listOf("aparec", "sumiu", "sumiram", "rom", "roms", "biblioteca", "nao acho", "nao encontr", "baixei", "nenhum jogo", "reconhec", "lista de jogos"),
        Topic.Controller to listOf("controle", "joystick", "gamepad", "manete", "bluetooth", "nao conecta"),
        Topic.Emulator to listOf("emulador", "nucleo", "core", "nao abre", "nao roda", "rodar", "qual usar", "travando no jogo"),
        Topic.System to listOf("memoria", "ram", "armazenamento", "espaco", "lento", "travando", "celular", "bateria", "miui"),
        Topic.Analog to listOf("analogico", "stick", "setinha", "direcional", "alavanca"),
        Topic.Greeting to listOf("oi", "ola", "bom dia", "boa tarde", "boa noite", "e ai"),
        Topic.Thanks to listOf("obrigado", "obrigada", "valeu", "vlw"),
    )

    suspend fun answer(question: String): Reply {
        val q = Text.normalize(question)
        val system = Text.system(q)
        val topicScores = topicKeywords.mapValues { (_, k) -> Text.hits(q, k) }.toMutableMap()
        if (system != null) topicScores[Topic.Emulator] = (topicScores[Topic.Emulator] ?: 0) + 2
        // Falar do analógico é sempre sobre o analógico, mesmo citando o console.
        if ((topicScores[Topic.Analog] ?: 0) > 0) topicScores[Topic.Analog] = (topicScores[Topic.Analog] ?: 0) + 2
        val (topic, topicScore) = topicScores.maxBy { it.value }
        val faq = Faq.entries.map { it to Text.hits(q, it.keywords) }.maxBy { it.second }

        return when {
            faq.second > 0 && faq.second >= topicScore -> Reply(faq.first.answer, faq.first.actions)
            topicScore == 0 -> unknown()
            else -> when (topic) {
                Topic.Weather -> weather()
                Topic.Library -> library()
                Topic.Controller -> controller()
                Topic.Emulator -> emulator(system)
                Topic.System -> system()
                Topic.Analog -> analog(q)
                Topic.Greeting -> Reply("Oi! Posso ver o clima, descobrir por que um jogo não aparece, checar o controle, os emuladores e o celular.")
                Topic.Thanks -> Reply("De nada! É só chamar.")
            }
        }
    }

    private fun unknown() = Reply(
        "Não entendi. Posso ajudar com: clima, jogos que não aparecem, controle, qual emulador usar e como está o celular.",
    )

    // ---- Ferramentas ----------------------------------------------------------------------------

    private suspend fun weather(): Reply {
        val f = tools.getWeather()
        val r = f.result ?: return Reply(
            f.problem ?: "Não consegui o clima agora.",
            listOf(AssistantAction("Usar localização", ActionKind.UseLocation), AssistantAction("Digitar cidade", ActionKind.TypeCity)),
            tool = "getWeather",
        )
        val w = r.weather
        val text = buildString {
            append("Agora em ${r.placeName}: ${WeatherCodes.text(w.code)}, ${w.temperatureC}°.")
            w.days.getOrNull(0)?.let { append(" Hoje: ${it.minC}° a ${it.maxC}°.") }
            w.days.getOrNull(1)?.let { append(" Amanhã: ${WeatherCodes.text(it.code)}, ${it.minC}° a ${it.maxC}°.") }
            if (r.stale) append(" (sem internet agora; dados da última busca)")
        }
        return Reply(text, tool = "getWeather")
    }

    private suspend fun library(): Reply {
        val f = tools.diagnoseLibrary()
        val rescan = AssistantAction("Procurar jogos agora", ActionKind.Rescan)
        val report = AssistantAction("Ver relatório", ActionKind.OpenScanReport)
        val downloads = AssistantAction("Ler a pasta Download", ActionKind.AllowDownloads)
        fun r(text: String, vararg a: AssistantAction) = Reply(text, a.toList(), tool = "diagnoseLibrary")

        if (!f.folderChosen && !f.downloadsAccess) return r(
            "Nenhuma pasta de jogos está configurada. Escolha a pasta das ROMs ou deixe o LPPS3 ler a pasta Download.",
            AssistantAction("Escolher pasta", ActionKind.PickRomFolder), downloads,
        )
        if (f.folderChosen && !f.folderAccessOk) return r(
            "A launcher perdeu o acesso à pasta de ROMs (acontece depois de algumas atualizações da MIUI). Quer que eu abra o seletor para você liberar de novo?",
            AssistantAction("Liberar pasta", ActionKind.PickRomFolder),
        )
        val log = f.lastScan
        log?.error?.let { return r("A última busca de jogos parou: $it", rescan) }

        val ignored = log?.ignored.orEmpty()
        if (ignored.isNotEmpty()) {
            val top = ignored.groupBy { it.reason }.maxBy { it.value.size }
            val examples = top.value.take(3).joinToString { it.path.substringAfterLast('/') }
            val fix = when (top.key) {
                IgnoreReason.DiscNeedsSystemFolder -> " Coloque numa pasta com o nome do console (ex.: Download/PSP) e procure de novo."
                IgnoreReason.SevenZipOutsideFolder -> " Extraia ou recompacte em .zip."
                else -> ""
            }
            val head = if (f.games == 0) "Nenhum jogo foi reconhecido." else "Achei ${f.games} jogos."
            return r(
                "$head ${ignored.size} arquivo(s) ficaram de fora; o motivo mais comum: ${top.key.explain()} ($examples).$fix",
                report, rescan,
            )
        }
        if (f.games == 0) return r(
            "A pasta foi lida, mas não tem nenhum jogo. Confira se as ROMs estão nela (ou na Download) e procure de novo.",
            *listOfNotNull(rescan, downloads.takeIf { !f.downloadsAccess }).toTypedArray(),
        )
        return r(
            "Está tudo certo: ${f.games} jogos na biblioteca. Se você acabou de baixar um, toque em Procurar jogos agora." +
                if (!f.downloadsAccess) " Dica: ligue a leitura da pasta Download para os jogos baixados aparecerem sozinhos." else "",
            *listOfNotNull(rescan, downloads.takeIf { !f.downloadsAccess }).toTypedArray(),
        )
    }

    private suspend fun emulator(systemId: String?): Reply {
        if (systemId == null) return Reply("De qual console? Por exemplo: \"emulador de PSP\" ou \"meu jogo de PS1 não abre\".")
        val f = tools.diagnoseEmulator(systemId)
            ?: return Reply("Ainda não tenho emulador para esse console.", tool = "diagnoseEmulator")
        val actions = mutableListOf(AssistantAction("Abrir Gerenciador", ActionKind.OpenManager, f.systemId))
        val text = buildString {
            val core = f.cores.firstOrNull()
            if (core != null) {
                append("Para ${f.systemName}, o recomendado é o núcleo ${core.name}, que roda dentro do LPPS3")
                append(if (core.installed) " — já está baixado." else " — ainda não baixado; baixe no Gerenciador de Emuladores.")
                if (core.partial) append(" Ele é pesado e pode não rodar liso no Snapdragon 855.")
                if (core.requiredBiosMissing.isNotEmpty()) {
                    append(" Falta a BIOS obrigatória: ${core.requiredBiosMissing.joinToString()}. Importe a sua em Gerenciador → BIOS.")
                }
            }
            if (f.apps.isNotEmpty()) {
                append(if (isEmpty()) "Para ${f.systemName}: " else " ")
                append("Apps de fora: ")
                append(f.apps.joinToString { "${it.name} (${if (it.installed) "instalado" else "não instalado"})" })
                append(".")
            }
        }
        f.apps.filter { !it.installed }.take(2).forEach { actions += AssistantAction("Instalar ${it.name}", ActionKind.OpenPlayStore, it.packageName) }
        return Reply(text.ifEmpty { "Não achei emulador para ${f.systemName}." }, actions, tool = "diagnoseEmulator")
    }

    private suspend fun controller(): Reply {
        val f = tools.diagnoseController()
        val test = AssistantAction("Testar controle", ActionKind.OpenControllerTest)
        if (f.controllers.isEmpty()) return Reply(
            "Nenhum controle conectado agora. Bluetooth: coloque o controle para parear e escolha ele no Bluetooth do Android. Com fio: use um cabo USB-C OTG.",
            listOf(AssistantAction("Abrir Bluetooth", ActionKind.OpenBluetooth), test),
            tool = "diagnoseController",
        )
        val list = f.controllers.joinToString("; ") { "${it.name} (${it.connection}, tipo ${it.type}, ${if (it.customProfile) "perfil personalizado" else "perfil padrão"})" }
        return Reply(
            "Conectado: $list. Se algum botão faz a coisa errada, use Remapear botões; para ver o que cada botão manda, Testar controle.",
            listOf(test, AssistantAction("Remapear botões", ActionKind.OpenRemap)),
            tool = "diagnoseController",
        )
    }

    private suspend fun analog(q: String): Reply {
        val f = tools.diagnoseAnalog()
        val actions = listOf(AssistantAction("Testar controle", ActionKind.OpenControllerTest))
        val tips = " Para trocar só num jogo: na XMB, aperte Start no jogo → 🕹 Analógico (ou Y/△). Por console: Configurações → Analógico por console."
        if (f.recent.isEmpty()) return Reply(
            "Ainda não tenho registro de jogo aberto com o analógico. Padrão: DS, NES, SNES, GBA e Mega Drive = analógico vira setinha; N64 e PSP = analógico nativo.$tips",
            actions,
            tool = "diagnoseAnalog",
        )
        // O jogo citado na pergunta (pelas palavras do nome); sem citar, o último aberto.
        val entry = f.recent.lastOrNull { e ->
            val words = Text.normalize(e.game).trim().split(' ').filter { it.length > 2 }
            words.isNotEmpty() && words.count { q.contains(" $it ") } >= (words.size + 1) / 2
        } ?: f.recent.last()
        val text = "Em ${entry.game} (${entry.emulator}): ${entry.mode}. ${entry.how}. Zona morta ${f.deadzonePercent}%, ${if (f.eightWay) "8" else "4"} direções.$tips"
        return Reply(text.replace("..", "."), actions, tool = "diagnoseAnalog")
    }

    private suspend fun system(): Reply {
        val f = tools.diagnoseSystem()
        fun gb(mb: Long) = String.format(Locale("pt", "BR"), "%.1f", mb / 1024.0)
        val text = buildString {
            append("RAM livre: ${gb(f.ramFreeMb)} de ${gb(f.ramTotalMb)} GB.")
            if (f.lowRam) append(" Está pouca: feche apps em segundo plano.")
            append(" Espaço livre: ${gb(f.storageFreeMb)} GB.")
            if (f.storageFreeMb < 2_048) append(" Pouco espaço: jogos de disco podem não caber.")
            when (f.batteryOptimized) {
                true -> append(" A otimização de bateria${if (f.isMiui) " da MIUI" else ""} está ligada para o LPPS3: ela pode fechar a launcher.")
                false -> append(" A otimização de bateria está desligada para o LPPS3 (bom).")
                null -> Unit
            }
        }
        val actions = if (f.isMiui || f.batteryOptimized == true) listOf(AssistantAction("Assistente da MIUI", ActionKind.OpenMiuiAssistant)) else emptyList()
        return Reply(text, actions, tool = "diagnoseSystem")
    }

    companion object {
        /** Sugestões rápidas do painel. */
        val suggestions = listOf("Como está o clima?", "Meus jogos não aparecem", "Meu controle não funciona", "Qual emulador usar pro PSP?", "Como está o celular?")
    }
}
