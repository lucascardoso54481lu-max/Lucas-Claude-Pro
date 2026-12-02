package com.lucas.lpps3.ui.status

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.feature.assistant.weather.WeatherResult
import com.lucas.lpps3.feature.settings.SettingsStore
import com.lucas.lpps3.weather.WeatherService
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.model.GamepadInfo
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject

@HiltViewModel
class StatusViewModel @Inject constructor(
    manager: GamepadManager,
    private val weather: WeatherService,
    settings: SettingsStore,
) : ViewModel() {
    val gamepads: StateFlow<List<GamepadInfo>> = manager.gamepads
    val weatherNow: StateFlow<WeatherResult?> = weather.state

    init {
        // Busca ao abrir e a cada 30 min; recomeça se a fonte do clima mudar.
        viewModelScope.launch {
            settings.settings.map { it.weatherMode to it.weatherCity }.distinctUntilChanged().collectLatest {
                while (true) {
                    runCatching { weather.refresh() }
                    delay(30 * 60_000L)
                }
            }
        }
    }
}
