package com.lucas.lpps3.feature.settings.miui

/** Passos para a MIUI não atrapalhar a launcher. */
enum class MiuiStep { Battery, Autostart, BackgroundPopups, Overlay, DoNotDisturb }

/** [done] null = o Android não deixa conferir (o usuário confere na tela). */
data class StepStatus(val step: MiuiStep, val done: Boolean?)

object MiuiSteps {
    private val miuiOnly = setOf(MiuiStep.Autostart, MiuiStep.BackgroundPopups)

    fun ordered(isMiui: Boolean): List<MiuiStep> =
        MiuiStep.entries.filter { isMiui || it !in miuiOnly }

    fun title(step: MiuiStep): String = when (step) {
        MiuiStep.Battery -> "Sem limite de bateria"
        MiuiStep.Autostart -> "Inicialização automática"
        MiuiStep.BackgroundPopups -> "Abrir janelas em segundo plano"
        MiuiStep.Overlay -> "Mostrar sobre outros apps"
        MiuiStep.DoNotDisturb -> "Acesso ao Não Perturbe"
    }

    fun help(step: MiuiStep): String = when (step) {
        MiuiStep.Battery -> "Evita que a MIUI feche a launcher enquanto você joga. Escolha \"Sem restrições\"."
        MiuiStep.Autostart -> "Deixa a launcher voltar sozinha depois de reiniciar o celular. Ligue a chave do LPPS3."
        MiuiStep.BackgroundPopups -> "Deixa a launcher abrir o emulador e voltar para a frente. Permita \"Abrir novas janelas em segundo plano\"."
        MiuiStep.Overlay -> "Ajuda a launcher a voltar para a frente quando o jogo fecha. Ligue a permissão."
        MiuiStep.DoNotDisturb -> "Necessário para o modo jogo ligar o Não Perturbe sozinho. Ligue para o LPPS3."
    }

    fun progress(statuses: List<StepStatus>): String =
        "${statuses.count { it.done == true }} de ${statuses.size} confirmados"
}
