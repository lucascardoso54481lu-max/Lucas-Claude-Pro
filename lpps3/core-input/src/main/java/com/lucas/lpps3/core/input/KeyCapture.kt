package com.lucas.lpps3.core.input

/** Desvia as teclas de controle para um listener (tela de remapeamento). Null desliga. */
interface KeyCapture {
    fun setCapture(listener: ((deviceId: Int, keyCode: Int) -> Unit)?)
}
