package com.lucas.lpps3.ui.xmb

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage

internal val ItemHeight = 72.dp

/** Metade do ícone do item: alinha o centro do ícone com o centro da categoria. */
internal val ItemIconHalf = 26.dp

private const val VISIBLE_ABOVE = 5
private const val VISIBLE_BELOW = 8

/**
 * Lista vertical da categoria. Posições por [ItemLayout]; a rolagem é um único Animatable
 * por categoria (a velocidade continua ao segurar, sem "pulsar"), lido só na fase de layout.
 */
@Composable
fun ItemList(
    category: XmbCategory,
    listKey: String,
    focused: Int,
    startX: Dp,
    anchorY: Dp,
    gapAbove: Dp,
    maxTextWidth: Dp,
    onTap: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    if (category.items.isEmpty()) {
        Text(
            emptyText(category.id),
            color = Color.White.copy(alpha = 0.7f),
            fontSize = 16.sp,
            modifier = modifier.offset(x = startX, y = anchorY + 8.dp).widthIn(max = maxTextWidth),
        )
        return
    }

    // Um Animatable por categoria: ao trocar de categoria, começa já no item focado (sem rolar).
    key(listKey) {
        val position = remember { Animatable(focused.toFloat()) }
        LaunchedEffect(focused) {
            position.animateTo(focused.toFloat(), spring(dampingRatio = 0.92f, stiffness = Spring.StiffnessMediumLow * 1.6f))
        }
        // Entrada da lista ao trocar de categoria: os itens descem de leve e acendem.
        val appear = remember { Animatable(0f) }
        LaunchedEffect(Unit) { appear.animateTo(1f, tween(MOVE_MS + 120, easing = XmbEasing)) }

        Box(modifier.fillMaxSize().graphicsLayer {
            alpha = appear.value
            translationY = (1f - appear.value) * -18.dp.toPx()
        }) {
            for (index in ItemLayout.visibleRange(focused, category.items.size, VISIBLE_ABOVE, VISIBLE_BELOW)) {
                val item = category.items[index]
                key(item.id) {
                    ItemRow(
                        item = item,
                        isFocused = index == focused,
                        position = position.asState(),
                        index = index,
                        startX = startX,
                        anchorY = anchorY,
                        gapAbove = gapAbove,
                        maxTextWidth = maxTextWidth,
                        onTap = { onTap(index) },
                    )
                }
            }
        }
    }
}

@Composable
private fun ItemRow(
    item: XmbItem,
    isFocused: Boolean,
    position: State<Float>,
    index: Int,
    startX: Dp,
    anchorY: Dp,
    gapAbove: Dp,
    maxTextWidth: Dp,
    onTap: () -> Unit,
) {
    val focus = animateFloatAsState(if (isFocused) 1f else 0f, tween(MOVE_MS, easing = XmbEasing), label = "itemFocus")
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .offset(x = startX, y = anchorY)
            .height(ItemHeight)
            .graphicsLayer {
                translationY = ItemLayout.offset(index, position.value, ItemHeight.toPx(), gapAbove.toPx())
                val f = focus.value
                scaleX = 1f + 0.22f * f
                scaleY = scaleX
                // Itens acima da barra ficam mais apagados; os de baixo, um pouco menos.
                val rel = index - position.value
                val dim = if (rel < 0) 0.38f else 0.55f
                alpha = (dim + (1f - dim) * f) * (1f - (kotlin.math.abs(rel) - 3f).coerceIn(0f, 4f) * 0.15f)
                // Escala a partir do centro do ícone: ele continua alinhado com a categoria.
                transformOrigin = TransformOrigin(ItemIconHalf.toPx() / size.width.coerceAtLeast(1f), 0.5f)
            }
            .clickable(remember { MutableInteractionSource() }, indication = null, onClick = onTap)
            .drawBehind {
                val f = focus.value
                if (f > 0.01f) {
                    val c = Offset(ItemIconHalf.toPx(), size.height / 2)
                    drawCircle(
                        Brush.radialGradient(listOf(Color.White.copy(alpha = 0.22f * f), Color.Transparent), center = c, radius = size.height * 1.1f),
                        radius = size.height * 1.1f,
                        center = c,
                    )
                }
            },
    ) {
        Box(Modifier.size(ItemIconHalf * 2).clip(RoundedCornerShape(6.dp)), contentAlignment = Alignment.Center) {
            if (item.coverUri != null) {
                // Disco por baixo: aparece enquanto a capa carrega ou se o jogo não tem capa no catálogo.
                GameDisc(Modifier.fillMaxSize())
                AsyncImage(model = item.coverUri, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            } else {
                when (item.kind) {
                    ItemKind.Game -> GameDisc(Modifier.fillMaxSize())
                    ItemKind.System -> androidx.compose.foundation.Image(XmbIcons.Systems, contentDescription = null, modifier = Modifier.size(40.dp))
                    ItemKind.Setting -> {
                        val key = item.iconKey
                        if (key != null && key.startsWith("avatar-")) {
                            Avatar(key.removePrefix("avatar-").toIntOrNull() ?: -1, ItemIconHalf * 2)
                        } else if (key == null) {
                            androidx.compose.foundation.Image(XmbIcons.Settings, contentDescription = null, modifier = Modifier.size(40.dp))
                        } else {
                            // Ícone do grupo com a chave inglesa pequena no canto, como nas configurações da XMB.
                            androidx.compose.foundation.Image(XmbIcons.forKey(key), contentDescription = null, modifier = Modifier.size(40.dp))
                            Box(
                                Modifier.align(Alignment.TopStart).size(19.dp).clip(androidx.compose.foundation.shape.CircleShape)
                                    .background(Color(0xFF5D7493)),
                                contentAlignment = Alignment.Center,
                            ) {
                                androidx.compose.foundation.Image(XmbIcons.Wrench, contentDescription = null, modifier = Modifier.size(14.dp))
                            }
                        }
                    }
                    ItemKind.Action -> androidx.compose.foundation.Image(XmbIcons.Exit, contentDescription = null, modifier = Modifier.size(40.dp))
                }
            }
        }
        Spacer(Modifier.width(18.dp))
        Column(verticalArrangement = Arrangement.Center, modifier = Modifier.widthIn(max = maxTextWidth)) {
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

