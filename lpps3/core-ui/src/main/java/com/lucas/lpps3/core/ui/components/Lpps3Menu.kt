package com.lucas.lpps3.core.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Fundo dos painéis: vidro escuro com degradê e uma borda fina de luz. */
fun Modifier.lpps3Panel(shape: RoundedCornerShape = RoundedCornerShape(18.dp)): Modifier = this
    .clip(shape)
    .background(Brush.verticalGradient(listOf(Color(0xF0182033), Color(0xF00B0F1A))))
    .border(BorderStroke(1.dp, Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.22f), Color.White.copy(alpha = 0.04f)))), shape)

/** Uma opção de menu: focada vira uma pílula iluminada com barra de destaque à esquerda. */
@Composable
fun MenuPill(label: String, focused: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, fontSize: Int = 19) {
    val f = animateFloatAsState(if (focused) 1f else 0f, tween(160), label = "pill").value
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(Brush.horizontalGradient(listOf(Color.White.copy(alpha = 0.20f * f), Color.White.copy(alpha = 0.04f * f))))
            .clickable(onClick = onClick)
            .padding(vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier.padding(start = 6.dp, end = 12.dp).width(3.dp).height(22.dp)
                .graphicsLayer { alpha = f }
                .background(Color.White, RoundedCornerShape(2.dp)),
        )
        Text(
            label,
            color = Color.White.copy(alpha = 0.72f + 0.28f * f),
            fontSize = fontSize.sp,
            fontWeight = if (focused) FontWeight.SemiBold else FontWeight.Normal,
        )
    }
}

/**
 * Lista de opções que acompanha o controle: quando o item focado sai da tela, a lista rola até ele
 * (deixa um item de folga acima, para ver de onde veio).
 */
@Composable
fun FocusedMenuList(entries: List<String>, focusedIndex: Int, onTap: (Int) -> Unit, modifier: Modifier = Modifier, fontSize: Int = 19) {
    val state = rememberLazyListState()
    LaunchedEffect(focusedIndex, entries.size) {
        if (focusedIndex !in entries.indices) return@LaunchedEffect
        val visible = state.layoutInfo.visibleItemsInfo
        val fullyVisible = visible.any { it.index == focusedIndex && it.offset >= 0 && it.offset + it.size <= state.layoutInfo.viewportEndOffset }
        if (!fullyVisible) state.animateScrollToItem((focusedIndex - 1).coerceAtLeast(0))
    }
    LazyColumn(modifier, state = state, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        itemsIndexed(entries) { i, label -> MenuPill(label, i == focusedIndex, onClick = { onTap(i) }, fontSize = fontSize) }
    }
}

/** Painel lateral com título e opções (menus de jogo, escolhas, ações). Rola junto com o controle. */
@Composable
fun SidePanelMenu(title: String, entries: List<String>, focusedIndex: Int, onTap: (Int) -> Unit, modifier: Modifier = Modifier, width: Dp = 340.dp) {
    Column(
        modifier.width(width).fillMaxHeight().lpps3Panel(RoundedCornerShape(topStart = 22.dp, bottomStart = 22.dp)).padding(horizontal = 20.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Text(title, color = Color.White.copy(alpha = 0.6f), fontSize = 14.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 21.dp, bottom = 8.dp))
        FocusedMenuList(entries, focusedIndex, onTap, Modifier.weight(1f, fill = false))
    }
}

/** Símbolo de botão do controle num círculo (✕, ◯, A, B). */
@Composable
fun GlyphBadge(glyph: String, size: Dp = 26.dp) {
    Box(
        Modifier.size(size).clip(CircleShape)
            .background(Brush.radialGradient(listOf(Color.White.copy(alpha = 0.22f), Color.White.copy(alpha = 0.06f))))
            .border(1.5.dp, Color.White.copy(alpha = 0.85f), CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Text(glyph, color = Color.White, fontSize = (size.value * 0.5f).sp, fontWeight = FontWeight.Bold)
    }
}
