package com.lucas.lpps3.ui.xmb

/**
 * Posição vertical dos itens na cruz. O item focado fica na âncora (logo abaixo das categorias);
 * os seguintes descem; os anteriores sobem e pulam por cima da linha de categorias ([gapAbove]).
 */
object ItemLayout {

    /** Deslocamento do item [index] em relação à âncora, com a lista na [position] (pode ser fracionária). */
    fun offset(index: Int, position: Float, rowHeight: Float, gapAbove: Float): Float {
        val d = index - position
        val jump = if (d < 0f) gapAbove * minOf(1f, -d) else 0f
        return d * rowHeight - jump
    }

    /** Só os itens perto do foco são desenhados (listas grandes não pesam). */
    fun visibleRange(focused: Int, count: Int, above: Int, below: Int): IntRange {
        if (count <= 0) return IntRange.EMPTY
        return (focused - above).coerceAtLeast(0)..(focused + below).coerceAtMost(count - 1)
    }
}
