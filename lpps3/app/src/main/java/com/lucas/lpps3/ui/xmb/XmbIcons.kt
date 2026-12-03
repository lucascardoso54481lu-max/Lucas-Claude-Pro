package com.lucas.lpps3.ui.xmb

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp
import kotlin.math.cos
import kotlin.math.sin

/**
 * Ícones próprios do LPPS3 (desenho original): silhuetas cheias com degradê prateado,
 * no estilo de menu de console. Use com Image (ou Icon com tint = Color.Unspecified).
 */
object XmbIcons {

    private val Silver = Brush.verticalGradient(listOf(Color(0xFFF7F7FA), Color(0xFFC9CAD2), Color(0xFF9C9DA8)), startY = 2f, endY = 22f)

    private fun filled(name: String, block: PathBuilder.() -> Unit): ImageVector =
        ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
            path(fill = Silver, pathFillType = PathFillType.EvenOdd, pathBuilder = block)
        }.build()

    private fun stroked(name: String, width: Float, block: PathBuilder.() -> Unit): ImageVector =
        ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
            path(stroke = Silver, strokeLineWidth = width, strokeLineCap = StrokeCap.Round, strokeLineJoin = StrokeJoin.Round, pathBuilder = block)
        }.build()

    private fun PathBuilder.circle(cx: Float, cy: Float, r: Float) {
        moveTo(cx + r, cy)
        arcTo(r, r, 0f, false, true, cx - r, cy)
        arcTo(r, r, 0f, false, true, cx + r, cy)
        close()
    }

    private fun PathBuilder.rect(l: Float, t: Float, r: Float, b: Float) {
        moveTo(l, t); lineTo(r, t); lineTo(r, b); lineTo(l, b); close()
    }

    /** Controle: corpo com duas pegadas; cruz e quatro botões vazados. */
    val Games = filled("games") {
        moveTo(7.2f, 6.5f); lineTo(16.8f, 6.5f)
        curveTo(19.6f, 6.5f, 21.2f, 8.4f, 21.9f, 11.6f)
        lineTo(22.6f, 15.2f)
        curveTo(23.1f, 17.9f, 21.6f, 19.4f, 19.9f, 19.4f)
        curveTo(18.6f, 19.4f, 17.7f, 18.6f, 16.9f, 17.4f)
        lineTo(15.9f, 15.9f); lineTo(8.1f, 15.9f); lineTo(7.1f, 17.4f)
        curveTo(6.3f, 18.6f, 5.4f, 19.4f, 4.1f, 19.4f)
        curveTo(2.4f, 19.4f, 0.9f, 17.9f, 1.4f, 15.2f)
        lineTo(2.1f, 11.6f)
        curveTo(2.8f, 8.4f, 4.4f, 6.5f, 7.2f, 6.5f); close()
        // cruz
        moveTo(6.1f, 8.9f); lineTo(7.5f, 8.9f); lineTo(7.5f, 10.4f); lineTo(9f, 10.4f); lineTo(9f, 11.8f)
        lineTo(7.5f, 11.8f); lineTo(7.5f, 13.3f); lineTo(6.1f, 13.3f); lineTo(6.1f, 11.8f); lineTo(4.6f, 11.8f)
        lineTo(4.6f, 10.4f); lineTo(6.1f, 10.4f); close()
        // botões
        circle(17.3f, 9.4f, 0.85f); circle(17.3f, 12.8f, 0.85f); circle(15.6f, 11.1f, 0.85f); circle(19f, 11.1f, 0.85f)
    }

    /** Cartucho com etiqueta vazada: os sistemas. */
    val Systems = filled("systems") {
        moveTo(5f, 3f); lineTo(19f, 3f); lineTo(19f, 19.5f); lineTo(17.5f, 21f); lineTo(6.5f, 21f); lineTo(5f, 19.5f); close()
        rect(7.3f, 5.6f, 16.7f, 12.6f)
        rect(8f, 15.2f, 9.2f, 18.6f); rect(10.6f, 15.2f, 11.8f, 18.6f); rect(13.2f, 15.2f, 14.4f, 18.6f)
    }

    val Favorites = filled("favorites") {
        val pts = (0 until 10).map { i ->
            val r = if (i % 2 == 0) 9.8f else 4.3f
            val a = Math.toRadians(-90.0 + i * 36.0)
            (12f + r * cos(a).toFloat()) to (12.6f + r * sin(a).toFloat())
        }
        moveTo(pts[0].first, pts[0].second)
        pts.drop(1).forEach { (x, y) -> lineTo(x, y) }
        close()
    }

    /** Relógio: disco cheio com ponteiros vazados. */
    val Recent = filled("recent") {
        circle(12f, 12f, 9.5f)
        moveTo(11.1f, 5.6f); lineTo(12.9f, 5.6f); lineTo(12.9f, 11.3f); lineTo(16.6f, 13.6f); lineTo(15.7f, 15.1f); lineTo(11.1f, 12.3f); close()
    }

    /** Engrenagem com furo no meio. */
    val Settings = filled("settings") {
        val teeth = 8
        val outer = 10.2f; val inner = 7.6f
        for (i in 0 until teeth * 4) {
            val a = Math.toRadians(i * 360.0 / (teeth * 4) - 90.0 + 360.0 / (teeth * 8))
            val r = if ((i / 2) % 2 == 0) outer else inner
            val x = 12f + r * cos(a).toFloat(); val y = 12f + r * sin(a).toFloat()
            if (i == 0) moveTo(x, y) else lineTo(x, y)
        }
        close()
        circle(12f, 12f, 3.4f)
    }

    /** Símbolo de desligar. */
    val Exit = stroked("exit", 2.6f) {
        moveTo(12f, 2.8f); lineTo(12f, 11.2f)
        moveTo(7.2f, 5.8f)
        arcTo(8.4f, 8.4f, 0f, true, false, 16.8f, 5.8f)
    }

    private fun PathBuilder.poly(vararg p: Float) {
        moveTo(p[0], p[1])
        var i = 2
        while (i < p.size) { lineTo(p[i], p[i + 1]); i += 2 }
        close()
    }

    /** Cubo: Configurações do Sistema. */
    val SystemCube = filled("system-cube") {
        poly(12f, 3.6f, 19.2f, 7.6f, 12f, 11.4f, 4.8f, 7.6f)
        poly(4f, 8.6f, 11.4f, 12.6f, 11.4f, 20.8f, 4f, 16.6f)
        poly(20f, 8.6f, 12.6f, 12.6f, 12.6f, 20.8f, 20f, 16.6f)
    }

    /** Quadro com paisagem: Configurações de Tema. */
    val Theme = filled("theme") {
        rect(3f, 5f, 21f, 19f)
        poly(5f, 17f, 10f, 10.5f, 13f, 14f, 15f, 12f, 19f, 17f)
        circle(16f, 8.6f, 1.6f)
    }

    /** Chave inglesa: a marca pequena dos itens de Configurações. */
    val Wrench = filled("wrench") {
        circle(16.2f, 7.8f, 4.4f)
        circle(18.4f, 5.6f, 2.3f)
        poly(3.9f, 17.9f, 6.1f, 20.1f, 14.6f, 11.6f, 12.4f, 9.4f)
    }

    /** Ícone de cada grupo de Configurações (e dos itens dentro dele). */
    fun forKey(key: String): ImageVector = when (key) {
        "system" -> SystemCube
        "theme" -> Theme
        "controller" -> Games
        "game" -> Item
        "clock" -> Recent
        else -> Settings
    }

    /** Moldura com montanha e sol: categoria Fotos. */
    val Photos = filled("photos") {
        rect(2.5f, 4.5f, 21.5f, 19.5f)
        rect(4.5f, 6.5f, 19.5f, 17.5f)
        moveTo(5.5f, 16.5f); lineTo(10f, 10.5f); lineTo(13f, 14f); lineTo(15f, 12f); lineTo(18.5f, 16.5f); close()
        circle(16f, 9f, 1.4f)
    }

    /** Disco de jogo (quando não há capa). */
    val Item = filled("item") {
        circle(12f, 12f, 10f)
        circle(12f, 12f, 2.4f)
    }

    /** Pessoa: categoria Usuários. */
    val Users = filled("users") {
        circle(12f, 7.8f, 4.3f)
        moveTo(3.5f, 21f)
        curveTo(3.5f, 15.6f, 7.4f, 13.2f, 12f, 13.2f)
        curveTo(16.6f, 13.2f, 20.5f, 15.6f, 20.5f, 21f)
        close()
    }

    /** Sinal de mais: "Criar novo usuário". */
    val Plus = filled("plus") {
        rect(10.6f, 4f, 13.4f, 20f)
        rect(4f, 10.6f, 20f, 13.4f)
    }

    /** Símbolos dos avatares (ordem de [XmbCatalog.avatarChoices]). */
    val avatarGlyphs: List<ImageVector> by lazy { listOf(Favorites, Games, Item, SystemCube, Systems, Theme, Recent, Settings) }

    fun forCategory(id: CategoryId): ImageVector = when (id) {
        CategoryId.Users -> Users
        CategoryId.Games -> Games
        CategoryId.Systems -> Systems
        CategoryId.Favorites -> Favorites
        CategoryId.Recent -> Recent
        CategoryId.Photos -> Photos
        CategoryId.Settings -> Settings
        CategoryId.Exit -> Exit
    }
}
