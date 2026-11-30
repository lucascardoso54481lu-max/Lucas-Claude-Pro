# LPPS3 — Etapa 4: Biblioteca de jogos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar os dados de exemplo pela biblioteca real: o usuário escolhe uma pasta, a launcher cria `LPPS3/<Sistema>`, escaneia as ROMs (incremental), guarda no Room, busca capas no libretro, e a tela em cruz mostra Jogos, Sistemas (com lista por sistema), Favoritos e Recentes.

**Architecture:** Regras puras (classificação, `.m3u`, duplicatas, títulos, URLs de capa, caminho real) em `feature-library/domain`, testadas na JVM. O scanner trabalha sobre uma interface `RomTree` (implementação SAF via `DocumentsContract`; falsa nos testes). Room guarda os jogos; um `LibraryRepository` expõe `Flow`s para a UI; WorkManager reescaneia.

**Tech Stack:** etapas anteriores + Room 2.7.1 (KSP), WorkManager 2.10.1 (+ hilt-work 1.2.0), DocumentFile 1.0.1.

**Spec:** `docs/superpowers/specs/2026-11-30-lpps3-design.md` (seção 8.5 e decisões do usuário em 7)

## Global Constraints

- Etapas anteriores continuam valendo.
- Pastas criadas: `LPPS3/NES`, `SNES`, `GB`, `GBC`, `GBA`, `MegaDrive`, `MasterSystem`, `N64`, `NDS`, `PS1`, `PSP`, `BIOS`.
- Extensões: NES `.nes`; SNES `.sfc .smc`; GB `.gb`; GBC `.gbc`; GBA `.gba`; MegaDrive `.md .gen .bin`; MasterSystem `.sms`; N64 `.n64 .z64 .v64`; NDS `.nds`; PS1 `.cue .chd .pbp .m3u .bin(na pasta PS1)`; PSP `.iso .cso .pbp(na pasta PSP)`; qualquer sistema aceita `.zip .7z` dentro da pasta dele.
- A pasta do sistema decide; fora das pastas, só extensões únicas decidem (`.bin`, `.pbp`, `.zip`, `.7z`, `.iso` fora de pasta são ignorados).
- A launcher nunca copia ROMs. Cache de capas limitado a 200 MB.
- Capas: `https://thumbnails.libretro.com/<Playlist>/Named_Boxarts/<Título>.png`, trocando `&*/:\`<>?\|"` por `_`.

## Review Focus

1. **Arquivo com nome estranho** (acentos, `&`, parênteses, `[!]`) → aparece com título legível e a URL da capa é válida. (Task 2/6.)
2. **Jogo de PS1 com vários discos** (`.m3u` + `.cue`s) → aparece uma vez só, pelo `.m3u`. (Task 2.)
3. **ROM apagada ou movida entre escaneamentos** → some da lista; favoritos/tempo jogado de quem continua não são perdidos. (Task 4.)
4. **Permissão da pasta revogada** (usuário limpou dados, formatou o cartão) → aviso para escolher a pasta de novo, sem travar. (Task 5.)
5. **Milhares de arquivos** → escaneamento não trava a interface (roda fora da main) e não refaz tudo a cada vez. (Task 4/7.)

---

### Task 1: Catálogo de sistemas e classificação

**Files:** Create `lpps3/feature-library/src/main/java/com/lucas/lpps3/feature/library/domain/SystemCatalog.kt`, `RomClassifier.kt`; Test `.../src/test/.../domain/RomClassifierTest.kt`. Modify `lpps3/feature-library/build.gradle.kts` (junit).

**Interfaces — Produces:**
- `enum class GameSystem(val folder: String, val displayName: String, val libretroPlaylist: String)` com NES ("Nintendo - Nintendo Entertainment System"), SNES ("Nintendo - Super Nintendo Entertainment System"), GB ("Nintendo - Game Boy"), GBC ("Nintendo - Game Boy Color"), GBA ("Nintendo - Game Boy Advance"), MegaDrive ("Sega - Mega Drive - Genesis"), MasterSystem ("Sega - Master System - Mark III"), N64 ("Nintendo - Nintendo 64"), NDS ("Nintendo - Nintendo DS"), PS1 ("Sony - PlayStation"), PSP ("Sony - PlayStation Portable").
- `object RomClassifier { fun classify(parentFolder: String?, fileName: String): GameSystem? }` (pasta comparada sem diferenciar maiúsculas; `BIOS` → null).

- [ ] Testes: `folderDecides` (`PS1/x.bin` → PS1), `uniqueExtOutsideFolder` (`x.gba` na raiz → GBA), `ambiguousOutsideFolder_null` (`x.bin`, `x.zip`, `x.iso` na raiz → null), `zipInsideFolder` (`SNES/x.zip` → SNES), `wrongExtInFolder_null` (`NES/leia.txt` → null), `biosIgnored` (`BIOS/scph1001.bin` → null), `caseInsensitive` (`psp/X.CSO` → PSP).
- [ ] Ver falhar → implementar → ver passar (`./gradlew :feature-library:testDebugUnitTest`) → commit `library: catálogo de sistemas e classificação de ROMs`.

### Task 2: Títulos, multidisco e duplicatas

**Files:** Create `.../domain/TitleCleaner.kt`, `DiscGrouping.kt`; Test `TitleCleanerTest.kt`, `DiscGroupingTest.kt`.

**Interfaces — Produces:**
- `object TitleCleaner { fun display(fileName: String): String; fun thumbnailName(fileName: String): String }` — `display` tira extensão, tags `( … )` e `[ … ]`, troca `_` por espaço e junta espaços; `thumbnailName` só tira a extensão e troca `&*/:\`<>?\|"` por `_`.
- `data class RomFile(val uri: String, val parentFolder: String?, val fileName: String, val size: Long, val lastModified: Long)`
- `object DiscGrouping { fun parseM3u(content: String): List<String>; fun hideReferenced(files: List<RomFile>, m3uContents: Map<String, List<String>>): List<RomFile>; fun dedupe(files: List<RomFile>): List<RomFile> }` — `dedupe` por (sistema, `display` em minúsculas, tamanho), mantendo o primeiro em ordem de nome.
- [ ] Testes: `displayStripsTags` ("Super Jogo (USA) [!].sfc" → "Super Jogo"), `displayUnderscores`, `thumbnailReplacesSpecials` ("A&B: C.nes" → "A_B_ C"), `m3uParsesSkippingComments`, `hideReferencedCues` (Review Focus 2), `dedupeSameNameSameSize`, `dedupeKeepsDifferentSizes`.
- [ ] Falhar → implementar → passar → commit `library: títulos, multidisco e duplicatas`.

### Task 3: Banco Room

**Files:** Create `.../data/GameEntity.kt`, `GameDao.kt`, `LibraryDatabase.kt`, `.../di/LibraryModule.kt`. Modify build files (Room, KSP, Hilt).

**Interfaces — Produces:**
- `@Entity(tableName = "games", indices = [Index("system"), Index("sortTitle"), Index("favorite"), Index("lastPlayedAt")]) data class GameEntity(@PrimaryKey val uri: String, val system: GameSystem, val fileName: String, val title: String, val sortTitle: String, val size: Long, val lastModified: Long, val favorite: Boolean = false, val lastPlayedAt: Long? = null, val playTimeMs: Long = 0, val customCoverUri: String? = null, val emulatorOverride: String? = null)` (`GameSystem` via TypeConverter pelo nome).
- `GameDao`: `fun observeAll(): Flow<List<GameEntity>>` (ordem `sortTitle`), `fun observeBySystem(system): Flow<List<GameEntity>>`, `fun observeFavorites()`, `fun observeRecent(limit: Int = 30)` (com `lastPlayedAt` não nulo, mais recente primeiro), `suspend fun snapshot(): List<GameEntity>`, `suspend fun upsertKeepingUserData(games: List<GameEntity>)` (`@Transaction`: insere novos; nos existentes atualiza só arquivo/título/tamanho/data), `suspend fun deleteByUris(uris: List<String>)`, `suspend fun setFavorite(uri, value)`, `suspend fun recordPlay(uri, at, addedMs)`, `suspend fun setCustomCover(uri, cover: String?)`, `suspend fun setEmulatorOverride(uri, id: String?)`.
- Sem teste de DAO (precisaria de aparelho ou Robolectric); a lógica de "manter dados do usuário" fica testada no scanner (Task 4) com um DAO falso.
- [ ] `./gradlew assembleDebug` → BUILD SUCCESSFUL → commit `library: banco Room dos jogos`.

### Task 4: Scanner incremental

**Files:** Create `.../scan/RomTree.kt`, `LibraryScanner.kt`; Test `LibraryScannerTest.kt` (com `FakeRomTree` e `FakeGameStore`).

**Interfaces — Produces:**
- `data class TreeEntry(val id: String, val uri: String, val name: String, val isDirectory: Boolean, val size: Long, val lastModified: Long)`; `interface RomTree { fun children(directoryId: String): List<TreeEntry>; fun readText(uri: String, maxBytes: Int = 64_000): String? }`.
- `interface GameStore { suspend fun snapshot(): List<GameEntity>; suspend fun upsertKeepingUserData(games: List<GameEntity>); suspend fun deleteByUris(uris: List<String>) }` (o `GameDao` implementa via adaptador).
- `class LibraryScanner(store: GameStore) { suspend fun scan(tree: RomTree, rootId: String): ScanReport }` com `data class ScanReport(val added: Int, val updated: Int, val removed: Int, val unchanged: Int)`. Percorre até 3 níveis abaixo da raiz `LPPS3`; ignora pastas que começam com `.`; aplica Tasks 1–2; só reescreve quem mudou (uri igual e tamanho/data iguais = inalterado).
- [ ] Testes: `firstScanAddsAll`, `secondScanUnchanged`, `removedFileDeleted_keepsOthersUserData` (Review Focus 3), `modifiedFileUpdated_keepsFavorite`, `m3uGroupHidesCues`, `bypassesHiddenFolders`.
- [ ] Falhar → implementar → passar → commit `library: escaneamento incremental`.

### Task 5: Pasta de ROMs (SAF) e caminho real

**Files:** Create `.../saf/SafRomTree.kt`, `RomFolderStore.kt`, `RealPath.kt`; Test `RealPathTest.kt`.

**Interfaces — Produces:**
- `object RealPath { fun fromTreeDocumentId(documentId: String): String? }` — `primary:ROMs/PS1/x.cue` → `/storage/emulated/0/ROMs/PS1/x.cue`; `XXXX-XXXX:Jogos/x` → `/storage/XXXX-XXXX/Jogos/x`; formato desconhecido → null.
- `class SafRomTree(context, treeUri) : RomTree` usando `DocumentsContract.buildChildDocumentsUriUsingTree` e uma consulta por pasta (colunas id, nome, mime, tamanho, data).
- `class RomFolderStore(context)`: `val rootUri: Flow<Uri?>` (DataStore `library_prefs`), `suspend fun setRoot(treeUri)` (`takePersistableUriPermission` leitura+escrita, cria `LPPS3` e as subpastas que faltam), `fun hasPermission(uri): Boolean` (Review Focus 4).
- [ ] Testes `RealPathTest`: `primary`, `sdCard`, `unknown_null`, `encodedSpaces` (id com espaço).
- [ ] Falhar → implementar → passar + build → commit `library: pasta de ROMs via SAF e caminho real`.

### Task 6: Capas

**Files:** Create `.../covers/CoverUrls.kt`; Test `CoverUrlsTest.kt`; Modify `lpps3/app/src/main/java/com/lucas/lpps3/Lpps3App.kt` (Coil `ImageLoaderFactory` com disco 200 MB em `cacheDir/covers` e memória 15%).

**Interfaces — Produces:** `object CoverUrls { fun boxart(system: GameSystem, fileName: String): String }` (espaços viram `%20` e demais caracteres via `Uri.encode`-equivalente puro: `java.net.URLEncoder` com `+`→`%20`).
- [ ] Testes: `nesBoxart` (URL exata para "Jogo Teste (USA).nes"), `specialsReplacedThenEncoded` (Review Focus 1).
- [ ] Falhar → implementar → passar → commit `library: capas do libretro com cache limitado`.

### Task 7: Repositório, reescaneamento e ligação na tela

**Files:** Create `.../LibraryRepository.kt`, `.../work/RescanWorker.kt`; Modify `XmbViewModel.kt`, `SampleData.kt` → `XmbCatalog.kt`, `Lpps3Navigation.kt`, `Lpps3App.kt` (Hilt WorkManager), `XmbModel.kt` (sub-lista de sistema), strings.

**Interfaces — Produces:**
- `class LibraryRepository(dao, folderStore, scanner, context)`: `val games/favorites/recent: Flow<List<GameEntity>>`, `fun bySystem(system): Flow<List<GameEntity>>`, `suspend fun rescan(): ScanReport?` (null sem pasta ou sem permissão), `suspend fun toggleFavorite(uri)`, `suspend fun setCustomCover(uri, cover)`, `val folderState: Flow<FolderState>` (`NotChosen`, `Ok(uri)`, `PermissionLost`).
- `RescanWorker` (`@HiltWorker`): periódico a cada 12 h (`KEEP`) e único ao abrir o app (`REPLACE`), rede não exigida.
- Tela em cruz: categorias montadas do repositório. Jogos = todos (subtítulo = sistema). Sistemas = só sistemas com jogos (subtítulo "N jogos"); Confirmar entra na lista do sistema e Voltar sai (`XmbState.drillDown`/`drillUp`). Favoritos e Recentes do banco. Configurações ganha "Pasta de ROMs" (abre o seletor SAF) e "Procurar jogos agora". Opções num jogo abre um menu com "Favoritar/Desfavoritar" e "Escolher capa". Buscar (Select) em Jogos abre o salto por letra (A–Z, #).
- Item de jogo: `coverUri` = capa manual ou `CoverUrls.boxart`.
- [ ] Testes (XmbModel): `drillDownIntoSystem`, `backDrillsUp`, `letterJumpGoesToFirstMatch`.
- [ ] Falhar → implementar → passar → `./gradlew testDebugUnitTest assembleDebug assembleRelease` → commit `app: biblioteca real na tela em cruz`.
