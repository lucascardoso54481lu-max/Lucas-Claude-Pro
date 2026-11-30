# LPPS3 — Etapa 5: Emuladores — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Abrir cada jogo no emulador certo (RetroArch, PPSSPP, DuckStation, melonDS, Mupen64Plus FZ e alternativas), com configuração em JSON editável, escolha por sistema e por jogo, detecção de instalados, permissão de leitura para o emulador, volta ao mesmo jogo e registro de tempo jogado e recentes.

**Architecture:** `feature-emulators` tem o modelo do JSON, um resolvedor puro (qual emulador usar) e um planejador puro (`LaunchSpec`: componente, ação, dados, extras, uris a liberar), testados na JVM. Uma camada Android fina monta o `Intent`, dá a permissão e mede o tempo jogado. O `emulators.json` padrão vem nos assets e é copiado para `LPPS3/emulators.json` na pasta do usuário, onde pode ser editado.

**Tech Stack:** etapas anteriores + kotlinx.serialization no `feature-emulators`.

**Spec:** `docs/superpowers/specs/2026-11-30-lpps3-design.md` (8.4, decisões em 7)

## Global Constraints

- Padrões para Snapdragon 855 / 6 GB: PS1 → DuckStation; PSP → PPSSPP; NDS → melonDS; N64 → Mupen64Plus FZ; NES, SNES, GB, GBC, GBA, Mega Drive, Master System → RetroArch (`com.retroarch.aarch64`, versão do site).
- RetroArch recebe caminho real (`ROM`), `LIBRETRO` = `/data/data/<pacote>/cores/<core>_libretro_android.so`, `CONFIGFILE` = `/storage/emulated/0/Android/data/<pacote>/files/retroarch.cfg`. Cores: NES `fceumm`, SNES `snes9x`, GB/GBC/GBA `mgba`, Mega Drive/Master System `genesis_plus_gx`, N64 `mupen64plus_next_gles3`, PS1 `swanstation`, PSP `ppsspp`.
- Os outros recebem o uri do SAF com `FLAG_GRANT_READ_URI_PERMISSION` (e `grantUriPermission` quando o uri vai num extra).
- Sem caminho real disponível para o RetroArch → mensagem clara ("o RetroArch precisa que a pasta esteja na memória interna"), nunca abrir o emulador sem o jogo.
- Emulador não instalado → mensagem e opção de instalar (Play Store ou página do emulador).
- O JSON só adiciona/edita **emuladores** dos 11 sistemas existentes (sistemas novos precisam de código) — decisão registrada.

## Review Focus

1. **JSON editado com erro** pelo usuário → a launcher continua funcionando com o padrão e avisa. (Task 1.)
2. **Emulador escolhido foi desinstalado** → usa o próximo instalado do sistema e avisa; nunca trava. (Task 3.)
3. **Nome de ROM com espaço, acento ou `&`** → caminho/uri chegam intactos ao emulador. (Task 2.)
4. **Voltar do emulador** → a launcher reaparece no mesmo jogo focado; tempo jogado e Recentes atualizados; sessões de menos de 5 s não contam como jogadas. (Task 4.)
5. **Apertar Confirmar duas vezes rápido** → abre o emulador uma vez só. (Task 4.)

---

### Task 1: Modelo e leitura do `emulators.json`

**Files:** Create `lpps3/feature-emulators/src/main/assets/emulators.json`, `.../feature/emulators/config/EmulatorConfig.kt`, `ConfigParser.kt`; Test `ConfigParserTest.kt` (lê o asset real por caminho do arquivo). Modify `feature-emulators/build.gradle.kts` (serialization, junit, coroutines).

**Interfaces — Produces:**
- `@Serializable data class EmulatorDef(val id: String, val name: String, val packageName: String, val activity: String? = null, val action: String = "android.intent.action.VIEW", val rom: RomArg, val extras: Map<String, String> = emptyMap(), val core: String? = null, val installUrl: String? = null)`
- `@Serializable data class RomArg(val mode: RomMode, val extra: String? = null)`; `enum class RomMode { DataUri, ExtraUri, ExtraPath }` (`DataUri` = no `data` do Intent; `ExtraUri`/`ExtraPath` = no extra `extra`).
- `@Serializable data class SystemEmulators(val system: String, val emulators: List<EmulatorDef>)` (ordem = prioridade); `@Serializable data class EmulatorConfig(val version: Int = 1, val systems: List<SystemEmulators>)` com `fun forSystem(system: String): List<EmulatorDef>`.
- `object ConfigParser { fun parse(json: String): Result<EmulatorConfig> }` (`ignoreUnknownKeys`, `isLenient`).
- Placeholders aceitos em `extras`: `{rom.path}`, `{rom.uri}`, `{core.path}`, `{package}`.
- [ ] Testes: `bundledConfigParses`, `everySystemHasDefault` (os 11), `defaultsMatchConstraints` (PS1 primeiro = DuckStation etc.), `invalidJson_isFailure` (Review Focus 1), `unknownKeysIgnored`.
- [ ] Falhar → implementar → passar (`./gradlew :feature-emulators:testDebugUnitTest`) → commit `emulators: configuração em JSON`.

### Task 2: Planejador do lançamento

**Files:** Create `.../launch/LaunchPlanner.kt`; Test `LaunchPlannerTest.kt`.

**Interfaces — Produces:**
- `data class GameRef(val uri: String, val realPath: String?, val system: String, val fileName: String)`
- `data class LaunchSpec(val packageName: String, val activity: String?, val action: String, val dataUri: String?, val extras: Map<String, String>, val grantUris: List<String>)`
- `sealed interface LaunchPlan { data class Ready(val spec: LaunchSpec) : LaunchPlan; data class NeedsRealPath(val emulator: EmulatorDef) : LaunchPlan }`
- `object LaunchPlanner { fun plan(game: GameRef, emulator: EmulatorDef): LaunchPlan }` — `{core.path}` = `/data/data/<pacote>/cores/<core>_libretro_android.so`.
- [ ] Testes: `retroarchUsesRealPathAndCore`, `retroarchWithoutPath_needsRealPath`, `ppssppUsesDataUri_grantsRead`, `duckstationExtraUri_grantsRead`, `specialCharsUntouched` (Review Focus 3), `placeholdersReplacedInExtras`.
- [ ] Falhar → implementar → passar → commit `emulators: planejador de lançamento`.

### Task 3: Escolha do emulador

**Files:** Create `.../select/EmulatorResolver.kt`; Test `EmulatorResolverTest.kt`.

**Interfaces — Produces:**
- `sealed interface Resolution { data class Use(val emulator: EmulatorDef, val fallbackFrom: EmulatorDef? = null) : Resolution; data class NoneInstalled(val suggested: EmulatorDef) : Resolution; data object Unknown : Resolution }`
- `object EmulatorResolver { fun resolve(candidates: List<EmulatorDef>, gameOverride: String?, systemOverride: String?, installed: Set<String>): Resolution }` — ordem: jogo → sistema → padrão do JSON; se o escolhido não estiver instalado, o primeiro instalado da lista com `fallbackFrom` (Review Focus 2); nenhum instalado → `NoneInstalled(primeiro)`.
- [ ] Testes: `gameOverrideWins`, `systemOverrideBeatsDefault`, `uninstalledFallsBack`, `noneInstalled_suggestsFirst`, `emptyCandidates_unknown`.
- [ ] Falhar → implementar → passar → commit `emulators: escolha por jogo e por sistema`.

### Task 4: Lançamento no Android, tempo jogado e volta

**Files:** Create `.../android/EmulatorRepository.kt` (carrega o JSON de `LPPS3/emulators.json` via SAF, copia o padrão se faltar, cacheia; `installedPackages()` por `PackageManager`; overrides por sistema no DataStore `emulator_prefs`), `.../android/IntentFactory.kt`, `.../android/GameLauncher.kt`, `.../launch/PlaySession.kt`; Test `PlaySessionTest.kt`. Modify `AndroidManifest.xml` (`<queries>` MAIN/LAUNCHER + pacotes conhecidos), `MainActivity.kt` (lança e mede no `onResume`).

**Interfaces — Produces:**
- `class PlaySession(clock: () -> Long) { fun start(gameUri: String): Boolean; fun finish(): Pair<String, Long>? }` — `start` recusa se já há sessão iniciada há menos de 2 s (Review Focus 5); `finish` devolve (uri, ms) ou null se < 5 s (Review Focus 4).
- `class GameLauncher(context, emulators: EmulatorRepository, library: LibraryRepository, session: PlaySession)`: `suspend fun launch(activity: Activity, gameUri: String): LaunchOutcome` (`Started`, `Message(text)`, `OfferInstall(emulator)`); antes de abrir limpa o cache de memória do Coil e chama `onTrimMemory`; `suspend fun onReturned()` grava tempo e Recentes.
- `IntentFactory.build(spec: LaunchSpec): Intent` — componente quando há `activity`, `FLAG_ACTIVITY_NEW_TASK | CLEAR_TOP`, `FLAG_GRANT_READ_URI_PERMISSION` com `data`; para extras com uri, `grantUriPermission(pkg, uri, READ)`.
- [ ] Testes `PlaySessionTest`: `shortSessionNotCounted`, `normalSessionCounted`, `doubleStartRejected`, `finishWithoutStart_null`.
- [ ] Falhar → implementar → passar + `assembleDebug` → commit `emulators: abrir jogos, tempo jogado e volta à launcher`.

### Task 5: Escolha na interface e instalação

**Files:** Modify `Overlay.kt` (opção "Emulador deste jogo" → lista de instalados + "Padrão do sistema"), `XmbCatalog.kt` (Configurações → "Emuladores": um item por sistema com o emulador atual; Confirmar abre a lista para escolher o padrão), `XmbViewModel.kt`, `Lpps3Navigation.kt` (OfferInstall abre Play Store `market://details?id=` ou `installUrl`); Test `OverlayTest`/`XmbCatalogTest` novos casos.

- [ ] Testes: `gameOptionsIncludeEmulator`, `emulatorPickerListsInstalledPlusDefault`, `settingsListsEmulatorsPerSystem`.
- [ ] Falhar → implementar → passar → `./gradlew testDebugUnitTest assembleDebug assembleRelease` → commit `app: escolher emulador por jogo e por sistema`.
