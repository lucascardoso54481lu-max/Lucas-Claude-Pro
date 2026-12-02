package com.lucas.lpps3.feature.settings

import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class SettingsStoreTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun TestScope.store() = PreferenceDataStoreFactory.create(scope = backgroundScope) { tmp.newFile("s.preferences_pb").also { it.delete() } }

    @Test fun defaults() = runTest(UnconfinedTestDispatcher()) {
        assertEquals(Settings(), SettingsStore(store()).settings.first())
    }

    @Test fun updatePersists() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        SettingsStore(ds).update { it.copy(color = BackgroundColor.Purple, sounds = false, bootStyle = BootStyle.Short, bootVolume = 40, pressAnyButton = true, gameModeDnd = true, fastForwardSpeed = 4) }
        assertEquals(
            Settings(BackgroundColor.Purple, sounds = false, bootStyle = BootStyle.Short, bootVolume = 40, pressAnyButton = true, gameModeDnd = true, fastForwardSpeed = 4),
            SettingsStore(ds).settings.first(),
        )
    }

    @Test fun unknownColorFallsBackToAuto() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        ds.edit { it[stringPreferencesKey("color")] = "Arcoiris" }
        assertEquals(BackgroundColor.Auto, SettingsStore(ds).settings.first().color)
    }

    @Test fun musicOnByDefaultAndPersists() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        assertEquals(true, SettingsStore(ds).settings.first().music)
        SettingsStore(ds).update { it.copy(music = false) }
        assertEquals(false, SettingsStore(ds).settings.first().music)
    }

    @Test fun coversByDefaultDiscsWhenChosen() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        assertEquals(true, SettingsStore(ds).settings.first().showCovers)
        SettingsStore(ds).update { it.copy(showCovers = false) }
        assertEquals(false, SettingsStore(ds).settings.first().showCovers)
    }

    @Test fun oldDiscsChoiceIsReplacedByCovers() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        // A escolha antiga ("Discos", chave show_covers) não vale mais: agora as capas ficam ligadas.
        ds.edit { it[androidx.datastore.preferences.core.booleanPreferencesKey("show_covers")] = false }
        assertEquals(true, SettingsStore(ds).settings.first().showCovers)
    }

    @Test fun otherUpdatesKeepFastForward() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        SettingsStore(ds).update { it.copy(fastForwardSpeed = 4) }
        SettingsStore(ds).update { it.copy(sounds = false) }
        assertEquals(4, SettingsStore(ds).settings.first().fastForwardSpeed)
    }

    @Test fun oldBootOffBecomesOff() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        ds.edit { it[androidx.datastore.preferences.core.booleanPreferencesKey("boot_screen")] = false }
        assertEquals(BootStyle.Off, SettingsStore(ds).settings.first().bootStyle)
    }

    @Test fun weatherByLocationByDefaultAndCityPersists() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        assertEquals(WeatherMode.Location, SettingsStore(ds).settings.first().weatherMode)
        SettingsStore(ds).update { it.copy(weatherMode = WeatherMode.City, weatherCity = "Campinas") }
        val s = SettingsStore(ds).settings.first()
        assertEquals(WeatherMode.City, s.weatherMode)
        assertEquals("Campinas", s.weatherCity)
    }

    @Test fun wavesDefaultTo1_3xAndPersist() = runTest(UnconfinedTestDispatcher()) {
        val ds = store()
        assertEquals(1.3f, SettingsStore(ds).settings.first().waveSpeed, 0.001f)
        assertEquals(false, SettingsStore(ds).settings.first().wavesPaused)
        SettingsStore(ds).update { it.copy(waveSpeed = 0.55f, wavesPaused = true) }
        assertEquals(0.55f, SettingsStore(ds).settings.first().waveSpeed, 0.001f)
        assertEquals(true, SettingsStore(ds).settings.first().wavesPaused)
    }

    @Test fun bootDefaults() = runTest(UnconfinedTestDispatcher()) {
        val s = SettingsStore(store()).settings.first()
        assertEquals(BootStyle.Full, s.bootStyle)
        assertEquals(70, s.bootVolume)
        assertEquals(false, s.pressAnyButton)
    }

    @Test fun eachProfileHasItsOwnSettings() = runTest(UnconfinedTestDispatcher()) {
        val stores = mutableMapOf<String, androidx.datastore.core.DataStore<androidx.datastore.preferences.core.Preferences>>()
        val current = kotlinx.coroutines.flow.MutableStateFlow("p0")
        val s = SettingsStore({ id -> stores.getOrPut(id) { PreferenceDataStoreFactory.create(scope = backgroundScope) { tmp.newFile("$id.preferences_pb").also { it.delete() } } } }, current)
        s.update { it.copy(color = BackgroundColor.Red) }
        current.value = "p1"
        assertEquals(BackgroundColor.Auto, s.settings.first().color)
        s.update { it.copy(color = BackgroundColor.Green) }
        current.value = "p0"
        assertEquals(BackgroundColor.Red, s.settings.first().color)
    }

    @Test fun fastForwardDefaultsTo2x() = runTest(UnconfinedTestDispatcher()) {
        assertEquals(2, SettingsStore(store()).settings.first().fastForwardSpeed)
    }
}
