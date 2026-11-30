# LPPS3 — Etapa 6: Configurações e assistente da MIUI — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completar Configurações: cor do fundo, sons, tela de abertura, zona morta, launcher padrão, assistente da MIUI (bateria, inicialização automática, janelas em segundo plano, sobreposição, Não Perturbe), modo jogo (Não Perturbe ao jogar) e backup/restauração.

**Architecture:** `feature-settings` guarda as preferências (DataStore) e tem as regras puras (passos do assistente, backup em JSON), testadas na JVM. A tela em cruz ganha itens em Configurações que abrem um seletor genérico (`Overlay.Choice`). O assistente da MIUI é uma tela própria navegável pelo controle.

**Tech Stack:** etapas anteriores; `datastore-preferences-core` nos testes.

**Spec:** `docs/superpowers/specs/2026-11-30-lpps3-design.md` (8.6, 5 e "Modo Jogo")

## Global Constraints

- Etapas anteriores continuam valendo. Tudo em PT-BR (único idioma nesta versão).
- Assistente da MIUI: cada passo mostra se está feito e abre a tela certa; se a tela da MIUI não existir, abre a tela de detalhes do app.
- Backup não guarda caminhos nem links do SAF como chave de jogo: usa (sistema, nome do arquivo).
- Brilho fixo durante o jogo fica de fora (a launcher não controla o brilho dentro de outro app) — decisão registrada.

## Review Focus

1. **Restaurar backup depois de escolher outra pasta** → favoritos e tempo jogado voltam para os mesmos jogos (casados por sistema + nome do arquivo). (Task 4.)
2. **Backup de outra versão ou arquivo errado** → mensagem clara, nada é apagado. (Task 4.)
3. **Não Perturbe sem permissão** → o modo jogo só sugere; nunca trava ao abrir o jogo. (Task 3.)
4. **Celular que não é Xiaomi** (ou MIUI sem a tela de autostart) → o assistente abre a tela de detalhes do app, sem fechar. (Task 3.)
5. **Desligar os sons ou a tela de abertura** → vale na hora e continua valendo ao reabrir o app. (Task 1/2.)

---

### Task 1: Preferências

**Files:** Create `lpps3/feature-settings/src/main/java/com/lucas/lpps3/feature/settings/SettingsStore.kt`, `.../di/SettingsModule.kt`; Test `SettingsStoreTest.kt`. Modify `feature-settings/build.gradle.kts`.

**Interfaces — Produces:**
- `enum class BackgroundColor { Auto, Blue, Teal, Purple, Amber, Green, Red }` (Auto = cor por hora).
- `data class Settings(val color: BackgroundColor = Auto, val sounds: Boolean = true, val bootScreen: Boolean = true, val gameModeDnd: Boolean = false)`
- `class SettingsStore(dataStore: DataStore<Preferences>) { val settings: Flow<Settings>; suspend fun update(transform: (Settings) -> Settings) }`
- [ ] Testes (DataStore real num arquivo temporário): `defaults`, `updatePersists`, `unknownColorFallsBackToAuto`.
- [ ] Falhar → implementar → passar → commit `settings: preferências`.

### Task 2: Itens de Configurações e seletor genérico

**Files:** Modify `XmbCatalog.kt`, `Overlay.kt`, `XmbViewModel.kt`, `XmbCatalogSource.kt`, `LibraryCatalogSource.kt`, `MainActivity.kt` (cor, sons, boot); Tests `OverlayTest`, `XmbCatalogTest`.

**Interfaces — Produces:**
- `Overlay.Choice(val key: String, val title: String, val entries: List<PickerEntry>, val focused: Int)` → `OverlayResult.ChoiceMade(key, value: String?)`.
- Configurações: "Cor do fundo" (Automática pela hora + 6 cores), "Sons" (Ligados/Desligados), "Tela de abertura" (Ligada/Desligada), "Zona morta do analógico" (10/15/20/25/30/40%), "Modo jogo: Não Perturbe" (Ligado/Desligado), "Tela inicial padrão" (abre a escolha do Android), "Assistente da MIUI", "Fazer backup", "Restaurar backup". Subtítulo mostra o valor atual.
- `CatalogInput` ganha `settings: SettingsSummary`.
- [ ] Testes: `choiceNavigatesAndReturnsValue`, `settingsShowCurrentValues`.
- [ ] Falhar → implementar → passar → build → commit `app: configurações na tela em cruz`.

### Task 3: Assistente da MIUI e modo jogo

**Files:** Create `.../feature/settings/miui/MiuiSteps.kt`, `.../feature/settings/miui/MiuiIntents.kt`, `app/.../ui/miui/MiuiAssistantScreen.kt`, `app/.../launch/GameMode.kt`; Test `MiuiStepsTest.kt`. Modify manifest (permissões `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`, `ACCESS_NOTIFICATION_POLICY`; `<queries>` `com.miui.securitycenter`).

**Interfaces — Produces:**
- `enum class MiuiStep { Battery, Autostart, BackgroundPopups, Overlay, DoNotDisturb }`; `data class StepStatus(val step: MiuiStep, val done: Boolean?)` (null = não dá para saber, ex.: autostart).
- `object MiuiSteps { fun ordered(isMiui: Boolean): List<MiuiStep>; fun title(step): String; fun help(step): String }`.
- `MiuiIntents.candidates(step, packageName): List<Intent>` — tenta em ordem; o último é sempre `ACTION_APPLICATION_DETAILS_SETTINGS` (Review Focus 4).
- `GameMode.enter(context)`/`exit(context)`: se ligado e com acesso, `INTERRUPTION_FILTER_PRIORITY` e restaura o anterior ao voltar; sem acesso, não faz nada (Review Focus 3).
- [ ] Testes: `miuiOrder`, `nonMiuiSkipsMiuiOnlySteps`, `everyStepHasHelpText`.
- [ ] Falhar → implementar → passar → build → commit `settings: assistente da MIUI e modo jogo`.

### Task 4: Backup e restauração

**Files:** Create `.../feature/settings/backup/BackupModel.kt`, `BackupCodec.kt`; Test `BackupCodecTest.kt`. Modify `LibraryRepository`/`GameDao` (exportar/aplicar dados do usuário), `Lpps3Navigation.kt` (CreateDocument/OpenDocument).

**Interfaces — Produces:**
- `@Serializable data class GameUserData(val system: String, val fileName: String, val favorite: Boolean, val playTimeMs: Long, val lastPlayedAt: Long?, val emulatorOverride: String?)`; `@Serializable data class Backup(val format: String = "lpps3-backup", val version: Int = 1, val settings: Map<String, String>, val systemEmulators: Map<String, String>, val games: List<GameUserData>)`.
- `object BackupCodec { fun encode(b: Backup): String; fun decode(text: String): Result<Backup> }` — rejeita `format` diferente ou `version` > 1 (Review Focus 2).
- `fun matchGames(saved: List<GameUserData>, current: List<Pair<String /*uri*/, Pair<String,String> /*system,fileName*/>>): Map<String, GameUserData>` (Review Focus 1).
- Android Auto Backup ligado para `library.db` e DataStores (`backup_rules.xml`/`data_extraction_rules.xml`).
- [ ] Testes: `roundTrip`, `rejectsOtherFormat`, `rejectsNewerVersion`, `matchesBySystemAndFileName`, `unmatchedIgnored`.
- [ ] Falhar → implementar → passar → build → commit `settings: backup e restauração`.
