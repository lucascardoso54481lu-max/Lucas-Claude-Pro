# LPPS3 — Decisões tomadas e ajustes pendentes

Registro das decisões que tomei durante a construção (com o custo se estiverem erradas) e dos detalhes menores que os revisores acharam e ficaram para depois.

## Etapa 3

### Decisões
- - T5→T3: XmbViewModel takes SoundPlayer; T5 comes after T3. Ruling: T3 builds the VM without sounds; T5 adds the SoundPlayer param — cost: none.
- Task 3: Ruling: XmbViewModel collects InputBus only via collectInput() inside XmbScreen's LaunchedEffect (not in init) — otherwise hidden screens react to the controller; cost: none. Same bug exists in ControllerTestViewModel (collects in init) → fix in Task 6.
- Task 3: Ruling: touch = taps only (no swipe gestures) — plan's Review Focus 3 asks taps; cost: swiping does nothing.
- Task 3: Ruling: WaveBackground placed at app root (MainActivity) so every screen shares it; rememberTimeOfDayColor() added in core-ui — cost: none.
- Task 3: Ruling: no visual verification possible in cloud (no emulator); layout checked only by build — cost: layout issues surface on device.
- Task 4: Ruling: gamepads for status/hints come from a small StatusViewModel(GamepadManager) instead of a StatusBar(gamepads) parameter — keeps XmbViewModel's tested ctor; cost: none. Hints hidden when no controller (touch mode).
- Task 5: Ruling: added UiSoundSink fun-interface + test sounds_matchActions (plan had no test for T5); XmbViewModel keeps a 1-arg secondary ctor for tests; SoundPlayer provided from app/di/AppModule — cost: none.
- Task 6: Ruling: NavViewModel(bus, manager) gives navigation/boot access to actions and gamepads; ControllerTestViewModel moved from init-collect to collectInput() and gained Back→onBack — fixes hidden-screen input; cost: none.
- Task 6: Ruling: manifest <queries> for com.miui.home + HOME intent (Android 11 package visibility) — required for ExitConsole; cost: none.

### Ajustes menores pendentes
- WaveBackground Canvas path allocates gradient/strokes per frame and has overdraw — profile on device, use drawWithCache.
- clock/color refresh uses delay (stale up to 60 s after deep sleep); clock ignores 12/24 h setting.
- "Remapear botões" with no controller does nothing but plays Confirm sound.
- BootScreen onDone can fire twice (harmless now).
- SoundPlayer never released; battery receiver stays registered while emulator runs.

## Etapa 4

### Decisões
- - Ruling: spec says Paging 3; plan loads lightweight item lists into XmbState (LazyColumn renders lazily). Thousands of items ~ few MB — cost if wrong: memory/latency with 50k+ ROMs.
- Task 2: Ruling: also hide .bin files sharing a .cue's base name in the same folder (binNextToCueHidden) and added TitleCleaner.sortKey (drops leading articles) — single-disc PS1 games would otherwise show twice; cost: a standalone .bin named like a .cue is hidden.
- Task 3: Ruling: GameEntity gains realPath (needed by RetroArch in stage 5) and Room schema exported to feature-library/schemas — cost: none.
- Task 4: Ruling: RomTree gains realPath(entry); system decided by the top-level folder under LPPS3 (so PS1/Saga/x.chd stays PS1, test subfolderInsideSystemKeepsSystem) — cost: none.
- Task 5: Ruling: RealPath also handles raw:/ ids; RomFolderStore uses the chosen folder itself when it is already named LPPS3 — cost: none.
- Task 6: Ruling: added INTERNET permission (needed for libretro covers; plan omitted it) — cost: none.
- Task 7: Ruling: XmbCatalogSource interface (LibraryCatalogSource in app, SampleCatalogSource for tests) instead of injecting LibraryRepository into the VM — keeps VM JVM-testable; cost: none.
- Task 7: Ruling: VM emits XmbRequest (Activate/PickCover/Message) and owns overlays (Options, Letters); systems drill-down handled inside VM from the last catalog input — cost: sub-list is rebuilt from the full games list, fine for thousands.
- Task 7: Ruling: library collected only while XmbScreen is visible (collectLibrary in LaunchedEffect) — Room flows re-emit on resubscribe; cost: none.
- Task 7: Ruling: opening a game shows a toast until stage 5 — cost: none.
- Task 7: Ruling: WorkManager initialized by the app with HiltWorkerFactory (default initializer removed in manifest) — required by @HiltWorker; cost: none.

### Ajustes menores pendentes
- focus kept by index, not by game id, when the library changes.
- picking a different (parent) folder re-keys all games (favorites lost); old permission not released.
- .m3u references matched across folders.
- missing covers (404) re-requested; Coil not capped to 4 parallel fetches.
- Converters uses valueOf (crash if a GameSystem is renamed).
- spec says Games grouped by system; build has flat Games + Systems drill-down.

## Etapa 5

### Decisões
- - Ruling: spec asks JSON to add new *systems* without recompiling; plan limits JSON to emulators of the 11 built-in systems (systems are a Kotlin enum used by scanner) — cost if wrong: adding a new system needs a code change; flagged to user.
- - Ruling: intent details for non-RetroArch emulators are best-known values (no docs access: context7 offline); they live in editable JSON — cost if wrong: that emulator opens without the game until JSON is fixed; user tests on device.
- Task 4: Ruling: GameLauncher lives in app (needs Coil to clear memory cache); emulators.json copied into LPPS3/ in the user's folder on first launch and re-read each launch; on parse error the bundled config is used with a warning toast — cost: none.
- Task 4: Ruling: missing emulator → toast + opens install page directly (no confirmation dialog) — cost: one extra tap to go back if unwanted.
- Task 4: Ruling: manifest <queries> lists known emulator packages plus MAIN/LAUNCHER intent so emulators added in JSON are detectable — cost: none.
- Task 5: Ruling: emulator choice reuses drill-down (Configurações → Emuladores → sistema) and a side-panel picker listing only installed emulators plus 'Padrão do sistema' — cost: uninstalled alternatives are not listed (install happens on launch).
- Final: Ruling: re-graded Minor "fallback warning over-eager" to Important — with only RetroArch installed every PS1/PSP/N64 launch would toast; fixed: warn only for explicit choices; uninstalledDefaultFallsBackSilently RED→GREEN.

### Ajustes menores pendentes
- JSON error warning only shown when launch starts.
- setDataAndType(uri, "*/*") may not match package-only VIEW filters.
- DuckStation Android discontinued; install URL may be dead.
- double press before session start shows toast twice.
- picker coroutines may open overlay after user navigated away.
- melonDS may expect action me.magnum.melonds.LAUNCH_ROM (low-medium confidence).

## Etapa 6

### Decisões
- - Ruling: only PT-BR (spec lists language setting; single language now) — cost: no language picker.
- - Ruling: fixed brightness during play excluded (launcher cannot control another app brightness) — cost: none.
- Task 1: Ruling: SettingsStore is provided from app/di/AppModule (feature-settings has no Hilt) instead of a SettingsModule — cost: none.
- Task 3: Ruling: added MiuiSteps.progress + test; GameMode stores the previous DND filter in SharedPreferences (survives process death); MIUI screen lives in app (Compose) and is controller-navigable via NavViewModel.actions — cost: none.
- Task 4: Ruling: Android Auto Backup relies on the default (allowBackup=true backs up DB, prefs and DataStore files) instead of custom rules files; backup also stores custom cover URIs (may not resolve on another device) — cost: covers might need re-picking after restore on a new phone.
- Final: Ruling: re-graded Minor 7 (restore can crash on DB/DataStore error) to Important — crash; fixed with runCatching + 10 MB cap.

### Ajustes menores pendentes
- enabling DND game mode without access gives no hint.
- restore overwrites instead of merging playtime/favorites.
- emulators.json copies created before the hash existed never auto-upgrade.
- playtime may be wrong across reboot (elapsedRealtime).
- brief boot/time-color flash on cold start before settings load.
- small commit() writes on main thread.
- export "wt" mode unsupported by some cloud providers.

## Etapa 8 (motor embutido e central)

### Decisões
- Task 5: Ruling: games reach the core via SAF file descriptors (VirtualFile), not real paths — Android 11 scoped storage blocks reading ROMs by path without all-files access; .cue/.gdi/.m3u bring sibling files by name; .zip extracted once to cache (last 3 kept); .7z unsupported with message — cost: 7z sets must be converted.
- Task 5: Ruling: pause = GLSurfaceView onPause/onResume while the menu is open; one save-state slot per game — cost: pause may not stop audio on some cores.
- Task 5: Ruling: added EngineChoice (pure, 7 tests) — embedded core preferred when installed; overrides stored as "core:<id>"; no core and no app → message pointing to the manager instead of opening Play Store.
- Task 6: Ruling: app catalog = GitHub API for Azahar/melonDS/Flycast (package names read from their official build files); RetroArch/PPSSPP/DuckStation open the official page (no API); Mupen64Plus FZ/Yaba Sanshiro 2 open Play Store — cost: those can't be downloaded inside the launcher (Android/Play rule).
- Task 6: Ruling: APK check = SHA-256 from GitHub (when published) + package name + same signing cert as installed app on update + minSdk → Incompatible; install via PackageInstaller with user confirmation; emulators.json gains N3DS (Azahar EmulationActivity, verified manifest), Dreamcast (Flycast MainActivity), Saturn/SG-1000/Game Gear/Sega CD/32X via RetroArch cores.
- Task 6: Ruling: ksp.incremental=false — KSP intermittently failed to resolve classes from a module changed in the same build.
- Task 7: Ruling: Manager opens from Configurações (first item) as its own controller-navigable screen; BIOS rows import a user-picked file into files/system (never downloaded); sizes from server HEAD; existing 'Emuladores' setting kept — cost: none.

### Ajustes menores pendentes
- signature check passes when a cert set is empty.
- redirect target host not re-checked.
- PFDs may leak if activity destroyed during prep.
- saveSram blocks main thread on GL latch (ANR risk on very long load).
- zip containing cue/bin loads the largest .bin (CD audio lost).
