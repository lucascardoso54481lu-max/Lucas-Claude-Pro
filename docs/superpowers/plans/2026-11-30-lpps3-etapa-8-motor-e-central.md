# LPPS3 — Etapa 8: Motor embutido e Central de emuladores — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rodar os jogos dentro do LPPS3 com núcleos libretro baixados das fontes oficiais, mais uma central para baixar/atualizar núcleos e APKs oficiais, com BIOS do usuário.

**Spec:** `docs/superpowers/specs/2026-11-30-lpps3-motor-e-central-design.md` (e o design principal).

## Global Constraints

- Tudo das etapas anteriores continua valendo.
- Núcleos: `https://buildbot.libretro.com/nightly/android/latest/arm64-v8a/<id>_libretro_android.so.zip` (lista verificada no spec). Nenhum outro link fixo.
- APKs externos: só via API do GitHub do repositório oficial (Azahar, melonDS, Flycast) ou página oficial/Play Store aberta no navegador.
- Nada de ROM ou BIOS baixados. Nada de instalação silenciosa.
- LibretroDroid `com.github.Swordfish90:LibretroDroid:0.14.0` via JitPack.

## Review Focus

1. Download interrompido (rede caiu, app fechado) → retoma do ponto, nunca usa arquivo pela metade. (T3)
2. Núcleo corrompido ou de arquitetura errada → recusado com mensagem, nunca carregado. (T3)
3. Jogo `.zip` / `.cue+.bin` / `.m3u` no motor embutido → abre o jogo certo sem copiar a ROM original (zip extraído no cache). (T5)
4. Sair do jogo embutido (botão, menu, MIUI fechando) → salvamento (SRAM) gravado. (T5)
5. APK baixado com SHA-256 diferente do publicado → não é instalado. (T6)

### Task 1: Sistemas novos
Files: `feature-library/.../domain/SystemCatalog.kt`, tests `RomClassifierTest`.
Produces: `GameSystem` ganha SG1000, GameGear, SegaCD, Sega32X, Saturn, Dreamcast, N3DS (pastas `SG1000`, `GameGear`, `SegaCD`, `32X`, `Saturn`, `Dreamcast`, `3DS`; aliases; playlists libretro "Sega - SG-1000", "Sega - Game Gear", "Sega - Mega-CD - Sega CD", "Sega - 32X", "Sega - Saturn", "Sega - Dreamcast", "Nintendo - Nintendo 3DS").
- [ ] Testes: `newUniqueExtensions` (.gg, .sg, .32x, .gdi, .cdi, .3ds), `discFormatsNeedFolder` (Saturn/x.cue, Dreamcast/x.chd, SegaCD/x.chd), `ciaIgnored`, aliases novos. → implementar → passar → commit.

### Task 2: Catálogo de núcleos e BIOS
Files: `feature-emulators/.../cores/CoreCatalog.kt`; test `CoreCatalogTest`.
Produces: `data class CoreDef(id, name, systems: Set<String>, url, sizeHint, deviceFit: Fit, notes, bios: List<BiosReq>)`, `enum Fit { Good, Partial }`, `data class BiosReq(fileName, required: Boolean, md5: String?, note)`, `object CoreCatalog { fun forSystem(system): List<CoreDef>; fun byId(id) }`.
- [ ] Testes: `everySystemHasACore` (18 sistemas), `urlsAreOfficial` (todas em buildbot.libretro.com arm64-v8a), `recommendedFirst`, `ps1SwanstationNeedsBiosPcsxDoesNot`, `heavyMarkedPartial`. → implementar → passar → commit.

### Task 3: Download confiável
Files: `feature-emulators/.../download/Downloader.kt`, `Verify.kt`; tests `VerifyTest`, `DownloaderTest` (servidor HTTP local de teste com `com.sun.net.httpserver`).
Produces: `class Downloader(http)`: `fun download(url, dest: File, onProgress: (Progress) -> Unit, cancel: () -> Boolean): Result<File>` com arquivo `.part`, `Range` para retomar, renomeia só no fim; `data class Progress(bytes, total, bytesPerSecond)`. `object Verify { fun sha256(file); fun isArm64Elf(bytes); fun extractSingleSo(zip, dest): Result<File> }`.
- [ ] Testes: `resumesFromPartial`, `cancelKeepsPartNotFinal`, `httpErrorFails`, `elfArm64Accepted`, `elfOtherArchRejected`, `zipWithoutSoRejected`. → implementar → passar → commit.

### Task 4: Gerenciador de núcleos
Files: `feature-emulators/.../cores/CoreManager.kt`; test `CoreManagerTest` (com downloader falso).
Produces: `CoreManager(dir, downloader, remoteInfo)`: `state(id): CoreState` (`NotInstalled`, `Downloading(progress)`, `Installed(version)`, `UpdateAvailable`, `Error(msg)`), `install(id)`, `update(id)`, `remove(id)`, `checkUpdates()` (HEAD `Last-Modified`), `corePath(id)`.
- [ ] Testes: `installThenInstalled`, `failedVerifyIsError`, `updateDetectedByLastModified`, `removeDeletes`. → implementar → passar → commit.

### Task 5: Motor embutido
Files: `app/.../player/PlayerActivity.kt`, `PlayerInput.kt`, `GameFiles.kt`; test `PlayerInputTest`, `GameFilesTest`; build (JitPack, LibretroDroid).
Produces: `PlayerActivity` (GLRetroView, menu Select+Start, SRAM em `files/saves/<sistema>/<jogo>.srm`, estados em `.state`), `PlayerInput.isMenuCombo(...)`, `GameFiles.plan(fileName, realPath?, uri)` → `UseRealPath`/`UseVirtualFile`/`ExtractZip`. Resolver: opção `core:<id>`; padrão do sistema = núcleo recomendado instalado, senão app externo.
- [ ] Testes: `menuComboDetected`, `zipExtracts`, `cueUsesRealPath`, `singleFileUsesVirtual`. → implementar → passar → build → commit.

### Task 6: Apps externos (APK oficial)
Files: `feature-emulators/.../apps/GithubReleases.kt`, `ApkInstaller.kt`; test `GithubReleasesTest`.
Produces: `GithubReleases.parseLatest(json, assetPattern) → ReleaseAsset(tag, name, url, size, sha256?)`; `ApkInstaller.install(file)` via `PackageInstaller` + confirmação; checagem de SHA-256 e, em atualização, do certificado.
- [ ] Testes: `picksVanillaAzahar`, `picksMelonDsGithubBuild`, `missingDigestAllowedButFlagged`, `noApkAsset_null`. → implementar → passar → commit.

### Task 7: Gerenciador de Emuladores e BIOS na interface
Files: XMB (`XmbCatalog`, `XmbViewModel`, `Overlay`), `app/.../manager/EmulatorManagerScreen.kt`, `BiosScreen.kt`.
Produces: categoria/configuração "Gerenciador de Emuladores": fabricantes → consoles → opções (núcleos e apps) com estado, versão, tamanho, Baixar/Atualizar/Abrir/Configurar/Remover, barra de progresso com %, velocidade e cancelar; tela de BIOS por sistema com "Escolher arquivo".
- [ ] Testes de ViewModel/modelo (estados e rótulos). → implementar → build → commit → revisão final.
