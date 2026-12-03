package com.lucas.lpps3.ui.miui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.feature.settings.miui.MiuiIntents
import com.lucas.lpps3.feature.settings.miui.MiuiSteps
import kotlinx.coroutines.flow.Flow

/** Leva às telas da MIUI que deixam a launcher funcionar bem. Cima/Baixo escolhe, Confirmar abre, Voltar sai. */
@Composable
fun MiuiAssistantScreen(actions: Flow<LauncherAction>, onBack: () -> Unit) {
    val context = LocalContext.current
    val steps = remember { MiuiSteps.ordered(MiuiIntents.isMiui()) }
    var statuses by remember { mutableStateOf(steps.map { MiuiIntents.status(context, it) }) }
    var focused by remember { mutableIntStateOf(0) }

    // Ao voltar de uma tela de configuração, confere de novo.
    LifecycleResumeEffect(Unit) {
        statuses = steps.map { MiuiIntents.status(context, it) }
        onPauseOrDispose { }
    }

    fun open(index: Int) {
        if (!MiuiIntents.open(context, steps[index])) {
            android.widget.Toast.makeText(context, "Não encontrei essa tela neste celular.", android.widget.Toast.LENGTH_SHORT).show()
        }
    }

    LaunchedEffect(Unit) {
        actions.collect { action ->
            when (action) {
                LauncherAction.Up -> focused = (focused - 1).coerceAtLeast(0)
                LauncherAction.Down -> focused = (focused + 1).coerceAtMost(steps.size - 1)
                LauncherAction.Confirm -> open(focused)
                LauncherAction.Back -> onBack()
                else -> Unit
            }
        }
    }

    // Acompanha o passo escolhido pelo controle quando a lista passa da altura da tela.
    val scroll = androidx.compose.foundation.rememberScrollState()
    LaunchedEffect(focused, scroll.maxValue) {
        if (steps.size > 1) scroll.animateScrollTo(scroll.maxValue * focused / (steps.size - 1))
    }
    Column(
        Modifier.fillMaxSize().verticalScroll(scroll).padding(horizontal = 48.dp, vertical = 32.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text("Assistente da MIUI", color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.Light)
        Text(
            "${MiuiSteps.progress(statuses)}. Confirmar abre a tela; Voltar sai.",
            color = Color.White.copy(alpha = 0.7f),
            fontSize = 14.sp,
        )
        Spacer(Modifier.width(1.dp))
        steps.forEachIndexed { index, step ->
            val status = statuses[index]
            val isFocused = index == focused
            Row(
                Modifier
                    .fillMaxWidth()
                    .background(if (isFocused) Color.White.copy(alpha = 0.12f) else Color.Transparent, RoundedCornerShape(10.dp))
                    .clickable { focused = index; open(index) }
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).widthIn(max = 720.dp)) {
                    Text(MiuiSteps.title(step), color = Color.White, fontSize = 18.sp, fontWeight = if (isFocused) FontWeight.Medium else FontWeight.Normal)
                    Text(MiuiSteps.help(step), color = Color.White.copy(alpha = 0.7f), fontSize = 13.sp)
                }
                Text(
                    when (status.done) {
                        true -> "Feito"
                        false -> "Falta"
                        null -> "Confira na tela"
                    },
                    color = if (status.done == false) Color(0xFFFFB74D) else Color.White.copy(alpha = 0.8f),
                    fontSize = 14.sp,
                )
            }
        }
    }
}
