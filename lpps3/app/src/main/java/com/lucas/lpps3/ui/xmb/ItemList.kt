package com.lucas.lpps3.ui.xmb

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage

private val ItemHeight = 72.dp

/** Metade do ícone do item: alinha o centro do ícone com o centro da categoria. */
internal val ItemIconHalf = 26.dp

/** Lista vertical da categoria. O item focado fica sempre logo abaixo da linha de categorias. */
@Composable
fun ItemList(
    category: XmbCategory,
    focused: Int,
    startX: Dp,
    onTap: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    if (category.items.isEmpty()) {
        Text(
            emptyText(category.id),
            color = Color.White.copy(alpha = 0.7f),
            fontSize = 16.sp,
            modifier = modifier.padding(start = startX, top = 8.dp),
        )
        return
    }

    val listState = rememberLazyListState()
    LaunchedEffect(category.id, focused) {
        listState.animateScrollToItem(focused)
    }

    LazyColumn(
        state = listState,
        modifier = modifier.fillMaxSize(),
        userScrollEnabled = false,
        contentPadding = androidx.compose.foundation.layout.PaddingValues(start = startX, bottom = 400.dp),
    ) {
        itemsIndexed(category.items, key = { _, item -> item.id }) { index, item ->
            ItemRow(item, isFocused = index == focused, onTap = { onTap(index) })
        }
    }
}

@Composable
private fun ItemRow(item: XmbItem, isFocused: Boolean, onTap: () -> Unit) {
    val focus = animateFloatAsState(if (isFocused) 1f else 0f, tween(MOVE_MS, easing = FastOutSlowInEasing), label = "itemFocus")
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .height(ItemHeight)
            .clickable(remember { MutableInteractionSource() }, indication = null, onClick = onTap)
            .graphicsLayer {
                val f = focus.value
                scaleX = 1f + 0.15f * f
                scaleY = scaleX
                alpha = 0.55f + 0.45f * f
                transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0f, 0.5f)
            }
            .drawBehind {
                // Brilho suave atrás do item focado.
                val f = focus.value
                if (f > 0.01f) {
                    drawCircle(
                        Brush.radialGradient(
                            listOf(Color.White.copy(alpha = 0.22f * f), Color.Transparent),
                            center = Offset(size.height / 2, size.height / 2),
                            radius = size.height * 1.1f,
                        ),
                        radius = size.height * 1.1f,
                        center = Offset(size.height / 2, size.height / 2),
                    )
                }
            },
    ) {
        Box(Modifier.size(52.dp).clip(RoundedCornerShape(6.dp)), contentAlignment = Alignment.Center) {
            if (item.coverUri != null) {
                AsyncImage(model = item.coverUri, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            } else {
                Icon(XmbIcons.Item, contentDescription = null, tint = Color.White, modifier = Modifier.size(40.dp))
            }
        }
        Spacer(Modifier.width(18.dp))
        Column(verticalArrangement = Arrangement.Center) {
            Text(
                item.title,
                color = Color.White,
                fontSize = 20.sp,
                fontWeight = if (isFocused) FontWeight.Medium else FontWeight.Light,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            item.subtitle?.let {
                Text(it, color = Color.White.copy(alpha = 0.7f), fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

private fun emptyText(id: CategoryId): String = when (id) {
    CategoryId.Favorites -> "Os jogos que você marcar como favoritos aparecem aqui."
    CategoryId.Recent -> "Os jogos que você abrir aparecem aqui."
    CategoryId.Games -> "Nenhum jogo ainda. Escolha a pasta de ROMs em Configurações."
    else -> "Nada aqui ainda."
}

