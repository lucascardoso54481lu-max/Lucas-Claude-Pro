# LPPS3 — Etapas 1 e 2: Fundação e Controle — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar o projeto LPPS3 multimódulo que compila e instala, e um sistema de entrada de controle completo (detecção, leitura, zona morta, repetição, mapeamento, remapeamento), com uma tela de teste para ajustar o BSP-D3.

**Architecture:** Projeto Gradle em `lpps3/` com 6 módulos. `core-input` tem a lógica de entrada em classes Kotlin puras (testadas na JVM) e uma camada Android fina (`InputManager`, `KeyEvent`, `MotionEvent`). A `MainActivity` intercepta eventos, passa ao `InputRouter` e publica `LauncherAction`s num `InputBus`; a UI só conhece ações.

**Tech Stack:** Kotlin 2.1.20, AGP 8.9.1, Gradle 8.14.3, Compose BOM 2025.04.00, Hilt 2.56.1 (KSP 2.1.20-2.0.1), DataStore Preferences 1.1.4, kotlinx-serialization-json 1.8.1, JUnit 4.13.2, kotlinx-coroutines-test 1.10.2.

**Spec:** `docs/superpowers/specs/2026-11-30-lpps3-design.md`

## Global Constraints

- minSdk 29, targetSdk 35, compileSdk 35; JVM target 17.
- applicationId e pacote base: `com.lucas.lpps3`; módulos em `com.lucas.lpps3.<módulo>` (ex.: `com.lucas.lpps3.core.input`).
- Módulos: `app`, `core-ui`, `core-input`, `feature-library`, `feature-emulators`, `feature-settings`.
- Nome visível do app: `LPPS3`. Textos da UI em PT-BR.
- Nenhum asset, som, fonte ou logo da Sony.
- Assinatura: chave fixa `lpps3/keystore/lpps3-debug.jks` (alias `lpps3`, senhas `lpps3debug`) para debug e release.
- R8 (`isMinifyEnabled = true`, `isShrinkResources = true`) no release.
- Tela cheia imersiva; a UI só recebe `LauncherAction`, nunca `KeyEvent` cru (exceto a tela de teste e a de remapeamento).
- Teclas de volume (`KEYCODE_VOLUME_UP/DOWN/MUTE`) e `KEYCODE_POWER` nunca são consumidas pela launcher.
- Build local: `cd lpps3 && ./gradlew assembleDebug testDebugUnitTest` (SDK em `/opt/android-sdk`, `local.properties` com `sdk.dir`).

## Review Focus

1. **Controle desconecta segurando uma direção** → a repetição para na hora; nada continua rolando sozinho. (Teste na Task 5.)
2. **Mesmo aperto chega duas vezes** (D-pad como `KEYCODE_DPAD_*` e como eixo HAT) → só um movimento. (Teste na Task 3.)
3. **Controle desconhecido sem perfil** → mapeamento padrão genérico funciona, incluindo `KEYCODE_BACK` como Voltar. (Teste na Task 4.)
4. **Remapear um botão já usado por outra ação** → a ligação nova vence e a antiga some; nenhuma ação fica com dois botões por engano. (Teste na Task 4.)
5. **Teclas de volume com a launcher aberta** → continuam mudando o volume. (Teste na Task 5.)

---

### Task 1: Fundação do projeto multimódulo

**Files:**
- Delete: `launcher-game-mi9tpro/` (pasta inteira)
- Create: `lpps3/settings.gradle.kts`, `lpps3/build.gradle.kts`, `lpps3/gradle.properties`, `lpps3/gradle/libs.versions.toml`, `lpps3/.gitignore`
- Create: `lpps3/gradlew`, `lpps3/gradlew.bat`, `lpps3/gradle/wrapper/*` (copiar do esqueleto antigo antes de apagá-lo; Gradle 8.14.3)
- Create: `lpps3/keystore/lpps3-debug.jks`
- Create: `lpps3/app/build.gradle.kts`, `lpps3/app/proguard-rules.pro`, `lpps3/app/src/main/AndroidManifest.xml`
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/Lpps3App.kt`, `.../MainActivity.kt`
- Create: `lpps3/app/src/main/res/values/strings.xml`, `.../values/themes.xml`, `.../drawable/ic_launcher_foreground.xml`, `.../mipmap-anydpi/ic_launcher.xml`
- Create: `lpps3/core-ui/build.gradle.kts`, `.../src/main/java/com/lucas/lpps3/core/ui/theme/Lpps3Theme.kt`
- Create: `lpps3/<core-input|feature-library|feature-emulators|feature-settings>/build.gradle.kts` + `src/main/AndroidManifest.xml` vazio
- Modify: `.github/workflows/build-launcher-game.yml` → renomear para `.github/workflows/build-lpps3.yml`
- Modify: `README.md` (raiz)

**Interfaces:**
- Produces: `@HiltAndroidApp class Lpps3App : Application`; `@AndroidEntryPoint class MainActivity : ComponentActivity`; `@Composable fun Lpps3Theme(content: @Composable () -> Unit)` em `core-ui`; version catalog com os aliases usados pelas tasks seguintes (`libs.hilt.android`, `libs.hilt.compiler`, `libs.androidx.datastore.preferences`, `libs.kotlinx.serialization.json`, `libs.junit`, `libs.kotlinx.coroutines.test`, `libs.androidx.compose.bom`, plugins `android-application`, `android-library`, `kotlin-android`, `kotlin-compose`, `kotlin-serialization`, `ksp`, `hilt`).

- [ ] **Step 1: Criar a estrutura e os arquivos de build**

Módulos Android library com `namespace = "com.lucas.lpps3.<core.ui|core.input|feature.library|feature.emulators|feature.settings>"`. `app` depende de todos. `core-ui` e `app` com Compose ligado. Hilt + KSP em `app` e `core-input`.

- [ ] **Step 2: Gerar a chave**

Run: `keytool -genkeypair -keystore lpps3/keystore/lpps3-debug.jks -alias lpps3 -storepass lpps3debug -keypass lpps3debug -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=LPPS3"`
Expected: arquivo criado. `signingConfigs.create("lpps3")` usado em `debug` e `release`.

- [ ] **Step 3: MainActivity em tela cheia**

`MainActivity` chama `WindowCompat.setDecorFitsSystemWindows(window, false)`, esconde barras com `WindowInsetsControllerCompat` (`BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE`), `layoutInDisplayCutoutMode = SHORT_EDGES`, e mostra `Lpps3Theme { Text("LPPS3") }` centralizado em fundo `#05070D`. Manifesto: `MAIN/LAUNCHER` e `MAIN/HOME/DEFAULT`, `launchMode="singleTask"`, `screenOrientation="sensorLandscape"`, `android:allowBackup="true"`.

- [ ] **Step 4: Compilar**

Run: `cd lpps3 && ./gradlew assembleDebug assembleRelease`
Expected: `BUILD SUCCESSFUL`; existem `app/build/outputs/apk/debug/app-debug.apk` e `app/build/outputs/apk/release/app-release.apk`.

- [ ] **Step 5: Atualizar CI**

`build-lpps3.yml`: dispara em push/PR com `paths: lpps3/**` e no próprio workflow; JDK 17; roda `./gradlew assembleDebug testDebugUnitTest` em `lpps3/`; publica artefato `LPPS3-debug` com `lpps3/app/build/outputs/apk/debug/*.apk`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "LPPS3: fundação multimódulo, tema, tela cheia, chave e CI"
```

---

### Task 2: Família do controle e modelo de domínio

**Files:**
- Create: `lpps3/core-input/src/main/java/com/lucas/lpps3/core/input/model/LauncherAction.kt`
- Create: `.../model/GamepadFamily.kt`, `.../model/GamepadInfo.kt`, `.../model/Direction.kt`
- Create: `.../FamilyDetector.kt`
- Test: `lpps3/core-input/src/test/java/com/lucas/lpps3/core/input/FamilyDetectorTest.kt`

**Interfaces:**
- Produces:
  - `enum class LauncherAction { Up, Down, Left, Right, Confirm, Back, Options, Search, PrevCategory, NextCategory }`
  - `enum class Direction { Up, Down, Left, Right }` e `fun Direction.toAction(): LauncherAction`
  - `enum class GamepadFamily { Xbox, PlayStation, Nintendo, Generic }`
  - `data class GamepadInfo(val deviceId: Int, val descriptor: String, val name: String, val vendorId: Int, val productId: Int, val family: GamepadFamily)`
  - `object FamilyDetector { fun detect(vendorId: Int, productId: Int, name: String): GamepadFamily }`

- [ ] **Step 1: Escrever os testes**

```kotlin
@Test fun sonyVendor_isPlayStation() = assertEquals(GamepadFamily.PlayStation, FamilyDetector.detect(0x054C, 0x09CC, "Sony Interactive Entertainment Wireless Controller"))
@Test fun bspD3Name_isPlayStation() = assertEquals(GamepadFamily.PlayStation, FamilyDetector.detect(0x0000, 0x0000, "Wireless Controller"))
@Test fun microsoftVendor_isXbox() = assertEquals(GamepadFamily.Xbox, FamilyDetector.detect(0x045E, 0x0B13, "Xbox Wireless Controller"))
@Test fun xboxName_isXbox() = assertEquals(GamepadFamily.Xbox, FamilyDetector.detect(0x1234, 0x0001, "Generic X-Box pad"))
@Test fun nintendoVendor_isNintendo() = assertEquals(GamepadFamily.Nintendo, FamilyDetector.detect(0x057E, 0x2009, "Pro Controller"))
@Test fun unknown_isGeneric() = assertEquals(GamepadFamily.Generic, FamilyDetector.detect(0x1234, 0x5678, "USB Gamepad"))
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: FAIL (não compila: `FamilyDetector` não existe).

- [ ] **Step 3: Implementar**

Regras, nesta ordem: vendor `0x054C` ou nome contém "wireless controller"/"dualshock"/"dualsense" (sem diferenciar maiúsculas) → PlayStation; vendor `0x045E` ou nome contém "xbox"/"x-box" → Xbox; vendor `0x057E` ou nome contém "pro controller" → Nintendo; senão Generic. Atenção: "Xbox Wireless Controller" deve dar Xbox, então testar Xbox (vendor e nome "xbox") **antes** de "wireless controller".

- [ ] **Step 4: Rodar e ver passar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: PASS, 6 testes.

- [ ] **Step 5: Commit**

```bash
git add lpps3/core-input
git commit -m "core-input: modelo de ações e detecção da família do controle"
```

---

### Task 3: Analógico, HAT, zona morta, repetição e deduplicação

**Files:**
- Create: `lpps3/core-input/src/main/java/com/lucas/lpps3/core/input/AxisSnapshot.kt`
- Create: `.../StickProcessor.kt`, `.../RepeatController.kt`, `.../DirectionDeduper.kt`
- Test: `.../src/test/.../StickProcessorTest.kt`, `RepeatControllerTest.kt`, `DirectionDeduperTest.kt`

**Interfaces:**
- Consumes: `Direction` (Task 2)
- Produces:
  - `data class AxisSnapshot(val x: Float, val y: Float, val hatX: Float, val hatY: Float, val leftTrigger: Float, val rightTrigger: Float)`
  - `class StickProcessor(var deadzone: Float = 0.25f) { fun direction(snapshot: AxisSnapshot): Direction? }`
  - `class RepeatController(val initialDelayMs: Long = 400, val intervalMs: Long = 120) { fun update(direction: Direction?, nowMs: Long): Direction?; fun reset() }`
  - `class DirectionDeduper(val windowMs: Long = 30) { fun accept(deviceId: Int, direction: Direction, nowMs: Long): Boolean }`

- [ ] **Step 1: Escrever os testes**

```kotlin
// StickProcessorTest
@Test fun insideDeadzone_null() = assertNull(StickProcessor(0.25f).direction(AxisSnapshot(0.2f, 0.1f, 0f, 0f, 0f, 0f)))
@Test fun rightStick_right() = assertEquals(Direction.Right, StickProcessor(0.25f).direction(AxisSnapshot(0.8f, 0.1f, 0f, 0f, 0f, 0f)))
@Test fun dominantAxisWins() = assertEquals(Direction.Down, StickProcessor(0.25f).direction(AxisSnapshot(0.4f, 0.9f, 0f, 0f, 0f, 0f)))
@Test fun hatBeatsStick() = assertEquals(Direction.Up, StickProcessor(0.25f).direction(AxisSnapshot(0.9f, 0f, 0f, -1f, 0f, 0f)))
@Test fun radialDeadzone() = assertNull(StickProcessor(0.25f).direction(AxisSnapshot(0.17f, 0.17f, 0f, 0f, 0f, 0f))) // magnitude ~0.24

// RepeatControllerTest
@Test fun firstPress_emitsImmediately() { val r = RepeatController(400, 120); assertEquals(Direction.Down, r.update(Direction.Down, 0)) }
@Test fun holding_waitsInitialDelay() { val r = RepeatController(400, 120); r.update(Direction.Down, 0); assertNull(r.update(Direction.Down, 399)); assertEquals(Direction.Down, r.update(Direction.Down, 400)) }
@Test fun holding_thenInterval() { val r = RepeatController(400, 120); r.update(Direction.Down, 0); r.update(Direction.Down, 400); assertNull(r.update(Direction.Down, 519)); assertEquals(Direction.Down, r.update(Direction.Down, 520)) }
@Test fun release_stops() { val r = RepeatController(400, 120); r.update(Direction.Down, 0); assertNull(r.update(null, 100)); assertNull(r.update(null, 1000)) }
@Test fun changeDirection_emitsImmediately() { val r = RepeatController(400, 120); r.update(Direction.Down, 0); assertEquals(Direction.Left, r.update(Direction.Left, 50)) }

// DirectionDeduperTest  (Review Focus 2)
@Test fun sameDirectionSameDeviceWithinWindow_rejected() { val d = DirectionDeduper(30); assertTrue(d.accept(5, Direction.Up, 1000)); assertFalse(d.accept(5, Direction.Up, 1020)) }
@Test fun afterWindow_accepted() { val d = DirectionDeduper(30); d.accept(5, Direction.Up, 1000); assertTrue(d.accept(5, Direction.Up, 1031)) }
@Test fun otherDevice_accepted() { val d = DirectionDeduper(30); d.accept(5, Direction.Up, 1000); assertTrue(d.accept(6, Direction.Up, 1010)) }
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: FAIL (classes não existem).

- [ ] **Step 3: Implementar as três classes**

`StickProcessor`: HAT (`|hat| >= 0.5`) tem prioridade; senão zona morta radial `sqrt(x²+y²) < deadzone` → null; senão eixo dominante (y positivo = Down). `RepeatController` guarda direção atual e próximo instante de emissão. `DirectionDeduper` guarda (deviceId → última direção e instante).

- [ ] **Step 4: Rodar e ver passar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lpps3/core-input
git commit -m "core-input: analógico com zona morta, repetição e deduplicação"
```

---

### Task 4: Perfis de botões e armazenamento

**Files:**
- Create: `lpps3/core-input/src/main/java/com/lucas/lpps3/core/input/ButtonProfile.kt`, `.../DefaultProfiles.kt`
- Create: `.../ProfileStore.kt` (interface), `.../DataStoreProfileStore.kt`, `.../InputSettings.kt`
- Test: `.../src/test/.../ButtonProfileTest.kt`, `DefaultProfilesTest.kt`

**Interfaces:**
- Consumes: `LauncherAction`, `GamepadFamily` (Task 2)
- Produces:
  - `@Serializable data class ButtonProfile(val bindings: Map<Int, LauncherAction>) { fun actionFor(keyCode: Int): LauncherAction?; fun rebind(keyCode: Int, action: LauncherAction): ButtonProfile }`
  - `object DefaultProfiles { fun forFamily(family: GamepadFamily): ButtonProfile }`
  - `interface ProfileStore { fun profile(descriptor: String): Flow<ButtonProfile?>; suspend fun save(descriptor: String, profile: ButtonProfile); suspend fun clear(descriptor: String) }`
  - `interface InputSettingsStore { val deadzone: Flow<Float>; suspend fun setDeadzone(value: Float) }` (padrão 0.25, limites 0.05–0.6)
  - Hilt module `InputModule` liga `ProfileStore` → `DataStoreProfileStore` e `InputSettingsStore` → implementação DataStore (arquivo `input_prefs`).

- [ ] **Step 1: Escrever os testes**

```kotlin
// DefaultProfilesTest  (Review Focus 3)
@Test fun generic_basics() { val p = DefaultProfiles.forFamily(GamepadFamily.Generic)
  assertEquals(LauncherAction.Confirm, p.actionFor(KeyEvent.KEYCODE_BUTTON_A))
  assertEquals(LauncherAction.Back, p.actionFor(KeyEvent.KEYCODE_BUTTON_B))
  assertEquals(LauncherAction.Back, p.actionFor(KeyEvent.KEYCODE_BACK))
  assertEquals(LauncherAction.Confirm, p.actionFor(KeyEvent.KEYCODE_DPAD_CENTER))
  assertEquals(LauncherAction.Options, p.actionFor(KeyEvent.KEYCODE_BUTTON_START))
  assertEquals(LauncherAction.Search, p.actionFor(KeyEvent.KEYCODE_BUTTON_SELECT))
  assertEquals(LauncherAction.PrevCategory, p.actionFor(KeyEvent.KEYCODE_BUTTON_L1))
  assertEquals(LauncherAction.NextCategory, p.actionFor(KeyEvent.KEYCODE_BUTTON_R1))
  assertEquals(LauncherAction.Up, p.actionFor(KeyEvent.KEYCODE_DPAD_UP)) }
@Test fun nintendo_swapsConfirmBack() { val p = DefaultProfiles.forFamily(GamepadFamily.Nintendo)
  assertEquals(LauncherAction.Confirm, p.actionFor(KeyEvent.KEYCODE_BUTTON_B))
  assertEquals(LauncherAction.Back, p.actionFor(KeyEvent.KEYCODE_BUTTON_A)) }
@Test fun volumeNeverBound() { GamepadFamily.values().forEach { f ->
  assertNull(DefaultProfiles.forFamily(f).actionFor(KeyEvent.KEYCODE_VOLUME_UP)) } }

// ButtonProfileTest  (Review Focus 4)
@Test fun rebind_removesOldKeyForSameAction() { val p = ButtonProfile(mapOf(KeyEvent.KEYCODE_BUTTON_A to LauncherAction.Confirm))
  val q = p.rebind(KeyEvent.KEYCODE_BUTTON_X, LauncherAction.Confirm)
  assertNull(q.actionFor(KeyEvent.KEYCODE_BUTTON_A)); assertEquals(LauncherAction.Confirm, q.actionFor(KeyEvent.KEYCODE_BUTTON_X)) }
@Test fun rebind_overwritesKeyUsedByOtherAction() { val p = ButtonProfile(mapOf(KeyEvent.KEYCODE_BUTTON_A to LauncherAction.Confirm))
  val q = p.rebind(KeyEvent.KEYCODE_BUTTON_A, LauncherAction.Back)
  assertEquals(LauncherAction.Back, q.actionFor(KeyEvent.KEYCODE_BUTTON_A)); assertFalse(q.bindings.containsValue(LauncherAction.Confirm)) }
@Test fun json_roundTrip() { val p = DefaultProfiles.forFamily(GamepadFamily.PlayStation)
  assertEquals(p, Json.decodeFromString<ButtonProfile>(Json.encodeToString(p))) }
```

Constantes `KeyEvent.KEYCODE_*` são `static final int` e funcionam em teste JVM (inlining); se o build reclamar, ligar `unitTests.isReturnDefaultValues = true`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`rebind` remove qualquer chave que já aponte para `action` e grava `keyCode → action`. Padrão (Xbox/PlayStation/Generic): `BUTTON_A`→Confirm, `BUTTON_B`→Back, `BACK`→Back, `BUTTON_SELECT`→Search, `BUTTON_START`→Options, `BUTTON_L1`→PrevCategory, `BUTTON_R1`→NextCategory, `DPAD_UP/DOWN/LEFT/RIGHT`→Up/Down/Left/Right, `DPAD_CENTER` e `ENTER`→Confirm. Nintendo: mesmo, com A e B trocados. `DataStoreProfileStore` guarda cada perfil como string JSON na chave `profile_<descriptor>`.

- [ ] **Step 4: Rodar e ver passar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lpps3/core-input
git commit -m "core-input: perfis de botões, padrões por família e armazenamento"
```

---

### Task 5: GamepadManager e InputRouter

**Files:**
- Create: `lpps3/core-input/src/main/java/com/lucas/lpps3/core/input/GamepadSource.kt` (interface + `AndroidGamepadSource`)
- Create: `.../GamepadManager.kt`, `.../InputRouter.kt`, `.../InputBus.kt`
- Test: `.../src/test/.../GamepadManagerTest.kt`, `InputRouterTest.kt`

**Interfaces:**
- Consumes: Tasks 2–4.
- Produces:
  - `interface GamepadSource { fun current(): List<GamepadInfo>; fun listen(onAdded: (GamepadInfo) -> Unit, onRemoved: (deviceId: Int) -> Unit): AutoCloseable }` — `AndroidGamepadSource` usa `InputManager.registerInputDeviceListener` e filtra fontes `SOURCE_GAMEPAD` ou `SOURCE_JOYSTICK`, ignorando dispositivos virtuais (`isVirtual`) e o teclado do celular.
  - `sealed interface GamepadEvent { data class Connected(val info: GamepadInfo) : GamepadEvent; data class Disconnected(val info: GamepadInfo) : GamepadEvent }`
  - `@Singleton class GamepadManager(source: GamepadSource) { val gamepads: StateFlow<List<GamepadInfo>>; val events: SharedFlow<GamepadEvent>; fun start(); fun stop(); fun byDeviceId(id: Int): GamepadInfo? }`
  - `@Singleton class InputRouter(manager: GamepadManager, profiles: ProfileStore, settings: InputSettingsStore, clock: () -> Long) {`
    `fun onKey(deviceId: Int, keyCode: Int, isDown: Boolean, repeatCount: Int): RouteResult;`
    `fun onMotion(deviceId: Int, snapshot: AxisSnapshot): RouteResult;`
    `fun onTick(): LauncherAction?` (chamado a cada frame para repetição) `;`
    `fun onDeviceRemoved(deviceId: Int) }`
  - `data class RouteResult(val action: LauncherAction?, val consumed: Boolean)`
  - `@Singleton class InputBus { val actions: SharedFlow<LauncherAction>; fun emit(action: LauncherAction) }` (buffer 16, `DROP_OLDEST`)

- [ ] **Step 1: Escrever os testes** (com `FakeGamepadSource` e `FakeProfileStore` em memória, `clock` controlado)

```kotlin
// GamepadManagerTest
@Test fun connect_updatesListAndEmitsEvent() = runTest { /* fake adiciona "Wireless Controller" → gamepads tem 1, events emite Connected com family PlayStation */ }
@Test fun disconnect_removesAndEmitsEvent() = runTest { /* remove → lista vazia, Disconnected */ }

// InputRouterTest
@Test fun buttonA_confirm_consumed() { assertEquals(RouteResult(LauncherAction.Confirm, true), router.onKey(1, KEYCODE_BUTTON_A, isDown = true, repeatCount = 0)) }
@Test fun keyUp_consumedNoAction() { assertEquals(RouteResult(null, true), router.onKey(1, KEYCODE_BUTTON_A, isDown = false, repeatCount = 0)) }
@Test fun volume_notConsumed() { assertEquals(RouteResult(null, false), router.onKey(1, KEYCODE_VOLUME_UP, true, 0)) }   // Review Focus 5
@Test fun savedProfileOverridesDefault() { /* store tem perfil com BUTTON_X→Confirm para o descriptor → onKey(BUTTON_X) = Confirm */ }
@Test fun stickHeld_repeatsOnTick() { /* onMotion(y=1) em t=0 → Down; onTick em t=400 → Down; t=520 → Down */ }
@Test fun disconnectWhileHolding_stopsRepeat() { /* onMotion(y=1) t=0; onDeviceRemoved(1); onTick t=400 → null; t=2000 → null */ }  // Review Focus 1
@Test fun hatThenDpadKey_singleMove() { /* onMotion(hatY=-1) t=0 → Up; onKey(DPAD_UP) t=10 → RouteResult(null, true) */ }  // Review Focus 2
@Test fun unknownDevice_usesGeneric() { /* deviceId sem GamepadInfo → BACK = Back */ }  // Review Focus 3
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`InputRouter` mantém um `RepeatController` e o último `Direction` por `deviceId`; perfis carregados num cache (`MutableMap<String, ButtonProfile>`) atualizado por coleta do `ProfileStore` no escopo do singleton; sem perfil salvo → `DefaultProfiles.forFamily(info.family)` (ou Generic se o device não estiver no manager). Teclas de direção também passam pelo `DirectionDeduper`. Teclas não mapeadas vindas de gamepad são consumidas sem ação, exceto volume/power, que retornam `consumed = false`.

- [ ] **Step 4: Rodar e ver passar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lpps3/core-input
git commit -m "core-input: GamepadManager, InputRouter e InputBus"
```

---

### Task 6: Ligação na Activity, aviso de conexão e tela de teste do controle

**Files:**
- Modify: `lpps3/app/src/main/java/com/lucas/lpps3/MainActivity.kt`
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/ControllerToast.kt`
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/controllertest/ControllerTestScreen.kt`, `ControllerTestViewModel.kt`
- Create: `lpps3/core-input/src/main/java/com/lucas/lpps3/core/input/RawInputLog.kt`
- Modify: `lpps3/app/src/main/res/values/strings.xml`

**Interfaces:**
- Consumes: `InputRouter`, `InputBus`, `GamepadManager` (Task 5).
- Produces:
  - `@Singleton class RawInputLog { val lastKey: StateFlow<RawKey?>; val axes: StateFlow<AxisSnapshot?>; fun record(...) }` com `data class RawKey(val deviceName: String, val keyCode: Int, val keyName: String, val isDown: Boolean, val mapped: LauncherAction?)`
  - Rota de navegação provisória: a tela inicial (até a etapa 3) é a `ControllerTestScreen`.

- [ ] **Step 1: Ligar os eventos**

`MainActivity.dispatchKeyEvent`: se o evento vem de fonte gamepad/joystick/dpad, chama `router.onKey`, grava no `RawInputLog`, emite ação no `InputBus`; retorna `true` só se `consumed`. `dispatchGenericMotionEvent`: para `SOURCE_JOYSTICK` com `ACTION_MOVE`, monta `AxisSnapshot` (`AXIS_X`, `AXIS_Y`, `AXIS_HAT_X`, `AXIS_HAT_Y`, `AXIS_LTRIGGER` ou `AXIS_BRAKE`, `AXIS_RTRIGGER` ou `AXIS_GAS`), chama `router.onMotion`, retorna `true`. Um `LaunchedEffect` com `withFrameMillis` chama `router.onTick()` e emite o resultado. `onStart`/`onStop` chamam `GamepadManager.start/stop`.

- [ ] **Step 2: Aviso de conexão**

`ControllerToast` coleta `GamepadManager.events` e mostra no topo por 2,5 s: "Controle conectado: <nome>" / "Controle desconectado: <nome>", com animação de entrada/saída por `graphicsLayer` (alpha e translationY).

- [ ] **Step 3: Tela de teste**

Mostra: lista de controles conectados (nome, família, vendor/product em hexa, descriptor curto); último botão (código, `KeyEvent.keyCodeToString`, ação mapeada); barras dos eixos X, Y, HAT X/Y, gatilhos; contador de ações recebidas do `InputBus`. Texto de ajuda: "Aperte cada botão do controle". Sem controle: "Nenhum controle conectado. Conecte por Bluetooth ou USB."

- [ ] **Step 4: Compilar e rodar testes**

Run: `cd lpps3 && ./gradlew assembleDebug testDebugUnitTest`
Expected: `BUILD SUCCESSFUL`.

- [ ] **Step 5: Verificação manual (usuário, no Mi 9T Pro, com o BSP-D3)**

Instalar o APK; conectar o BSP-D3 → aparece o aviso; apertar todos os botões e mexer analógicos/gatilhos → anotar o código de cada um (o usuário manda prints ou a lista). Desconectar → aviso. Volume do celular continua funcionando.

- [ ] **Step 6: Commit**

```bash
git add lpps3
git commit -m "app: entrada ligada na Activity, aviso de conexão e tela de teste do controle"
```

---

### Task 7: Tela de remapeamento

**Files:**
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/remap/RemapScreen.kt`, `RemapViewModel.kt`
- Test: `lpps3/app/src/test/java/com/lucas/lpps3/ui/remap/RemapViewModelTest.kt`

**Interfaces:**
- Consumes: `ProfileStore`, `DefaultProfiles`, `GamepadManager`, `RawInputLog` (Tasks 4–6).
- Produces: `class RemapViewModel(profiles: ProfileStore, manager: GamepadManager) { val state: StateFlow<RemapState>; fun start(descriptor: String); fun onRawKey(keyCode: Int); fun skip(); fun resetToDefault() }` com `data class RemapState(val step: LauncherAction?, val profile: ButtonProfile, val done: Boolean)`. Ordem dos passos: Confirm, Back, Options, Search, PrevCategory, NextCategory, Up, Down, Left, Right.
- Enquanto a remapeação está ativa, `InputRouter` fica em modo "captura" (`fun setCapture(listener: ((deviceId: Int, keyCode: Int) -> Unit)?)`): teclas de gamepad vão para o listener e não viram ações. Volume continua passando.

- [ ] **Step 1: Escrever os testes**

```kotlin
@Test fun walksAllSteps_andSaves() = runTest { /* start; onRawKey 10 vezes com códigos distintos → done = true; store.save chamado com 10 ligações na ordem */ }
@Test fun sameKeyTwice_lastWins() = runTest { /* BUTTON_X para Confirm, depois BUTTON_X para Back → perfil final: BUTTON_X→Back, Confirm sem botão */ }
@Test fun resetToDefault_clearsStore() = runTest { /* resetToDefault → store.clear(descriptor) chamado; profile = DefaultProfiles.forFamily(family) */ }
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `cd lpps3 && ./gradlew :app:testDebugUnitTest`
Expected: FAIL.

- [ ] **Step 3: Implementar ViewModel e tela**

Tela: "Aperte o botão para: Confirmar" (nomes em PT-BR: Confirmar, Voltar, Opções, Buscar, Categoria anterior, Próxima categoria, Cima, Baixo, Esquerda, Direita), progresso "3 de 10", toque em "Pular" e "Restaurar padrão". Acesso provisório: botão Start na tela de teste abre o remapeamento do controle atual.

- [ ] **Step 4: Rodar e ver passar**

Run: `cd lpps3 && ./gradlew :app:testDebugUnitTest assembleDebug`
Expected: PASS e `BUILD SUCCESSFUL`.

- [ ] **Step 5: Commit**

```bash
git add lpps3
git commit -m "app: tela de remapeamento com perfil salvo por controle"
```

---

### Task 8: Ajuste do BSP-D3 e entrega da etapa

**Files:**
- Modify: `lpps3/core-input/src/main/java/com/lucas/lpps3/core/input/DefaultProfiles.kt`
- Modify: `lpps3/core-input/src/test/.../DefaultProfilesTest.kt`
- Create: `lpps3/README.md`

**Interfaces:**
- Consumes: códigos reais do BSP-D3 anotados pelo usuário na Task 6, Step 5.
- Produces: `DefaultProfiles.forDevice(info: GamepadInfo): ButtonProfile` — perfil próprio quando o nome for exatamente "Wireless Controller" e os códigos diferirem do padrão; senão `forFamily(info.family)`. `InputRouter` passa a usar `forDevice`.

- [ ] **Step 1: Teste com os códigos reais**

Um teste por botão do BSP-D3 cujo código difere do padrão (ex.: se o X do controle chegar como `KEYCODE_BUTTON_B`, então `forDevice(bspD3).actionFor(KEYCODE_BUTTON_B) == Confirm`). Se todos os códigos baterem com o padrão PlayStation, este step vira só um teste que confirma isso e `forDevice` retorna `forFamily`.

- [ ] **Step 2: Rodar, implementar, rodar**

Run: `cd lpps3 && ./gradlew :core-input:testDebugUnitTest`
Expected: FAIL antes, PASS depois.

- [ ] **Step 3: README da etapa**

`lpps3/README.md`: o que já funciona, como baixar o APK (aba Actions → `LPPS3-debug`), como instalar no Mi 9T Pro, como usar a tela de teste e o remapeamento.

- [ ] **Step 4: Build final e CI**

Run: `cd lpps3 && ./gradlew assembleDebug assembleRelease testDebugUnitTest`
Expected: `BUILD SUCCESSFUL`. Push para `lpps3`; o workflow `build-lpps3.yml` termina com sucesso (`gh run list -R lucascardoso54481lu-max/Lucas-Claude-Pro --branch lpps3 --limit 1` mostra `success`).

- [ ] **Step 5: Commit**

```bash
git add lpps3
git commit -m "core-input: perfil padrão do BSP-D3 e README da etapa"
```
