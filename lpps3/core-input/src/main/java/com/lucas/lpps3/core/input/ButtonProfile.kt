package com.lucas.lpps3.core.input

import android.view.KeyEvent
import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.serialization.Serializable

/** Liga códigos de tecla (KeyEvent.KEYCODE_*) a ações da launcher. */
@Serializable
data class ButtonProfile(val bindings: Map<Int, LauncherAction>) {

    fun actionFor(keyCode: Int): LauncherAction? = bindings[keyCode]

    /**
     * Cada ação fica com um botão de controle só: a ligação nova vence e a antiga some.
     * As teclas de segurança ([FALLBACK_KEYS]) continuam valendo.
     */
    fun rebind(keyCode: Int, action: LauncherAction): ButtonProfile =
        ButtonProfile(
            bindings.filter { (key, value) -> value != action || key in FALLBACK_KEYS } + (keyCode to action),
        )

    companion object {
        val FALLBACK_KEYS = setOf(KeyEvent.KEYCODE_BACK, KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_DPAD_CENTER)
    }
}
