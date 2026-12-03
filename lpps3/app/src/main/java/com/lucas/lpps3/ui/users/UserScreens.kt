package com.lucas.lpps3.ui.users

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.profile.UserProfile
import com.lucas.lpps3.core.ui.components.lpps3Panel
import com.lucas.lpps3.feature.assistant.Dir
import com.lucas.lpps3.feature.assistant.Keyboard
import com.lucas.lpps3.ui.xmb.Avatar
import kotlinx.coroutines.flow.Flow

/** Digitar o nome do usuário pelo controle (D-pad + ✕; Start salva; ◯ cancela). */
@Composable
fun UserNameScreen(
    title: String,
    initial: String,
    actions: Flow<LauncherAction>,
    hint: String = "Nome (D-pad e ✕/A; Start salva; ◯/B cancela)",
    sendLabel: String = "Salvar",
    onDone: (String?) -> Unit,
) {
    val done by rememberUpdatedState(onDone)
    var k by remember { mutableStateOf(Keyboard(text = initial)) }
    fun press(key: String) { if (key == Keyboard.SEND) done(k.text.trim().ifEmpty { null }) else k = k.press(key) }
    LaunchedEffect(Unit) {
        actions.collect { a ->
            when (a) {
                LauncherAction.Up -> k = k.move(Dir.Up)
                LauncherAction.Down -> k = k.move(Dir.Down)
                LauncherAction.Left -> k = k.move(Dir.Left)
                LauncherAction.Right -> k = k.move(Dir.Right)
                LauncherAction.Confirm -> press(k.focusedKey)
                LauncherAction.Options -> done(k.text.trim().ifEmpty { null })
                LauncherAction.Back -> done(null)
                else -> Unit
            }
        }
    }
    Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.35f)), contentAlignment = Alignment.Center) {
        Column(Modifier.widthIn(max = 640.dp).lpps3Panel().padding(22.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
            Text(
                (k.text.ifEmpty { hint }) + if (k.text.isNotEmpty()) "▏" else "",
                color = Color.White.copy(alpha = if (k.text.isEmpty()) 0.5f else 1f),
                fontSize = 18.sp,
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(Color.Black.copy(alpha = 0.3f)).padding(10.dp),
            )
            Keyboard.rows.forEachIndexed { r, row ->
                Row(horizontalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.fillMaxWidth()) {
                    row.forEachIndexed { c, key ->
                        val focused = k.focus.row == r && k.focus.col == c
                        Box(
                            Modifier.weight(1f).height(36.dp).clip(RoundedCornerShape(8.dp))
                                .background(if (focused) Color.White.copy(alpha = 0.35f) else Color.White.copy(alpha = 0.08f))
                                .border(1.dp, Color.White.copy(alpha = if (focused) 0.9f else 0.15f), RoundedCornerShape(8.dp))
                                .clickable { press(key) },
                            contentAlignment = Alignment.Center,
                        ) { Text(if (key == Keyboard.SEND) sendLabel else key, color = Color.White, fontSize = if (key.length > 1) 13.sp else 15.sp) }
                    }
                }
            }
        }
    }
}

/** "Quem vai jogar?" depois da abertura (só quando há mais de um usuário). */
@Composable
fun ProfileSelectScreen(profiles: List<UserProfile>, currentId: String, actions: Flow<LauncherAction>, onChosen: (String) -> Unit) {
    val chosen by rememberUpdatedState(onChosen)
    var focused by remember { mutableIntStateOf(profiles.indexOfFirst { it.id == currentId }.coerceAtLeast(0)) }
    LaunchedEffect(profiles) {
        actions.collect { a ->
            when (a) {
                LauncherAction.Left, LauncherAction.Up -> focused = (focused - 1).coerceAtLeast(0)
                LauncherAction.Right, LauncherAction.Down -> focused = (focused + 1).coerceAtMost(profiles.size - 1)
                LauncherAction.Confirm -> chosen(profiles[focused].id)
                else -> Unit
            }
        }
    }
    Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(28.dp, Alignment.CenterVertically)) {
        Text("Quem vai jogar?", color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.Light, letterSpacing = 2.sp)
        Row(horizontalArrangement = Arrangement.spacedBy(36.dp)) {
            profiles.forEachIndexed { i, p ->
                val f = i == focused
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.graphicsLayer { val s = if (f) 1.15f else 0.9f; scaleX = s; scaleY = s; alpha = if (f) 1f else 0.6f }
                        .clickable { chosen(p.id) },
                ) {
                    Avatar(p.avatar, 84.dp)
                    Text(p.name, color = Color.White, fontSize = 17.sp, modifier = Modifier.padding(top = 10.dp))
                }
            }
        }
    }
}
