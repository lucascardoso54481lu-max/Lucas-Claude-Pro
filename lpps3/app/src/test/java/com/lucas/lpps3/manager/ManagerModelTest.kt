package com.lucas.lpps3.manager

import com.lucas.lpps3.feature.emulators.apps.AppState
import com.lucas.lpps3.feature.emulators.cores.CoreState
import com.lucas.lpps3.feature.emulators.download.Progress
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ManagerModelTest {
    @Test fun consolesGroupedByManufacturer() {
        val c = ManagerModel.consoles
        assertEquals(18, c.size)
        assertEquals(listOf("Nintendo", "Sony", "Sega"), c.map { it.manufacturer }.distinct())
        assertEquals(8, c.count { it.manufacturer == "Nintendo" })
        assertEquals(2, c.count { it.manufacturer == "Sony" })
        assertEquals(8, c.count { it.manufacturer == "Sega" })
    }

    @Test fun optionsCoreFirstRecommended() {
        val o = ManagerModel.options("PS1")
        assertEquals(OptionKind.Core, o.first().kind)
        assertEquals("swanstation", o.first().id)
        assertTrue(o.first().recommended)
        assertTrue(o.any { it.kind == OptionKind.App && it.id == "duckstation" })
    }

    @Test fun threeDsOffersAzaharApp() = assertTrue(ManagerModel.options("N3DS").any { it.id == "azahar" })

    @Test fun coreActionsByState() {
        assertEquals(listOf(Action.Download), ManagerModel.coreActions(CoreState.NotInstalled, isDefault = false))
        assertEquals(listOf(Action.Cancel), ManagerModel.coreActions(CoreState.Downloading(Progress(1, 10, 0)), false))
        assertEquals(listOf(Action.SetDefault, Action.Remove), ManagerModel.coreActions(CoreState.Installed("v1"), false))
        assertEquals(listOf(Action.Remove), ManagerModel.coreActions(CoreState.Installed("v1"), true))
        assertEquals(listOf(Action.Update, Action.SetDefault, Action.Remove), ManagerModel.coreActions(CoreState.UpdateAvailable("v1", "v2"), false))
        assertEquals(listOf(Action.Download), ManagerModel.coreActions(CoreState.Error("x"), false))
    }

    @Test fun appActionsByState() {
        assertEquals(listOf(Action.Download), ManagerModel.appActions(AppState.Available("1", 5), installedForDefault = false, isDefault = false, external = null))
        assertEquals(listOf(Action.Open, Action.Configure, Action.SetDefault), ManagerModel.appActions(AppState.Installed("1"), true, false, null))
        assertEquals(listOf(Action.Update, Action.Open, Action.Configure, Action.SetDefault), ManagerModel.appActions(AppState.UpdateAvailable("1", "2", 5), true, false, null))
        assertEquals(listOf(Action.OpenStore), ManagerModel.appActions(AppState.External(null), false, false, external = ExternalKind.Store))
        assertEquals(listOf(Action.OpenPage, Action.Open, Action.Configure, Action.SetDefault), ManagerModel.appActions(AppState.External("1.0"), true, false, ExternalKind.Page))
    }

    @Test fun statusLabels() {
        assertEquals("Não instalado", ManagerModel.coreStatus(CoreState.NotInstalled))
        assertEquals("Baixando 50%", ManagerModel.coreStatus(CoreState.Downloading(Progress(5, 10, 0))))
        assertEquals("Atualização disponível", ManagerModel.coreStatus(CoreState.UpdateAvailable("a", "b")))
        assertEquals("Erro na instalação: sem rede", ManagerModel.coreStatus(CoreState.Error("sem rede")))
        assertEquals("Incompatível com o dispositivo", ManagerModel.appStatus(AppState.Incompatible))
        assertEquals("Disponível para download (2127.1)", ManagerModel.appStatus(AppState.Available("2127.1", null)))
    }

    @Test fun speedAndSize() {
        assertEquals("48,8 MB", ManagerModel.size(51_200_000))
        assertEquals("1,5 MB/s", ManagerModel.speed(1_572_864))
    }
}
