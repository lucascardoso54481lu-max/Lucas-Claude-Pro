package com.lucas.lpps3.core.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import com.lucas.lpps3.core.ui.R

/** Noto Sans (SIL Open Font License), só latim — limpa e parecida com fonte de console. Variável no eixo "wght". */
@OptIn(androidx.compose.ui.text.ExperimentalTextApi::class)
val UiFont = FontFamily(
    listOf(300, 400, 500, 600, 700).map { w ->
        Font(R.font.noto_sans, FontWeight(w), variationSettings = FontVariation.Settings(FontVariation.weight(w)))
    },
)

private val base = TextStyle(fontFamily = UiFont)

/** Todos os estilos do Material com a Noto Sans (os textos sem estilo próprio também a usam). */
val Lpps3Typography: Typography = Typography().let { t ->
    Typography(
        displayLarge = t.displayLarge.merge(base), displayMedium = t.displayMedium.merge(base), displaySmall = t.displaySmall.merge(base),
        headlineLarge = t.headlineLarge.merge(base), headlineMedium = t.headlineMedium.merge(base), headlineSmall = t.headlineSmall.merge(base),
        titleLarge = t.titleLarge.merge(base), titleMedium = t.titleMedium.merge(base), titleSmall = t.titleSmall.merge(base),
        bodyLarge = t.bodyLarge.merge(base), bodyMedium = t.bodyMedium.merge(base), bodySmall = t.bodySmall.merge(base),
        labelLarge = t.labelLarge.merge(base), labelMedium = t.labelMedium.merge(base), labelSmall = t.labelSmall.merge(base),
    )
}
