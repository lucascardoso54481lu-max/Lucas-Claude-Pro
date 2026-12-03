package com.lucas.lpps3.launch

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.ui.components.MenuPill
import com.lucas.lpps3.core.ui.components.lpps3Panel
import kotlinx.coroutines.flow.Flow

enum class GuideChoice { Configured, OpenOnce, Cancel }

/** Passo a passo (pelo controle) para o analógico funcionar como setinha num emulador de fora. */
@Composable
fun AnalogGuideScreen(guide: LaunchOutcome.AnalogGuide, actions: Flow<LauncherAction>, onChoice: (GuideChoice) -> Unit) {
    val choose by rememberUpdatedState(onChoice)
    var focused by remember { mutableIntStateOf(0) }
    val options = listOf(
        GuideChoice.Configured to "Já configurei — abrir o jogo",
        GuideChoice.OpenOnce to "Abrir o jogo agora (lembrar depois)",
        GuideChoice.Cancel to "Voltar",
    )
    LaunchedEffect(guide) {
        actions.collect { a ->
            when (a) {
                LauncherAction.Up -> focused = (focused - 1).coerceAtLeast(0)
                LauncherAction.Down -> focused = (focused + 1).coerceAtMost(options.size - 1)
                LauncherAction.Confirm -> choose(options[focused].first)
                LauncherAction.Back -> choose(GuideChoice.Cancel)
                else -> Unit
            }
        }
    }
    // Os botões ficam no fim: rola até eles quando o foco muda (o texto pode passar da altura da tela).
    val scroll = androidx.compose.foundation.rememberScrollState()
    LaunchedEffect(focused, scroll.maxValue) { scroll.animateScrollTo(scroll.maxValue) }
    Box(Modifier.fillMaxSize().padding(vertical = 12.dp), contentAlignment = Alignment.Center) {
        Column(
            Modifier.widthIn(max = 720.dp).lpps3Panel().verticalScroll(scroll).padding(horizontal = 28.dp, vertical = 22.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text("🕹 Analógico como setinha no ${guide.emulatorName}", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.SemiBold)
            Text(
                "O LPPS3 não consegue mudar os controles de outro app. Faça isto uma vez dentro do ${guide.emulatorName}:",
                color = Color.White.copy(alpha = 0.75f),
                fontSize = 15.sp,
            )
            guide.steps.forEachIndexed { i, step -> Text("${i + 1}. $step", color = Color.White, fontSize = 16.sp, lineHeight = 22.sp) }
            Text(
                "Dica: no motor embutido do LPPS3 isso já é automático (Gerenciador de Emuladores → baixe o núcleo).",
                color = Color.White.copy(alpha = 0.6f),
                fontSize = 13.sp,
                modifier = Modifier.padding(top = 4.dp, bottom = 6.dp),
            )
            options.forEachIndexed { i, (c, label) -> MenuPill(label, i == focused, onClick = { choose(c) }, fontSize = 17) }
        }
    }
}
