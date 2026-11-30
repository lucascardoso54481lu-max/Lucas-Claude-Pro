# LPPS3 — Etapa 3: Interface em cruz — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a tela de teste por uma interface em cruz própria (categorias na horizontal, itens na vertical), com fundo em ondas, barra de status, sons, boot e navegação 100% por controle (e toque como reserva), usando dados de exemplo.

**Architecture:** O estado de navegação é um modelo Kotlin puro (`XmbState` + `reduce`) testado na JVM. A UI Compose só desenha o estado e envia `LauncherAction`s; animações por `graphicsLayer` e leituras de estado na fase de desenho para não recompor a cada frame. Fundo em Canvas (Android 10–12) ou AGSL (13+).

**Tech Stack:** o da etapa 1–2, mais Coil 2.7.0 (`io.coil-kt:coil-compose`).

**Spec:** `docs/superpowers/specs/2026-11-30-lpps3-design.md` (seção 8.3)

## Global Constraints

- Todas as constraints do plano das etapas 1–2 continuam valendo.
- Visual próprio: nenhum ícone, som, fonte ou logo da Sony. Fonte padrão do sistema.
- Categorias, nesta ordem: Jogos, Sistemas, Favoritos, Recentes, Configurações, Sair.
- Navegação: Esquerda/Direita e L1/R1 trocam de categoria; Cima/Baixo trocam de item; Confirmar ativa; Voltar volta ao primeiro item da categoria (e, no primeiro item, não faz nada); Opções abre o menu do item (nesta etapa: nada); Buscar (nesta etapa: nada).
- Foco não dá a volta (para nas pontas). Cada categoria lembra o item focado.
- Boot ≤ 1,5 s, pula com qualquer botão ou toque.
- Sons curtos (≤ 120 ms), gerados por script do próprio projeto.

## Review Focus

1. **Categoria vazia** (Favoritos e Recentes sem nada) → mostra um texto "Nada aqui ainda", Cima/Baixo não quebram, Confirmar não faz nada. (Task 1.)
2. **Segurar Baixo numa lista longa** → a lista acompanha sem travar e sem ficar para trás do foco. (Task 3, verificação manual.)
3. **Toque sem controle** → tocar numa categoria seleciona; tocar num item foca, e tocar no item focado ativa. (Task 3.)
4. **Sair com o LPPS3 como tela inicial** → abre a launcher da MIUI em vez de fechar a tela inicial. (Task 6.)
5. **Mudança de hora durante o uso** → a cor do fundo muda suave, sem salto. (Task 2.)

---

### Task 1: Modelo de navegação

**Files:**
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/xmb/XmbModel.kt`
- Test: `lpps3/app/src/test/java/com/lucas/lpps3/ui/xmb/XmbStateTest.kt`

**Interfaces:**
- Produces:
  - `enum class CategoryId { Games, Systems, Favorites, Recent, Settings, Exit }`
  - `data class XmbItem(val id: String, val title: String, val subtitle: String? = null, val coverUri: String? = null)`
  - `data class XmbCategory(val id: CategoryId, val title: String, val items: List<XmbItem>)`
  - `data class XmbState(val categories: List<XmbCategory>, val categoryIndex: Int = 0, val itemIndex: Map<CategoryId, Int> = emptyMap())` com `val currentCategory`, `val focusedIndex: Int`, `val focusedItem: XmbItem?`
  - `sealed interface XmbEffect { data class Activate(val category: CategoryId, val item: XmbItem) : XmbEffect; data class Moved(val kind: MoveKind) : XmbEffect }`, `enum class MoveKind { Category, Item }`
  - `data class XmbResult(val state: XmbState, val effect: XmbEffect?)`
  - `fun XmbState.reduce(action: LauncherAction): XmbResult`
  - `fun XmbState.selectCategory(index: Int): XmbState`, `fun XmbState.focusItem(index: Int): XmbState`

- [ ] **Step 1: Testes** — `rightMovesCategory_effectMoved`, `rightAtLast_staysNoEffect`, `r1ActsLikeRight`, `downMovesItem`, `downAtLast_stays`, `focusRememberedPerCategory` (desce 2 em Jogos, vai para Sistemas e volta → foco 2), `confirmActivatesFocused`, `emptyCategory_confirmNoEffect_downNoCrash` (Review Focus 1), `backGoesToFirstItem`, `backOnFirst_noEffect`.
- [ ] **Step 2: Ver falhar** — `cd lpps3 && ./gradlew :app:testDebugUnitTest` → FAIL (não compila).
- [ ] **Step 3: Implementar** `XmbModel.kt`.
- [ ] **Step 4: Ver passar** — mesmo comando → PASS.
- [ ] **Step 5: Commit** — `ui: modelo de navegação em cruz`.

---

### Task 2: Fundo em ondas e cor por hora

**Files:**
- Create: `lpps3/core-ui/src/main/java/com/lucas/lpps3/core/ui/background/WaveColors.kt`, `WaveBackground.kt`, `WaveShader.kt`
- Test: `lpps3/core-ui/src/test/java/com/lucas/lpps3/core/ui/background/WaveColorsTest.kt`

**Interfaces:**
- Produces:
  - `object WaveColors { fun forTime(hour: Int, minute: Int): Color }` — paleta própria por faixa (madrugada 0–5 azul-escuro `#0B1A3A`, manhã 6–10 ciano `#0F6E8C`, dia 11–16 azul `#1E4FA8`, tarde 17–19 âmbar `#8C4A12`, noite 20–23 roxo `#3A1A6E`), interpolando linearmente na hora de transição (os 60 min antes de cada faixa começar).
  - `@Composable fun WaveBackground(color: Color, modifier: Modifier = Modifier)` — 3 camadas de ondas; tempo lido só no `drawBehind`/`graphicsLayer` (sem recompor); API 33+ usa `RuntimeShader` (AGSL), abaixo usa Canvas com `Path` de senoides (passo de 8 px).
- [ ] **Step 1: Testes** — `noon_isDayBlue`, `midnight_isDawnBlue`, `transitionIsBetween` (ex.: 10:30 está entre manhã e dia), `allHoursValid` (0..23 sem exceção).
- [ ] **Step 2: Ver falhar** — `./gradlew :core-ui:testDebugUnitTest` → FAIL.
- [ ] **Step 3: Implementar** (core-ui ganha `testImplementation(libs.junit)`).
- [ ] **Step 4: Ver passar** — PASS; `./gradlew assembleDebug` → BUILD SUCCESSFUL.
- [ ] **Step 5: Commit** — `core-ui: fundo em ondas com cor por hora`.

---

### Task 3: Tela em cruz (categorias, lista, foco, toque)

**Files:**
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/xmb/XmbScreen.kt`, `CategoryBar.kt`, `ItemList.kt`, `FocusedBackdrop.kt`, `XmbIcons.kt`, `XmbViewModel.kt`, `SampleData.kt`
- Modify: `lpps3/gradle/libs.versions.toml`, `lpps3/app/build.gradle.kts` (Coil)

**Interfaces:**
- Consumes: Task 1, Task 2, `InputBus` (etapa 2).
- Produces: `@HiltViewModel class XmbViewModel(bus: InputBus, sounds: SoundPlayer?)` com `val state: StateFlow<XmbState>`, `val effects: SharedFlow<XmbEffect>`, `fun onAction(action: LauncherAction)`, `fun onTapCategory(index: Int)`, `fun onTapItem(index: Int)` (tocar no focado = Confirm). `SampleData.categories(): List<XmbCategory>` com ~40 jogos de exemplo de nomes inventados em Jogos, os 11 sistemas em Sistemas, Favoritos e Recentes vazios, Configurações com "Testar controle" e "Remapear botões", Sair com "Sair do modo console".
- Visual: categoria ativa a 38% da altura, ícones vetoriais próprios (desenhados em `XmbIcons.kt` com `ImageVector`); item focado escala 1.15 com brilho (sombra clara) e os outros com alpha 0.55; lista mantém o item focado na linha da categoria; animação 180 ms `FastOutSlowInEasing`. `FocusedBackdrop` mostra a capa do item focado com blur (`Modifier.blur(24.dp)` no 31+, e no 29/30 a imagem pedida a 24 px e esticada).
- [ ] **Step 1: Teste do ViewModel** — `tapFocusedItem_activates`, `tapOtherItem_onlyFocuses`, `tapCategory_selects` (Review Focus 3).
- [ ] **Step 2: Ver falhar** — `./gradlew :app:testDebugUnitTest` → FAIL.
- [ ] **Step 3: Implementar** ViewModel e composables.
- [ ] **Step 4: Ver passar e compilar** — `./gradlew testDebugUnitTest assembleDebug` → PASS / BUILD SUCCESSFUL.
- [ ] **Step 5: Commit** — `ui: tela em cruz com foco animado e toque`.

---

### Task 4: Barra de status e ícones de botão

**Files:**
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/status/StatusBar.kt`, `StatusFormat.kt`, `ButtonGlyphs.kt`
- Test: `lpps3/app/src/test/java/com/lucas/lpps3/ui/status/StatusFormatTest.kt`, `ButtonGlyphsTest.kt`

**Interfaces:**
- Produces: `fun formatClock(hour: Int, minute: Int): String` ("09:05"); `fun batteryPercent(level: Int, scale: Int): Int?` (null se inválido); `object ButtonGlyphs { fun confirm(family: GamepadFamily): String; fun back(family: GamepadFamily): String }` — PlayStation "✕"/"◯", Xbox e Generic "A"/"B", Nintendo "A"/"B" (já trocados no mapa). `@Composable fun StatusBar(gamepads: List<GamepadInfo>)` no canto superior direito: ícone de controle (se houver), bateria (%), relógio (atualiza na virada do minuto). Rodapé da tela em cruz mostra "✕ Abrir   ◯ Voltar" conforme o controle.
- [ ] **Step 1: Testes** — `clockPads`, `batteryInvalid_null`, `battery_percent`, `psGlyphs`, `xboxGlyphs`.
- [ ] **Step 2: Ver falhar** → FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Ver passar** → PASS e build.
- [ ] **Step 5: Commit** — `ui: barra de status e ícones de botões por controle`.

---

### Task 5: Sons de navegação

**Files:**
- Create: `lpps3/tools/gen_sounds.py`, `lpps3/core-ui/src/main/res/raw/nav_move.ogg|wav`, `nav_category.wav`, `nav_confirm.wav`, `nav_back.wav`
- Create: `lpps3/core-ui/src/main/java/com/lucas/lpps3/core/ui/sound/SoundPlayer.kt`

**Interfaces:**
- Produces: `class SoundPlayer(context: Context) { fun play(sound: UiSound); var enabled: Boolean; fun release() }`, `enum class UiSound { Move, Category, Confirm, Back }`; fornecido por Hilt (`@Singleton`). `XmbViewModel` toca `Move`/`Category` nos efeitos `Moved`, `Confirm` em `Activate`, `Back` quando Voltar muda o foco.
- Sons: senoide com envelope rápido, 44,1 kHz mono 16-bit; Move 1 kHz 40 ms, Category 700 Hz 60 ms, Confirm 880→1320 Hz 110 ms, Back 660→440 Hz 90 ms; volume −12 dBFS.
- [ ] **Step 1:** gerar os WAV — `python3 lpps3/tools/gen_sounds.py lpps3/core-ui/src/main/res/raw` → 4 arquivos.
- [ ] **Step 2:** implementar `SoundPlayer` e ligar no ViewModel.
- [ ] **Step 3:** `./gradlew testDebugUnitTest assembleDebug` → PASS / BUILD SUCCESSFUL.
- [ ] **Step 4: Commit** — `core-ui: sons de navegação próprios`.

---

### Task 6: Boot, taxa de quadros, Sair e ligação final

**Files:**
- Create: `lpps3/app/src/main/java/com/lucas/lpps3/ui/boot/BootScreen.kt`, `lpps3/app/src/main/java/com/lucas/lpps3/system/DisplayModes.kt`, `lpps3/app/src/main/java/com/lucas/lpps3/system/ExitConsole.kt`
- Modify: `lpps3/app/src/main/java/com/lucas/lpps3/ui/Lpps3Navigation.kt`, `MainActivity.kt`
- Test: `lpps3/app/src/test/java/com/lucas/lpps3/system/DisplayModesTest.kt`

**Interfaces:**
- Produces: `data class ModeInfo(val id: Int, val width: Int, val height: Int, val refreshRate: Float)`; `fun pickHighestRefresh(modes: List<ModeInfo>, current: ModeInfo): Int` (mesmo tamanho que o atual, maior taxa; empate → atual). `object ExitConsole { fun exit(activity: Activity) }` — se o LPPS3 é a tela inicial padrão: abre `com.miui.home` (HOME); se não existir, abre o seletor de tela inicial; se não é tela inicial: `finish()`.
- Navegação: Boot → Tela em cruz. Em Configurações, "Testar controle" abre a tela de teste (Voltar retorna); "Remapear botões" abre o remapeamento do primeiro controle. Em Sair, Confirmar chama `ExitConsole`.
- [ ] **Step 1: Testes** — `picksHighestSameSize`, `ignoresOtherResolutions`, `tieKeepsCurrent`.
- [ ] **Step 2: Ver falhar** → FAIL.
- [ ] **Step 3: Implementar** boot (logo próprio: cruz de linhas + "LPPS3", fade 300 ms, total 1,2 s), display mode, Sair e navegação.
- [ ] **Step 4: Ver passar** → `./gradlew testDebugUnitTest assembleDebug assembleRelease` PASS / BUILD SUCCESSFUL.
- [ ] **Step 5: Commit** — `app: boot, 90 Hz, sair do modo console e navegação`.
