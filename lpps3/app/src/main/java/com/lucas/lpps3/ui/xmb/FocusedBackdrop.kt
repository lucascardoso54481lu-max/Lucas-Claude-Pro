package com.lucas.lpps3.ui.xmb

import android.os.Build
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import coil.request.ImageRequest

/**
 * Capa do item focado ao fundo, desfocada.
 * Android 12+: blur de verdade. Android 10/11: imagem pedida bem pequena e esticada.
 */
@Composable
fun FocusedBackdrop(coverUri: String?, modifier: Modifier = Modifier) {
    val context = LocalContext.current
    Crossfade(targetState = coverUri, animationSpec = tween(300), label = "backdrop", modifier = modifier) { uri ->
        if (uri == null) return@Crossfade
        val realBlur = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
        val request = ImageRequest.Builder(context)
            .data(uri)
            .apply { if (!realBlur) size(24, 24) }
            .build()
        AsyncImage(
            model = request,
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .fillMaxSize()
                .then(if (realBlur) Modifier.blur(28.dp) else Modifier)
                .graphicsLayer { alpha = 0.35f },
        )
    }
}
