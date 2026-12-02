package com.lucas.lpps3.ui.xmb

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.core.ui.components.SidePanelMenu
import com.lucas.lpps3.core.ui.components.lpps3Panel

/** Fundo escurecido; tocar fora fecha. */
@Composable
fun OverlayHost(overlay: Overlay?, onTapEntry: (Int) -> Unit, onDismiss: () -> Unit) {
    overlay ?: return
    Box(
        Modifier.fillMaxSize()
            .background(Color.Black.copy(alpha = 0.45f))
            .clickable(remember { MutableInteractionSource() }, indication = null, onClick = onDismiss),
    ) {
        when (overlay) {
            is Overlay.Options -> SidePanelMenu(overlay.item.title, overlay.entries.map { it.label }, overlay.focused, onTapEntry, Modifier.align(Alignment.CenterEnd))
            is Overlay.Choice -> SidePanelMenu(overlay.title, overlay.entries.map { it.label }, overlay.focused, onTapEntry, Modifier.align(Alignment.CenterEnd))
            is Overlay.EmulatorPicker -> SidePanelMenu("Emulador", overlay.entries.map { it.label }, overlay.focused, onTapEntry, Modifier.align(Alignment.CenterEnd))
            is Overlay.Letters -> LettersBar(overlay, onTapEntry, Modifier.align(Alignment.BottomCenter))
            is Overlay.Slider -> SliderPanel(overlay, onTapEntry, Modifier.align(Alignment.BottomCenter))
        }
    }
}

/** Menu à direita, como um painel lateral. */
@Composable
private fun SidePanel(title: String, labels: List<String>, focusedIndex: Int, onTapEntry: (Int) -> Unit, modifier: Modifier) {
    Column(
        modifier
            .width(320.dp)
            .fillMaxSize()
            .background(Color(0xE6101420))
            .padding(horizontal = 28.dp, vertical = 40.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically),
    ) {
        Text(title, color = Color.White.copy(alpha = 0.7f), fontSize = 15.sp, maxLines = 2)
        labels.forEachIndexed { index, label ->
            val focused = index == focusedIndex
            Text(
                label,
                color = Color.White,
                fontSize = 20.sp,
                fontWeight = if (focused) FontWeight.Medium else FontWeight.Light,
                modifier = Modifier
                    .background(if (focused) Color.White.copy(alpha = 0.14f) else Color.Transparent, RoundedCornerShape(8.dp))
                    .clickable { onTapEntry(index) }
                    .padding(horizontal = 14.dp, vertical = 10.dp),
            )
        }
    }
}

/** Salto por letra: uma fileira A–Z na parte de baixo. */
@Composable
private fun LettersBar(letters: Overlay.Letters, onTapEntry: (Int) -> Unit, modifier: Modifier) {
    Row(
        modifier.padding(bottom = 36.dp).lpps3Panel().padding(8.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Overlay.Letters.LETTERS.forEachIndexed { index, c ->
            val focused = index == letters.focused
            Text(
                c.toString(),
                color = Color.White,
                fontSize = if (focused) 22.sp else 16.sp,
                fontWeight = if (focused) FontWeight.Bold else FontWeight.Light,
                textAlign = TextAlign.Center,
                modifier = Modifier
                    .size(34.dp)
                    .background(if (focused) Color.White.copy(alpha = 0.18f) else Color.Transparent, RoundedCornerShape(6.dp))
                    .clickable { onTapEntry(index) }
                    .padding(top = 4.dp),
            )
        }
    }
}

/** Barra deslizante (ex.: velocidade das ondas): as ondas ao fundo mudam enquanto ajusta. */
@Composable
private fun SliderPanel(s: Overlay.Slider, onTap: (Int) -> Unit, modifier: Modifier = Modifier) {
    val fraction = ((s.value - s.min) / (s.max - s.min)).coerceIn(0f, 1f)
    Column(
        modifier.padding(bottom = 40.dp).width(560.dp).lpps3Panel().padding(horizontal = 24.dp, vertical = 18.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(s.title, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Text(XmbCatalog.speedText(s.value), color = Color.White, fontSize = 18.sp)
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            SliderButton("◀") { onTap(0) }
            Box(Modifier.weight(1f).height(10.dp).background(Color.White.copy(alpha = 0.15f), RoundedCornerShape(5.dp))) {
                Box(Modifier.fillMaxWidth(fraction).height(10.dp).background(Color.White.copy(alpha = 0.85f), RoundedCornerShape(5.dp)))
            }
            SliderButton("▶") { onTap(1) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            SliderButton("Salvar") { onTap(2) }
            SliderButton("Restaurar padrão (Start)") { onTap(3) }
            SliderButton("Cancelar") { onTap(4) }
        }
    }
}

@Composable
private fun SliderButton(label: String, onClick: () -> Unit) {
    Text(
        label,
        color = Color.White,
        fontSize = 14.sp,
        modifier = Modifier
            .background(Color.White.copy(alpha = 0.10f), RoundedCornerShape(50))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 7.dp),
    )
}
