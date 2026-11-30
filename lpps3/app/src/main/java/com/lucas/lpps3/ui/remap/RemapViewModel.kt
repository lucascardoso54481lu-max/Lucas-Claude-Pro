package com.lucas.lpps3.ui.remap

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.core.input.ButtonProfile
import com.lucas.lpps3.core.input.DefaultProfiles
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.KeyCapture
import com.lucas.lpps3.core.input.ProfileStore
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.core.input.model.LauncherAction
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class RemapState(
    val step: LauncherAction?,
    val profile: ButtonProfile,
    val done: Boolean,
    val stepIndex: Int = 0,
    val totalSteps: Int = RemapViewModel.STEPS.size,
    val keyAlreadyUsed: Boolean = false,
)

@HiltViewModel
class RemapViewModel @Inject constructor(
    private val profiles: ProfileStore,
    private val manager: GamepadManager,
    private val capture: KeyCapture,
) : ViewModel() {

    private var descriptor: String? = null
    private val usedKeys = mutableSetOf<Int>()
    private val _state = MutableStateFlow(RemapState(step = null, profile = ButtonProfile(emptyMap()), done = false))
    val state: StateFlow<RemapState> = _state.asStateFlow()

    fun start(descriptor: String) {
        this.descriptor = descriptor
        usedKeys.clear()
        // Começa do padrão: o que for pulado continua funcionando.
        _state.value = RemapState(step = STEPS.first(), profile = defaultFor(descriptor), done = false)
        capture.setCapture { _, keyCode -> onRawKey(keyCode) }
    }

    fun onRawKey(keyCode: Int) {
        val current = _state.value
        val step = current.step ?: return
        // Um botão já usado nesta sessão é recusado, para nenhuma ação ficar sem botão.
        if (!usedKeys.add(keyCode)) {
            _state.value = current.copy(keyAlreadyUsed = true)
            return
        }
        advance(current.profile.rebind(keyCode, step))
    }

    fun skip() {
        if (_state.value.step == null) return
        advance(_state.value.profile)
    }

    fun resetToDefault() {
        val d = descriptor ?: return
        capture.setCapture(null)
        _state.value = _state.value.copy(step = null, profile = defaultFor(d), done = true)
        viewModelScope.launch { profiles.clear(d) }
    }

    /** Sai sem salvar e devolve o controle para a navegação. */
    fun cancel() {
        capture.setCapture(null)
        _state.value = _state.value.copy(step = null)
    }

    private fun advance(profile: ButtonProfile) {
        val next = _state.value.stepIndex + 1
        if (next >= STEPS.size) {
            capture.setCapture(null)
            _state.value = _state.value.copy(
                step = null, profile = profile, done = true, stepIndex = STEPS.size, keyAlreadyUsed = false,
            )
            val d = descriptor ?: return
            viewModelScope.launch { profiles.save(d, profile) }
        } else {
            _state.value = _state.value.copy(step = STEPS[next], profile = profile, stepIndex = next, keyAlreadyUsed = false)
        }
    }

    private fun defaultFor(descriptor: String): ButtonProfile {
        val family = manager.gamepads.value.firstOrNull { it.descriptor == descriptor }?.family ?: GamepadFamily.Generic
        return DefaultProfiles.forFamily(family)
    }

    override fun onCleared() {
        capture.setCapture(null)
    }

    companion object {
        val STEPS = listOf(
            LauncherAction.Confirm, LauncherAction.Back, LauncherAction.Options, LauncherAction.Search,
            LauncherAction.PrevCategory, LauncherAction.NextCategory,
            LauncherAction.Up, LauncherAction.Down, LauncherAction.Left, LauncherAction.Right,
        )
    }
}
