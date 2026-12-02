package com.lucas.lpps3.weather

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Build
import androidx.core.content.ContextCompat
import com.lucas.lpps3.feature.assistant.weather.WeatherRepository
import com.lucas.lpps3.feature.assistant.weather.WeatherResult
import com.lucas.lpps3.feature.assistant.weather.WeatherSource
import com.lucas.lpps3.feature.settings.SettingsStore
import com.lucas.lpps3.feature.settings.WeatherMode
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.io.File
import kotlin.coroutines.resume

/** Clima da barra e do assistente: localização aproximada ou cidade digitada; cache de 30 min. */
class WeatherService(private val context: Context, private val settings: SettingsStore) {
    private val repo = WeatherRepository(File(context.filesDir, "weather"))
    private val _state = MutableStateFlow<WeatherResult?>(null)
    val state: StateFlow<WeatherResult?> = _state

    /** Por que não há clima agora (para o assistente explicar). Null = tudo certo. */
    @Volatile var problem: String? = null
        private set

    fun hasLocationPermission() =
        ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    suspend fun refresh(force: Boolean = false): WeatherResult? = withContext(Dispatchers.IO) {
        val s = settings.settings.first()
        val source: WeatherSource? = when (s.weatherMode) {
            WeatherMode.Off -> { problem = "O clima está desligado em Configurações."; null }
            WeatherMode.City -> if (s.weatherCity.isBlank()) { problem = "Nenhuma cidade digitada."; null } else WeatherSource.City(s.weatherCity)
            WeatherMode.Location -> if (!hasLocationPermission()) {
                problem = "Sem permissão de localização. Libere em Configurações → Clima na barra, ou digite a cidade."
                null
            } else {
                location()?.let { WeatherSource.Coordinates(it.latitude, it.longitude, placeName(it)) }
                    ?: run { problem = "Não consegui a localização agora (GPS/rede desligados?)."; null }
            }
        }
        val result = source?.let { repo.current(it, force) }
        if (source != null) problem = if (result == null) "Sem internet para buscar o clima." else null
        _state.value = if (s.weatherMode == WeatherMode.Off) null else result ?: _state.value
        result
    }

    @SuppressLint("MissingPermission")
    private suspend fun location(): Location? {
        val lm = context.getSystemService(LocationManager::class.java) ?: return null
        val known = listOf(LocationManager.NETWORK_PROVIDER, LocationManager.PASSIVE_PROVIDER, LocationManager.GPS_PROVIDER)
            .mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }
            .maxByOrNull { it.time }
        if (known != null) return known
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R || !lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) return null
        return withTimeoutOrNull(10_000) {
            suspendCancellableCoroutine { cont ->
                runCatching {
                    lm.getCurrentLocation(LocationManager.NETWORK_PROVIDER, null, context.mainExecutor) { cont.resume(it) }
                }.onFailure { cont.resume(null) }
            }
        }
    }

    @Suppress("DEPRECATION")
    private fun placeName(l: Location): String = runCatching {
        Geocoder(context).getFromLocation(l.latitude, l.longitude, 1)?.firstOrNull()?.let { it.subAdminArea ?: it.locality }
    }.getOrNull() ?: "Sua região"
}
