package com.lucas.lpps3.launch

import com.lucas.lpps3.core.input.analog.AnalogMode

/** O que dá para fazer com o analógico num emulador de fora (o LPPS3 não mexe nas entradas de outro app). */
data class ExternalAnalogPlan(val needsGuide: Boolean, val how: String, val steps: List<String> = emptyList())

object ExternalAnalog {

    fun plan(packageName: String, emulatorName: String, mode: AnalogMode): ExternalAnalogPlan {
        if (packageName.startsWith("com.retroarch")) {
            // Conferido no código do RetroArch (configuration.c): o padrão de cada porta é ANALOG_DPAD_LSTICK (= 1).
            // A config dele fica em Android/data, que o Android 11 não deixa outro app escrever: então só registramos.
            return ExternalAnalogPlan(
                needsGuide = false,
                how = if (mode == AnalogMode.Native) {
                    "RetroArch: o núcleo recebe o analógico normalmente."
                } else {
                    "RetroArch: analógico esquerdo = setinha já é o padrão dele (input_player1_analog_dpad_mode = 1). " +
                        "Se você mudou, volte em Configurações → Entrada → Controles da porta 1 → Modo analógico para digital → Analógico esquerdo."
                },
            )
        }
        if (mode == AnalogMode.Native) return ExternalAnalogPlan(false, "$emulatorName: analógico nativo (o emulador usa o analógico do jeito dele).")

        val steps = when (packageName) {
            // TODO(verificar): nomes dos menus conferidos só pela descrição dos apps, não no código-fonte atual.
            "me.magnum.melonds" -> listOf(
                "Abra o melonDS e entre nas Configurações (ícone de engrenagem).",
                "Vá em Entrada (Input) → Mapeamento de teclas.",
                "Toque em Cima e empurre o analógico esquerdo para cima. Repita em Baixo, Esquerda e Direita.",
                "Se o melonDS só aceitar botões, deixe a setinha como está e use o motor embutido do LPPS3 para jogos de DS (ele já faz o analógico virar setinha).",
            )
            "com.dsemu.drastic" -> listOf(
                "Abra o DraStic e toque em Menu (ou aperte o botão de menu no jogo).",
                "Entre em Controles → Mapear controle (Map Controller).",
                "Escolha Cima e empurre o analógico esquerdo para cima. Repita em Baixo, Esquerda e Direita.",
                "Saia salvando. Vale para todos os jogos do DraStic.",
            )
            "com.github.stenzek.duckstation" -> listOf(
                "Abra o DuckStation → Configurações → Controles.",
                "No Controle 1, escolha o tipo \"Analog Controller\" (DualShock) se o jogo tiver analógico.",
                "Para jogos sem analógico, mapeie Cima/Baixo/Esquerda/Direita no analógico esquerdo.",
            )
            else -> listOf(
                "Abra o $emulatorName e procure as configurações de controle (Controles, Entrada ou Input).",
                "Mapeie Cima, Baixo, Esquerda e Direita empurrando o analógico esquerdo em cada direção.",
                "Se houver uma opção \"analógico como D-pad\", ligue ela.",
            )
        }
        return ExternalAnalogPlan(
            needsGuide = true,
            how = "$emulatorName: a launcher não consegue escrever a configuração dele (fica na pasta privada do app); mostrado o passo a passo para mapear o analógico como setinha.",
            steps = steps,
        )
    }
}
