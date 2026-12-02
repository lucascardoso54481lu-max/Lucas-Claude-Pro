package com.lucas.lpps3.feature.assistant.weather

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.double
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale
import kotlin.math.roundToInt

@Serializable
data class DayForecast(val date: String, val code: Int, val maxC: Int, val minC: Int)

@Serializable
data class Weather(val temperatureC: Int, val code: Int, val isDay: Boolean, val days: List<DayForecast>)

data class Place(val name: String, val latitude: Double, val longitude: Double)

/** De onde vem o clima: localização aproximada do celular ou cidade digitada. */
sealed interface WeatherSource {
    data class Coordinates(val latitude: Double, val longitude: Double, val name: String) : WeatherSource
    data class City(val name: String) : WeatherSource
}

data class WeatherResult(val weather: Weather, val placeName: String, val fetchedAt: Long, val stale: Boolean)

/** Open-Meteo: grátis e sem chave. */
object OpenMeteo {
    private val json = Json { ignoreUnknownKeys = true }

    fun forecastUrl(lat: Double, lon: Double): String =
        "https://api.open-meteo.com/v1/forecast?latitude=${fmt(lat)}&longitude=${fmt(lon)}" +
            "&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3"

    fun geocodeUrl(city: String): String =
        "https://geocoding-api.open-meteo.com/v1/search?name=${URLEncoder.encode(city.trim(), "UTF-8")}&count=1&language=pt&format=json"

    fun parseForecast(body: String): Weather? = runCatching {
        val root = json.parseToJsonElement(body).jsonObject
        val cur = root.getValue("current").jsonObject
        val daily = root.getValue("daily").jsonObject
        fun arr(k: String) = daily.getValue(k).jsonArray
        val dates = arr("time")
        Weather(
            temperatureC = cur.getValue("temperature_2m").jsonPrimitive.double.roundToInt(),
            code = cur.getValue("weather_code").jsonPrimitive.int,
            isDay = cur["is_day"]?.jsonPrimitive?.int != 0,
            days = dates.indices.map { i ->
                DayForecast(
                    date = dates[i].jsonPrimitive.content,
                    code = arr("weather_code")[i].jsonPrimitive.int,
                    maxC = arr("temperature_2m_max")[i].jsonPrimitive.double.roundToInt(),
                    minC = arr("temperature_2m_min")[i].jsonPrimitive.double.roundToInt(),
                )
            },
        )
    }.getOrNull()

    fun parsePlace(body: String): Place? = runCatching {
        val first = json.parseToJsonElement(body).jsonObject["results"]?.jsonArray?.firstOrNull()?.jsonObject ?: return null
        Place(first.getValue("name").jsonPrimitive.content, first.getValue("latitude").jsonPrimitive.double, first.getValue("longitude").jsonPrimitive.double)
    }.getOrNull()

    private fun fmt(v: Double) = String.format(Locale.ROOT, "%.2f", v)
}

/** Códigos WMO do Open-Meteo em PT-BR, com um símbolo curto para a barra. */
object WeatherCodes {
    fun text(code: Int): String = when (code) {
        0 -> "Céu limpo"
        1 -> "Quase limpo"
        2 -> "Parcialmente nublado"
        3 -> "Nublado"
        45, 48 -> "Neblina"
        51, 53, 55, 56, 57 -> "Garoa"
        61 -> "Chuva fraca"
        63 -> "Chuva"
        65, 66, 67 -> "Chuva forte"
        71, 73, 75, 77 -> "Neve"
        80, 81 -> "Pancadas de chuva"
        82 -> "Pancadas fortes"
        85, 86 -> "Neve"
        95 -> "Trovoada"
        96, 99 -> "Trovoada com granizo"
        else -> "Tempo variável"
    }

    fun glyph(code: Int, isDay: Boolean): String = when (code) {
        0, 1 -> if (isDay) "☀" else "☾"
        2 -> "⛅"
        3, 45, 48 -> "☁"
        in 51..67, in 80..82 -> "☂"
        in 71..77, 85, 86 -> "❄"
        in 95..99 -> "⚡"
        else -> "☁"
    }
}

/** Busca o clima com cache de 30 min em arquivo. Sem internet, usa o último (marcado como antigo). */
class WeatherRepository(
    private val dir: File,
    private val http: (String) -> String? = ::httpGet,
    private val clock: () -> Long = System::currentTimeMillis,
) {
    @Serializable
    private data class Cached(val key: String, val at: Long, val place: String, val weather: Weather)

    private val json = Json { ignoreUnknownKeys = true }
    private val file get() = File(dir, "weather.json")

    suspend fun current(source: WeatherSource, force: Boolean = false): WeatherResult? {
        val key = when (source) {
            is WeatherSource.Coordinates -> "coord:${"%.1f".format(Locale.ROOT, source.latitude)},${"%.1f".format(Locale.ROOT, source.longitude)}"
            is WeatherSource.City -> "city:" + source.name.trim().lowercase()
        }
        val cached = runCatching { json.decodeFromString<Cached>(file.readText()) }.getOrNull()?.takeIf { it.key == key }
        if (!force && cached != null && clock() - cached.at < CACHE_MS) return WeatherResult(cached.weather, cached.place, cached.at, stale = false)

        val fresh = fetch(source)
        if (fresh != null) {
            val (place, weather) = fresh
            val now = clock()
            runCatching { dir.mkdirs(); file.writeText(json.encodeToString(Cached.serializer(), Cached(key, now, place, weather))) }
            return WeatherResult(weather, place, now, stale = false)
        }
        return cached?.let { WeatherResult(it.weather, it.place, it.at, stale = true) }
    }

    private fun fetch(source: WeatherSource): Pair<String, Weather>? {
        val place = when (source) {
            is WeatherSource.Coordinates -> Place(source.name, source.latitude, source.longitude)
            is WeatherSource.City -> http(OpenMeteo.geocodeUrl(source.name))?.let(OpenMeteo::parsePlace) ?: return null
        }
        val weather = http(OpenMeteo.forecastUrl(place.latitude, place.longitude))?.let(OpenMeteo::parseForecast) ?: return null
        return place.name to weather
    }

    companion object {
        const val CACHE_MS = 30 * 60_000L

        fun httpGet(url: String): String? = runCatching {
            (URL(url).openConnection() as HttpURLConnection).run {
                connectTimeout = 8_000
                readTimeout = 8_000
                setRequestProperty("User-Agent", "LPPS3")
                try {
                    if (responseCode != 200) null else inputStream.bufferedReader().use { it.readText() }
                } finally {
                    disconnect()
                }
            }
        }.getOrNull()
    }
}
