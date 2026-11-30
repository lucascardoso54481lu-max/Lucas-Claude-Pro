package com.lucas.lpps3.core.input

/** Leitura dos eixos de um controle num instante. Valores de -1 a 1 (gatilhos de 0 a 1). */
data class AxisSnapshot(
    val x: Float,
    val y: Float,
    val hatX: Float,
    val hatY: Float,
    val leftTrigger: Float,
    val rightTrigger: Float,
)
