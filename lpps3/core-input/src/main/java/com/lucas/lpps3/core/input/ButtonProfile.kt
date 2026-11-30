package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.LauncherAction
import kotlinx.serialization.Serializable

/** Liga códigos de tecla (KeyEvent.KEYCODE_*) a ações da launcher. */
@Serializable
data class ButtonProfile(val bindings: Map<Int, LauncherAction>) {

    fun actionFor(keyCode: Int): LauncherAction? = bindings[keyCode]

    /** Cada ação fica com um botão só: a ligação nova vence e a antiga some. */
    fun rebind(keyCode: Int, action: LauncherAction): ButtonProfile =
        ButtonProfile(bindings.filterValues { it != action } + (keyCode to action))
}
