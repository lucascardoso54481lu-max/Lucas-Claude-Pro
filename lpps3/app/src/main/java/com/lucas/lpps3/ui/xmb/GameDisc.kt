package com.lucas.lpps3.ui.xmb

import androidx.compose.foundation.layout.Spacer
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate

private val Body = listOf(Color(0xFFFBFBFD), Color(0xFFCFD0D8), Color(0xFF9A9BA6))
private val Clear = Color.White.copy(alpha = 0f)
private val Sheen = Brush.sweepGradient(
    listOf(
        Clear, Color(0x5978DCFF), Color(0x4DFF78E6), Color(0x4DFFEB78), Clear, Clear,
        Color(0x5978DCFF), Color(0x4DFF78E6), Color(0x4DFFEB78), Clear,
    ),
)
private val Hub = Color(0xF2EBECF2)
private val HubEdge = Color(0x99787887)
private val Rim = Color.White.copy(alpha = 0.7f)

/**
 * Disco de jogo desenhado (prateado com reflexo de arco-íris); o furo do meio é transparente.
 * Degradês e traços são criados uma vez por tamanho; o furo é um recorte (sem camada extra na memória).
 */
@Composable
fun GameDisc(modifier: Modifier = Modifier) {
    Spacer(
        modifier.drawWithCache {
            val r = size.minDimension / 2
            val c = Offset(size.width / 2, size.height / 2)
            val body = Brush.radialGradient(Body, center = Offset(c.x - r * 0.3f, c.y - r * 0.35f), radius = r)
            val hubEdge = Stroke(r * 0.025f)
            val rim = Stroke(r * 0.03f)
            val hole = Path().apply { addOval(Rect(c, r * 0.13f)) }
            onDrawBehind {
                clipPath(hole, ClipOp.Difference) {
                    drawCircle(body, r, c)
                    rotate(-35f) { drawCircle(Sheen, r * 0.97f, c) }
                    drawCircle(Hub, r * 0.34f, c)
                    drawCircle(HubEdge, r * 0.34f, c, style = hubEdge)
                    drawCircle(Rim, r * 0.985f, c, style = rim)
                }
            }
        },
    )
}
