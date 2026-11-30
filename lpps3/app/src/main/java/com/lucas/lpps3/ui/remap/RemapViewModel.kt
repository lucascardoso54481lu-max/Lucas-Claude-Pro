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
)

@HiltViewModel
class RemapViewModel @Inject constructor(
    private val profiles: ProfileStore,
    private val manager: GamepadManager,
    private val capture: KeyCapture,
) : ViewModel() {

    private var descriptor: String? = null
    private val _state = MutableStateFlow(RemapState(step = null, profile = ButtonProfile(emptyMap()), done = false))
    val state: StateFlow<RemapState> = _state.asStateFlow()

    fun start(descriptor: String) {
        this.descriptor = descriptor
        _state.value = RemapState(step = STEPS.first(), profile = ButtonProfile(emptyMap()), done = false)
        capture.setCapture { _, keyCode -> onRawKey(keyCode) }
    }

    fun onRawKey(keyCode: Int) {
        val current = _state.value
        val step = current.step ?: return
        advance(current.profile.rebind(keyCode, step))
    }

    fun skip() {
        if (_state.value.step == null) return
        advance(_state.value.profile)
    }

    fun resetToDefault() {
        val d = descriptor ?: return
        capture.setCapture(null)
        val family = manager.gamepads.value.firstOrNull { it.descriptor == d }?.family ?: GamepadFamily.Generic
        _state.value = _state.value.copy(step = null, profile = DefaultProfiles.forFamily(family), done = true)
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
            _state.value = _state.value.copy(step = null, profile = profile, done = true, stepIndex = STEPS.size)
            val d = descriptor ?: return
            viewModelScope.launch { profiles.save(d, profile) }
        } else {
            _state.value = _state.value.copy(step = STEPS[next], profile = profile, stepIndex = next)
        }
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
