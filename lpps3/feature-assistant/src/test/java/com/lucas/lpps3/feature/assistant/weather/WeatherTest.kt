package com.lucas.lpps3.feature.assistant.weather

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class WeatherTest {
    @get:Rule val tmp = TemporaryFolder()

    private val forecast = """
        {"latitude":-23.5,"longitude":-46.625,"generationtime_ms":0.05,"utc_offset_seconds":-10800,"timezone":"America/Sao_Paulo",
         "current_units":{"time":"iso8601","interval":"seconds","temperature_2m":"°C","weather_code":"wmo code","is_day":""},
         "current":{"time":"2026-12-02T10:00","interval":900,"temperature_2m":24.3,"weather_code":3,"is_day":1},
         "daily_units":{"time":"iso8601","weather_code":"wmo code","temperature_2m_max":"°C","temperature_2m_min":"°C"},
         "daily":{"time":["2026-12-02","2026-12-03","2026-12-04"],"weather_code":[61,3,0],"temperature_2m_max":[27.1,29.0,30.2],"temperature_2m_min":[18.4,19.0,19.9]}}
    """.trimIndent()

    private val geocode = """{"results":[{"id":3467865,"name":"Campinas","latitude":-22.90556,"longitude":-47.06083,"country":"Brasil","admin1":"São Paulo"}],"generationtime_ms":0.6}"""

    @Test fun parsesForecast() {
        val w = OpenMeteo.parseForecast(forecast)!!
        assertEquals(24, w.temperatureC)
        assertEquals(3, w.code)
        assertTrue(w.isDay)
        assertEquals(3, w.days.size)
        assertEquals(DayForecast("2026-12-03", 3, 29, 19), w.days[1])
    }

    @Test fun parsesCity() {
        assertEquals(Place("Campinas", -22.90556, -47.06083), OpenMeteo.parsePlace(geocode))
        assertNull(OpenMeteo.parsePlace("""{"generationtime_ms":0.3}"""))
    }

    @Test fun badJsonIsNull() {
        assertNull(OpenMeteo.parseForecast("<html>erro</html>"))
    }

    @Test fun everyCodeHasPortugueseText() {
        listOf(0, 1, 2, 3, 45, 48, 51, 61, 63, 65, 71, 80, 95, 99, 1234).forEach { assertTrue(WeatherCodes.text(it).isNotBlank()) }
        assertEquals("Chuva fraca", WeatherCodes.text(61))
        assertEquals("Nublado", WeatherCodes.text(3))
    }

    private class FakeHttp(private val bodies: Map<String, String>) : (String) -> String? {
        val calls = mutableListOf<String>()
        override fun invoke(url: String): String? {
            calls += url
            return bodies.entries.firstOrNull { url.contains(it.key) }?.value
        }
    }

    @Test fun cachesFor30Minutes() = runTest {
        var now = 1_000_000L
        val http = FakeHttp(mapOf("api.open-meteo.com" to forecast))
        val repo = WeatherRepository(File(tmp.root, "w"), http, clock = { now })
        val src = WeatherSource.Coordinates(-23.5, -46.6, "Aqui")
        assertEquals(24, repo.current(src)!!.weather.temperatureC)
        now += 29 * 60_000
        repo.current(src)
        assertEquals(1, http.calls.size)
        now += 2 * 60_000
        repo.current(src)
        assertEquals(2, http.calls.size)
    }

    @Test fun cityIsLookedUpFirst() = runTest {
        val http = FakeHttp(mapOf("geocoding-api" to geocode, "api.open-meteo.com" to forecast))
        val repo = WeatherRepository(File(tmp.root, "w"), http, clock = { 0L })
        val r = repo.current(WeatherSource.City("Campinas"))!!
        assertEquals("Campinas", r.placeName)
        assertTrue(http.calls[0].contains("geocoding-api.open-meteo.com") && http.calls[0].contains("name=Campinas"))
        assertTrue(http.calls[1].contains("latitude=-22.91"))
    }

    @Test fun offlineUsesOldCacheElseNull() = runTest {
        var now = 0L
        var online = true
        val repo = WeatherRepository(File(tmp.root, "w"), { if (online) forecast else null }, clock = { now })
        val src = WeatherSource.Coordinates(1.0, 2.0, "Aqui")
        repo.current(src)
        online = false
        now += 5 * 3_600_000L
        val stale = repo.current(src)!!
        assertTrue(stale.stale)
        assertNull(WeatherRepository(File(tmp.root, "outro"), { null }, clock = { 0L }).current(src))
    }
}
