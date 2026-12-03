package com.lucas.lpps3.ui.xmb

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.lucas.lpps3.ui.status.ButtonHints
import com.lucas.lpps3.ui.status.StatusBar
import com.lucas.lpps3.ui.status.StatusViewModel
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle

/** Tela principal: categorias na horizontal, itens na vertical. */
@Composable
fun XmbScreen(
    onRequest: (XmbRequest) -> Unit,
    /** false enquanto o assistente está aberto (o controle vai para ele). */
    acceptInput: Boolean = true,
    viewModel: XmbViewModel = hiltViewModel(),
    statusViewModel: StatusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val overlay by viewModel.overlay.collectAsStateWithLifecycle()

    LaunchedEffect(viewModel, acceptInput) { if (acceptInput) viewModel.collectInput() }
    LaunchedEffect(viewModel) { viewModel.requests.collect(onRequest) }
    LifecycleResumeEffect(viewModel) {
        viewModel.onResume()
        onPauseOrDispose { }
    }

    Box(Modifier.fillMaxSize()) {

        StatusBar(viewModel = statusViewModel)
        val focused = state.focusedItem
        ButtonHints(
            confirmLabel = "Abrir",
            backLabel = if (state.subList == null) "Assistente" else "Voltar",
            modifier = Modifier.align(Alignment.BottomEnd),
            viewModel = statusViewModel,
            favoriteLabel = focused?.takeIf { it.kind == ItemKind.Game }?.let { if (it.isFavorite) "Desfavoritar" else "Favoritar" },
        )

        BoxWithConstraints(Modifier.fillMaxSize()) {
            // Linha de categorias a ~30% da altura; o item focado logo abaixo dela.
            val anchorX = maxWidth * 0.22f
            val barTop = maxHeight * 0.30f
            val barHeight = 86.dp
            val anchorY = barTop + barHeight
            val category = state.currentCategory

            CategoryBar(
                categories = state.categories,
                selected = state.categoryIndex,
                anchorX = anchorX,
                onTap = viewModel::onTapCategory,
                modifier = Modifier.fillMaxWidth().offset(y = barTop),
            )

            if (category != null) {
                val shown = state.subList?.let { sub -> category.copy(title = sub.title, items = sub.items) } ?: category
                ItemList(
                    category = shown,
                    listKey = state.subList?.parentItemId ?: category.id.name,
                    focused = state.focusedIndex,
                    startX = anchorX - ItemIconHalf,
                    anchorY = anchorY,
                    gapAbove = barHeight + 12.dp,
                    maxTextWidth = maxWidth * 0.45f,
                    onTap = viewModel::onTapItem,
                )
            }
        }
    
        OverlayHost(overlay, onTapEntry = viewModel::onTapOverlayEntry, onDismiss = viewModel::closeOverlay)
    }
}
