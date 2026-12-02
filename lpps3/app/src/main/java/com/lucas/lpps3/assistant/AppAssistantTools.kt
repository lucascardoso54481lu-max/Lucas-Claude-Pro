package com.lucas.lpps3.assistant

import android.app.ActivityManager
import android.content.Context
import android.hardware.usb.UsbManager
import android.os.PowerManager
import android.os.StatFs
import com.lucas.lpps3.core.input.GamepadManager
import com.lucas.lpps3.core.input.ProfileStore
import com.lucas.lpps3.core.input.model.GamepadFamily
import com.lucas.lpps3.feature.assistant.AppFact
import com.lucas.lpps3.feature.assistant.AssistantTools
import com.lucas.lpps3.feature.assistant.ControllerFact
import com.lucas.lpps3.feature.assistant.ControllerFacts
import com.lucas.lpps3.feature.assistant.CoreFact
import com.lucas.lpps3.feature.assistant.EmulatorFacts
import com.lucas.lpps3.feature.assistant.LibraryFacts
import com.lucas.lpps3.feature.assistant.SystemFacts
import com.lucas.lpps3.feature.assistant.WeatherFacts
import com.lucas.lpps3.feature.emulators.apps.AppCatalog
import com.lucas.lpps3.feature.emulators.cores.CoreCatalog
import com.lucas.lpps3.feature.emulators.cores.CoreManager
import com.lucas.lpps3.feature.emulators.cores.CoreState
import com.lucas.lpps3.feature.emulators.cores.Fit
import com.lucas.lpps3.feature.library.FolderState
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.settings.miui.MiuiIntents
import com.lucas.lpps3.weather.WeatherService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withContext
import java.io.File

/** As ferramentas do assistente lendo o estado real do LPPS3 e do celular. */
class AppAssistantTools(
    private val context: Context,
    private val library: LibraryRepository,
    private val weather: WeatherService,
    private val cores: CoreManager,
    private val gamepads: GamepadManager,
    private val profiles: ProfileStore,
    private val analogStore: com.lucas.lpps3.core.input.analog.AnalogSettingsStore,
    private val analogLog: com.lucas.lpps3.core.input.analog.AnalogLog,
    private val inputSettings: com.lucas.lpps3.core.input.InputSettingsStore,
) : AssistantTools {

    override suspend fun diagnoseAnalog(): com.lucas.lpps3.feature.assistant.AnalogFacts = withContext(Dispatchers.IO) {
        com.lucas.lpps3.feature.assistant.AnalogFacts(
            recent = analogLog.entries().map { e ->
                com.lucas.lpps3.feature.assistant.AnalogApplied(e.game, e.systemId, e.emulator, e.mode.label, e.how, e.at)
            },
            eightWay = analogStore.eightWay.first(),
            deadzonePercent = (inputSettings.deadzone.first() * 100).toInt(),
        )
    }

    override suspend fun getWeather(): WeatherFacts {
        val r = runCatching { weather.refresh() }.getOrNull() ?: weather.state.value
        return WeatherFacts(r, if (r == null) weather.problem else null)
    }

    override suspend fun diagnoseLibrary(): LibraryFacts = withContext(Dispatchers.IO) {
        val state = library.folderState.first()
        LibraryFacts(
            folderChosen = state != FolderState.NotChosen,
            folderAccessOk = state is FolderState.Ok,
            downloadsAccess = library.hasDownloadAccess(),
            games = library.snapshot().size,
            lastScan = library.lastScanLog(),
        )
    }

    override suspend fun diagnoseEmulator(systemId: String): EmulatorFacts? = withContext(Dispatchers.IO) {
        val system = GameSystem.entries.firstOrNull { it.name == systemId } ?: return@withContext null
        val biosDir = File(context.filesDir, "system")
        EmulatorFacts(
            systemId = system.name,
            systemName = system.displayName,
            cores = CoreCatalog.forSystem(system.name).map { c ->
                val st = cores.state(c.id)
                CoreFact(
                    id = c.id,
                    name = c.name,
                    installed = st is CoreState.Installed || st is CoreState.UpdateAvailable,
                    partial = c.fit == Fit.Partial,
                    requiredBiosMissing = c.biosFor(system.name).filter { it.required && !File(biosDir, it.fileName).exists() }.map { it.fileName },
                )
            },
            apps = AppCatalog.forSystem(system.name).mapNotNull { a ->
                val pkg = a.packageName ?: return@mapNotNull null
                AppFact(a.name, pkg, installed = runCatching { context.packageManager.getPackageInfo(pkg, 0) }.isSuccess)
            },
        )
    }

    override suspend fun diagnoseController(): ControllerFacts {
        val usb = runCatching {
            context.getSystemService(UsbManager::class.java)?.deviceList?.values?.map { it.vendorId to it.productId }?.toSet()
        }.getOrNull().orEmpty()
        return ControllerFacts(
            gamepads.gamepads.value.map { g ->
                ControllerFact(
                    name = g.name,
                    type = when (g.family) {
                        GamepadFamily.PlayStation -> "PlayStation"
                        GamepadFamily.Xbox -> "Xbox"
                        GamepadFamily.Nintendo -> "Nintendo"
                        GamepadFamily.Generic -> "genérico"
                    },
                    connection = if ((g.vendorId to g.productId) in usb) "USB" else "Bluetooth",
                    customProfile = runCatching { profiles.profile(g.descriptor).first() != null }.getOrDefault(false),
                )
            },
        )
    }

    override suspend fun diagnoseSystem(): SystemFacts = withContext(Dispatchers.IO) {
        val mem = ActivityManager.MemoryInfo().also { context.getSystemService(ActivityManager::class.java)?.getMemoryInfo(it) }
        val stat = StatFs(context.filesDir.absolutePath)
        SystemFacts(
            ramFreeMb = mem.availMem / MB,
            ramTotalMb = mem.totalMem / MB,
            lowRam = mem.lowMemory,
            storageFreeMb = stat.availableBytes / MB,
            batteryOptimized = context.getSystemService(PowerManager::class.java)?.let { !it.isIgnoringBatteryOptimizations(context.packageName) },
            isMiui = MiuiIntents.isMiui(),
        )
    }

    private companion object { const val MB = 1024L * 1024 }
}
