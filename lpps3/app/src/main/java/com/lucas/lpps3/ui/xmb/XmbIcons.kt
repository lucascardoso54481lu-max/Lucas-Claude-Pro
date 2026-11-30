package com.lucas.lpps3.ui.xmb

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp

/** Ícones próprios do LPPS3, em traço fino (24x24). */
object XmbIcons {

    private fun icon(name: String, block: PathBuilder.() -> Unit): ImageVector =
        ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
            path(
                stroke = SolidColor(Color.White),
                strokeLineWidth = 1.6f,
                strokeLineCap = StrokeCap.Round,
                strokeLineJoin = StrokeJoin.Round,
                pathBuilder = block,
            )
        }.build()

    val Games = icon("games") {
        moveTo(7f, 8f); lineTo(17f, 8f)
        curveTo(20f, 8f, 21.5f, 10f, 21.5f, 13f); lineTo(21.5f, 15f)
        curveTo(21.5f, 17f, 19.5f, 18f, 18f, 16.5f); lineTo(16f, 14.5f); lineTo(8f, 14.5f); lineTo(6f, 16.5f)
        curveTo(4.5f, 18f, 2.5f, 17f, 2.5f, 15f); lineTo(2.5f, 13f)
        curveTo(2.5f, 10f, 4f, 8f, 7f, 8f); close()
        moveTo(7f, 10f); lineTo(7f, 13f); moveTo(5.5f, 11.5f); lineTo(8.5f, 11.5f)
        moveTo(16f, 10.5f); lineTo(16.01f, 10.5f); moveTo(18f, 12.5f); lineTo(18.01f, 12.5f)
    }

    val Systems = icon("systems") {
        moveTo(4f, 5f); lineTo(10f, 5f); lineTo(10f, 11f); lineTo(4f, 11f); close()
        moveTo(14f, 5f); lineTo(20f, 5f); lineTo(20f, 11f); lineTo(14f, 11f); close()
        moveTo(4f, 15f); lineTo(10f, 15f); lineTo(10f, 21f); lineTo(4f, 21f); close()
        moveTo(14f, 15f); lineTo(20f, 15f); lineTo(20f, 21f); lineTo(14f, 21f); close()
    }

    val Favorites = icon("favorites") {
        moveTo(12f, 3.5f); lineTo(14.6f, 9f); lineTo(20.5f, 9.6f); lineTo(16f, 13.6f)
        lineTo(17.3f, 19.5f); lineTo(12f, 16.5f); lineTo(6.7f, 19.5f); lineTo(8f, 13.6f)
        lineTo(3.5f, 9.6f); lineTo(9.4f, 9f); close()
    }

    val Recent = icon("recent") {
        moveTo(12f, 3.5f)
        curveTo(16.7f, 3.5f, 20.5f, 7.3f, 20.5f, 12f); curveTo(20.5f, 16.7f, 16.7f, 20.5f, 12f, 20.5f)
        curveTo(7.3f, 20.5f, 3.5f, 16.7f, 3.5f, 12f); curveTo(3.5f, 7.3f, 7.3f, 3.5f, 12f, 3.5f); close()
        moveTo(12f, 7.5f); lineTo(12f, 12f); lineTo(15f, 14f)
    }

    val Settings = icon("settings") {
        moveTo(4f, 7f); lineTo(20f, 7f); moveTo(4f, 12f); lineTo(20f, 12f); moveTo(4f, 17f); lineTo(20f, 17f)
        moveTo(9f, 5.5f); lineTo(9f, 8.5f); moveTo(15f, 10.5f); lineTo(15f, 13.5f); moveTo(7f, 15.5f); lineTo(7f, 18.5f)
    }

    val Exit = icon("exit") {
        moveTo(12f, 3.5f); lineTo(12f, 11f)
        moveTo(7.5f, 6.5f); curveTo(5f, 8f, 4f, 10.5f, 4f, 12.5f)
        curveTo(4f, 17f, 7.6f, 20.5f, 12f, 20.5f); curveTo(16.4f, 20.5f, 20f, 17f, 20f, 12.5f)
        curveTo(20f, 10.5f, 19f, 8f, 16.5f, 6.5f)
    }

    val Item = icon("item") {
        moveTo(6f, 3.5f); lineTo(15f, 3.5f); lineTo(18f, 6.5f); lineTo(18f, 20.5f); lineTo(6f, 20.5f); close()
        moveTo(9f, 8f); lineTo(15f, 8f); lineTo(15f, 13f); lineTo(9f, 13f); close()
    }

    fun forCategory(id: CategoryId): ImageVector = when (id) {
        CategoryId.Games -> Games
        CategoryId.Systems -> Systems
        CategoryId.Favorites -> Favorites
        CategoryId.Recent -> Recent
        CategoryId.Settings -> Settings
        CategoryId.Exit -> Exit
    }
}
