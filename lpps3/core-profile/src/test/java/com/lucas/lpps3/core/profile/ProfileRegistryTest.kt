package com.lucas.lpps3.core.profile

import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class ProfileRegistryTest {
    @get:Rule val tmp = TemporaryFolder()

    private fun TestScope.registry(active: ActiveProfile = ActiveProfile()) =
        ProfileRegistry(PreferenceDataStoreFactory.create(scope = backgroundScope) { tmp.newFile("p.preferences_pb").also { it.delete() } }, active)

    @Test fun startsWithOneDefaultProfile() = runTest(UnconfinedTestDispatcher()) {
        val r = registry()
        assertEquals(listOf(UserProfile(ActiveProfile.DEFAULT_ID, "Jogador 1", 0)), r.profiles.first())
        assertEquals(ActiveProfile.DEFAULT_ID, r.current.first())
    }

    @Test fun createSelectRenameAndDelete() = runTest(UnconfinedTestDispatcher()) {
        val active = ActiveProfile()
        val r = registry(active)
        val ana = r.create("Ana", avatar = 3)
        assertEquals(2, r.profiles.first().size)
        r.select(ana.id)
        assertEquals(ana.id, r.current.first())
        assertEquals(ana.id, active.id.value)
        r.rename(ana.id, "Ana Clara")
        r.setAvatar(ana.id, 5)
        assertEquals(UserProfile(ana.id, "Ana Clara", 5), r.profiles.first().last())
        assertTrue(r.delete(ana.id))
        assertEquals(1, r.profiles.first().size)
        // Apagou o perfil em uso: volta para o primeiro.
        assertEquals(ActiveProfile.DEFAULT_ID, active.id.value)
    }

    @Test fun firstProfileCannotBeDeleted() = runTest(UnconfinedTestDispatcher()) {
        assertFalse(registry().delete(ActiveProfile.DEFAULT_ID))
    }

    @Test fun namesAreTrimmedAndNeverEmpty() = runTest(UnconfinedTestDispatcher()) {
        val r = registry()
        assertEquals("Jogador 2", r.create("   ", 1).name)
        assertEquals("Bia", r.create("  Bia  ", 1).name)
    }

    @Test fun loadRestoresTheLastProfile() = runTest(UnconfinedTestDispatcher()) {
        val ds = PreferenceDataStoreFactory.create(scope = backgroundScope) { tmp.newFile("q.preferences_pb").also { it.delete() } }
        val first = ProfileRegistry(ds, ActiveProfile())
        val bia = first.create("Bia", 2)
        first.select(bia.id)
        val active = ActiveProfile()
        ProfileRegistry(ds, active).load()
        assertEquals(bia.id, active.id.value)
    }

    @Test fun deletedIdIsNeverReused() = runTest(UnconfinedTestDispatcher()) {
        val r = registry()
        r.create("Ana", 1)
        val bia = r.create("Bia", 2)
        r.delete(bia.id)
        val caio = r.create("Caio", 3)
        assertTrue(caio.id != bia.id)
    }
}
