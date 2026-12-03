package com.lucas.lpps3.photos

import android.graphics.BitmapFactory
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.ui.xmb.PhotoRow
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext

/** Foto em tela cheia: ◀ ▶ trocam, ◯/B ou ✕/A fecham. Só uma imagem na memória por vez. */
@Composable
fun PhotoViewer(photos: List<PhotoRow>, start: Int, actions: Flow<LauncherAction>, onClose: () -> Unit) {
    val close by rememberUpdatedState(onClose)
    var index by remember { mutableIntStateOf(start.coerceIn(0, (photos.size - 1).coerceAtLeast(0))) }
    var image by remember { mutableStateOf<ImageBitmap?>(null) }
    val context = LocalContext.current
    val photo = photos.getOrNull(index)
    LaunchedEffect(Unit) {
        actions.collect { a ->
            when (a) {
                LauncherAction.Left, LauncherAction.PrevCategory, LauncherAction.Up -> if (index > 0) index--
                LauncherAction.Right, LauncherAction.NextCategory, LauncherAction.Down -> if (index < photos.size - 1) index++
                LauncherAction.Back, LauncherAction.Confirm -> close()
                else -> Unit
            }
        }
    }
    LaunchedEffect(photo?.uri) {
        image = null
        val uri = photo?.uri ?: return@LaunchedEffect
        image = withContext(Dispatchers.IO) {
            runCatching {
                val opts = BitmapFactory.Options().apply { inSampleSize = 1 }
                context.contentResolver.openInputStream(android.net.Uri.parse(uri))?.use { BitmapFactory.decodeStream(it, null, opts) }?.asImageBitmap()
            }.getOrNull()
        }
    }
    Box(Modifier.fillMaxSize().background(Color.Black).clickable { close() }, contentAlignment = Alignment.Center) {
        image?.let { Image(it, contentDescription = photo?.title, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize()) }
            ?: Text("Abrindo a foto…", color = Color.White.copy(alpha = 0.6f))
        if (photo != null) {
            Text(
                "${photo.title}  ·  ${index + 1}/${photos.size}  ·  ◀ ▶ trocam  ·  ◯/B fecha",
                color = Color.White,
                fontSize = 14.sp,
                modifier = Modifier.align(Alignment.BottomCenter).padding(16.dp).background(Color.Black.copy(alpha = 0.5f)).padding(horizontal = 12.dp, vertical = 6.dp),
            )
        }
    }
}
