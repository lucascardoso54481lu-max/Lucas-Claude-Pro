package com.lucas.lpps3.ui.remap

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lucas.lpps3.R
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.ui.theme.Lpps3Colors
import kotlinx.coroutines.delay

private const val DONE_RETURN_MS = 1_500L

/** "Aperte o botão para: …" — um passo por ação. Enquanto ativo, o controle não navega. */
@Composable
fun RemapScreen(
    descriptor: String,
    onFinished: () -> Unit,
    viewModel: RemapViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    DisposableEffect(descriptor) {
        viewModel.start(descriptor)
        // Ao sair da tela (inclusive por Cancelar), o controle volta a navegar.
        onDispose { viewModel.cancel() }
    }
    LaunchedEffect(state.done) {
        if (state.done) {
            delay(DONE_RETURN_MS)
            onFinished()
        }
    }

    Column(
        Modifier.fillMaxSize().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
    ) {
        Text(stringResource(R.string.remap_title), color = Lpps3Colors.TextSecondary, fontSize = 16.sp)
        val step = state.step
        if (state.done || step == null) {
            Text(stringResource(R.string.remap_done), color = Lpps3Colors.TextPrimary, fontSize = 28.sp, fontWeight = FontWeight.Bold)
        } else {
            Text(stringResource(R.string.remap_press_for), color = Lpps3Colors.TextSecondary, fontSize = 18.sp)
            Text(actionLabel(step), color = Lpps3Colors.Accent, fontSize = 34.sp, fontWeight = FontWeight.Bold)
            if (state.keyAlreadyUsed) {
                Text(stringResource(R.string.remap_key_used), color = Lpps3Colors.TextPrimary, fontSize = 15.sp)
            }
            Text(
                stringResource(R.string.remap_progress, state.stepIndex + 1, state.totalSteps),
                color = Lpps3Colors.TextSecondary,
                fontSize = 14.sp,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                TouchButton(stringResource(R.string.remap_skip)) { viewModel.skip() }
                TouchButton(stringResource(R.string.remap_reset)) { viewModel.resetToDefault() }
                TouchButton(stringResource(R.string.remap_cancel)) { onFinished() }
            }
        }
    }
}

@Composable
private fun actionLabel(action: LauncherAction): String = stringResource(
    when (action) {
        LauncherAction.Confirm -> R.string.action_confirm
        LauncherAction.Back -> R.string.action_back
        LauncherAction.Options -> R.string.action_options
        LauncherAction.Search -> R.string.action_search
        LauncherAction.PrevCategory -> R.string.action_prev_category
        LauncherAction.NextCategory -> R.string.action_next_category
        LauncherAction.Up -> R.string.action_up
        LauncherAction.Down -> R.string.action_down
        LauncherAction.Left -> R.string.action_left
        LauncherAction.Right -> R.string.action_right
        LauncherAction.Assistant -> R.string.action_assistant
        LauncherAction.Voice -> R.string.action_voice
        LauncherAction.Favorite -> R.string.action_favorite
        LauncherAction.Sort -> R.string.action_sort
    },
)

@Composable
private fun TouchButton(text: String, onClick: () -> Unit) {
    Text(
        text,
        color = Lpps3Colors.TextPrimary,
        fontSize = 15.sp,
        modifier = Modifier
            .background(Lpps3Colors.Surface, RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 20.dp, vertical = 10.dp),
    )
}
