package com.lucas.lpps3.ui.xmb

import androidx.lifecycle.ViewModel
import com.lucas.lpps3.core.input.InputBus
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.core.ui.sound.UiSound
import com.lucas.lpps3.core.ui.sound.UiSoundSink
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject

@HiltViewModel
class XmbViewModel @Inject constructor(
    private val bus: InputBus,
    private val sounds: UiSoundSink,
) : ViewModel() {

    /** Construtor dos testes, sem som. */
    constructor(bus: InputBus) : this(bus, UiSoundSink { })

    private val _state = MutableStateFlow(XmbState(SampleData.categories()))
    val state: StateFlow<XmbState> = _state.asStateFlow()

    private val _effects = MutableSharedFlow<XmbEffect>(extraBufferCapacity = 8)
    val effects: SharedFlow<XmbEffect> = _effects.asSharedFlow()

    /** Só recebe o controle enquanto a tela em cruz está visível (chamado num LaunchedEffect). */
    suspend fun collectInput() {
        bus.actions.collect(::onAction)
    }

    fun onAction(action: LauncherAction) {
        val result = _state.value.reduce(action)
        _state.value = result.state
        result.effect?.let { emit(it, isBack = action == LauncherAction.Back) }
    }

    private fun emit(effect: XmbEffect, isBack: Boolean = false) {
        sounds.play(
            when {
                effect is XmbEffect.Activate -> UiSound.Confirm
                isBack -> UiSound.Back
                effect == XmbEffect.Moved(MoveKind.Category) -> UiSound.Category
                else -> UiSound.Move
            },
        )
        _effects.tryEmit(effect)
    }

    fun onTapCategory(index: Int) {
        val current = _state.value
        val next = current.selectCategory(index)
        if (next.categoryIndex != current.categoryIndex) {
            _state.value = next
            emit(XmbEffect.Moved(MoveKind.Category))
        }
    }

    /** Tocar num item foca; tocar no item já focado abre. */
    fun onTapItem(index: Int) {
        val current = _state.value
        if (index == current.focusedIndex) {
            onAction(LauncherAction.Confirm)
            return
        }
        val next = current.focusItem(index)
        if (next.focusedIndex != current.focusedIndex) {
            _state.value = next
            emit(XmbEffect.Moved(MoveKind.Item))
        }
    }
}
