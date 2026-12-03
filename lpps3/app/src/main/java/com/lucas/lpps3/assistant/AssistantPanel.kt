package com.lucas.lpps3.assistant

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lucas.lpps3.core.ui.components.lpps3Panel
import com.lucas.lpps3.feature.assistant.Assistant
import com.lucas.lpps3.feature.assistant.Keyboard
import kotlin.math.cos
import kotlin.math.sin

/** Orb animado do assistente (canto superior esquerdo): toque, segure Select ou aperte L3. */
@Composable
fun AssistantOrb(onClick: () -> Unit, modifier: Modifier = Modifier, size: Dp = 34.dp) {
    val t = rememberInfiniteTransition(label = "orb")
    val pulse by t.animateFloat(0f, 1f, infiniteRepeatable(tween(2400), RepeatMode.Reverse), label = "pulse")
    val spin by t.animateFloat(0f, 6.2832f, infiniteRepeatable(tween(6000)), label = "spin")
    Canvas(modifier.size(size).clickable(remember { MutableInteractionSource() }, indication = null, onClick = onClick)) {
        val r = this.size.minDimension / 2
        drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha = 0.35f + 0.25f * pulse), Color.Transparent), center = center, radius = r * 1.6f), r * 1.6f)
        drawCircle(Brush.radialGradient(listOf(Color.White, Color(0xFFB9C7FF), Color(0xFF5865C9)), center = center + Offset(-r * 0.25f, -r * 0.3f), radius = r), r * 0.72f)
        // Duas faíscas girando.
        for (k in 0..1) {
            val a = spin + k * 3.1416f
            drawCircle(Color.White.copy(alpha = 0.9f), r * 0.11f, center + Offset(cos(a) * r * 0.92f, sin(a) * r * 0.92f))
        }
    }
}

/** Painel lateral do assistente, translúcido, por cima da XMB. */
@Composable
fun AssistantPanel(vm: AssistantViewModel, confirmGlyph: String, onClose: () -> Unit, modifier: Modifier = Modifier) {
    val ui by vm.ui.collectAsStateWithLifecycle()
    val list = rememberLazyListState()
    LaunchedEffect(ui.messages.size, ui.thinking) {
        val n = ui.messages.size + if (ui.thinking) 1 else 0
        if (n > 0) list.animateScrollToItem(n - 1)
    }

    Column(
        // Primeiro a fração da tela, depois o limite (na ordem inversa o painel ficava com 48% de 560 dp).
        modifier.fillMaxHeight().fillMaxWidth(0.5f).widthIn(min = 400.dp, max = 600.dp)
            .lpps3Panel(RoundedCornerShape(topEnd = 22.dp, bottomEnd = 22.dp))
            .padding(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            AssistantOrb(onClick = {}, size = 28.dp)
            Text("Assistente", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.weight(1f))
            // Fechar pelo toque (sem controle).
            Text(
                "✕ Fechar",
                color = Color.White,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clip(RoundedCornerShape(50)).background(Color.White.copy(alpha = 0.14f))
                    .border(1.dp, Color.White.copy(alpha = 0.5f), RoundedCornerShape(50))
                    .clickable(onClick = onClose).padding(horizontal = 12.dp, vertical = 6.dp),
            )
        }

        Text(
            "Y/△ falar · Select digitar · ◯/B ou Start fecha",
            color = Color.White.copy(alpha = 0.5f),
            fontSize = 12.sp,
            maxLines = 1,
            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
        )
        LazyColumn(state = list, modifier = Modifier.weight(1f).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (ui.messages.isEmpty() && !ui.thinking) {
                item {
                    Bubble("Oi! Escolha uma sugestão abaixo ou digite sua pergunta. Eu consulto o próprio LPPS3 para responder.", fromUser = false)
                }
            }
            items(ui.messages) { Bubble(it.text, it.fromUser) }
            if (ui.thinking) item { Bubble("…", fromUser = false) }
        }

        // Com o teclado aberto, as linhas de botões saem (tudo cabe na altura da tela; ◯/B fecha o teclado).
        if (ui.keyboard == null) {
            if (ui.actions.isNotEmpty()) {
                ChipRow(ui.actions.map { it.label }, focusedCol = ui.grid.col.takeIf { ui.grid.row == 0 }, accent = true) { vm.tap(0, it) }
            }
            ChipRow(Assistant.suggestions, focusedCol = ui.grid.col.takeIf { ui.grid.row == 1 }) { vm.tap(1, it) }
            ChipRow(PanelTool.entries.map { it.label }, focusedCol = ui.grid.col.takeIf { ui.grid.row == 2 }) { vm.tap(2, it) }
        }

        ui.keyboard?.let { k -> KeyboardView(k, confirmGlyph, onKey = vm::tapKey) }
    }
}

@Composable
private fun Bubble(text: String, fromUser: Boolean) {
    Box(Modifier.fillMaxWidth(), contentAlignment = if (fromUser) Alignment.CenterEnd else Alignment.CenterStart) {
        Text(
            text,
            color = Color.White,
            fontSize = 15.sp,
            lineHeight = 20.sp,
            modifier = Modifier.widthIn(max = 420.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(if (fromUser) Color.White.copy(alpha = 0.16f) else Color(0x33A9B8FF))
                .padding(horizontal = 12.dp, vertical = 8.dp),
        )
    }
}

@Composable
private fun ChipRow(labels: List<String>, focusedCol: Int?, accent: Boolean = false, onTap: (Int) -> Unit) {
    val state = rememberLazyListState()
    LaunchedEffect(focusedCol) { focusedCol?.let { state.animateScrollToItem(it) } }
    LazyRow(state = state, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        itemsIndexed(labels) { i, label ->
            val focused = i == focusedCol
            Text(
                label,
                color = Color.White,
                fontSize = 14.sp,
                fontWeight = if (focused) FontWeight.SemiBold else FontWeight.Normal,
                modifier = Modifier
                    .clip(RoundedCornerShape(50))
                    .background(
                        when {
                            focused -> Color.White.copy(alpha = 0.30f)
                            accent -> Color(0x44A9B8FF)
                            else -> Color.White.copy(alpha = 0.08f)
                        },
                    )
                    .border(1.dp, Color.White.copy(alpha = if (focused) 0.9f else 0.18f), RoundedCornerShape(50))
                    .clickable { onTap(i) }
                    .padding(horizontal = 14.dp, vertical = 8.dp),
            )
        }
    }
}

@Composable
private fun KeyboardView(k: Keyboard, confirmGlyph: String, onKey: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
        Text(
            (k.text.ifEmpty { "Digite com o D-pad e $confirmGlyph; Start envia, ◯/B fecha" }) + if (k.text.isNotEmpty()) "▏" else "",
            color = Color.White.copy(alpha = if (k.text.isEmpty()) 0.5f else 1f),
            fontSize = 16.sp,
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(Color.Black.copy(alpha = 0.3f)).padding(10.dp),
        )
        Keyboard.rows.forEachIndexed { r, row ->
            Row(horizontalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.fillMaxWidth()) {
                row.forEachIndexed { c, key ->
                    val focused = k.focus.row == r && k.focus.col == c
                    Box(
                        Modifier.weight(1f).height(28.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (focused) Color.White.copy(alpha = 0.35f) else Color.White.copy(alpha = 0.08f))
                            .border(1.dp, Color.White.copy(alpha = if (focused) 0.9f else 0.15f), RoundedCornerShape(8.dp))
                            .clickable { onKey(key) },
                        contentAlignment = Alignment.Center,
                    ) { Text(key, color = Color.White, fontSize = if (key.length > 1) 13.sp else 15.sp) }
                }
            }
        }
    }
}
