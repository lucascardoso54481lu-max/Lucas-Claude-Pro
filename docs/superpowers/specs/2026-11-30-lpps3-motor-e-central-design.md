# LPPS3 — Motor embutido e Central de emuladores — Design

Data: 2026-11-30 · Status: aprovado pelo usuário (núcleos dentro do LPPS3)

## Intenção

Transformar o LPPS3 numa central de emulação: os jogos rodam **dentro do LPPS3** por um motor libretro embutido (LibretroDroid 0.14.0, o mesmo do Lemuroid), com núcleos baixados das fontes oficiais pela própria launcher. Apps externos (RetroArch, PPSSPP, DuckStation, Azahar, melonDS, Flycast…) continuam como alternativa, com download do APK oficial e instalação pelo instalador do Android. O usuário só fornece ROMs e BIOS próprias; a launcher nunca baixa ROMs ou BIOS.

## Fatos verificados (2026-11-30)

- Núcleos ARM64 oficiais em `https://buildbot.libretro.com/nightly/android/latest/arm64-v8a/<núcleo>_libretro_android.so.zip`, presentes: fceumm, snes9x, gambatte, mgba, genesis_plus_gx, picodrive, mupen64plus_next_gles3, swanstation, pcsx_rearmed, melonds, melondsds, ppsspp, flycast, yabasanshiro, mednafen_saturn, citra.
- LibretroDroid 0.14.0 no JitPack (`com.github.Swordfish90:LibretroDroid:0.14.0`), GPL-3. Aceita núcleo por caminho absoluto e ROM por `VirtualFile` (descritor do SAF) ou caminho.
- APKs oficiais com SHA-256 publicado pela API do GitHub: Azahar (`azahar-emu/azahar`, asset `azahar-android-vanilla-*.apk`), melonDS (`rafaelvcaetano/melonDS-android`, `app-gitHub-prod-release.apk`), Flycast (`flyinghead/flycast`, `flycast-*.apk`).

## Decisões

- **Licença:** o LPPS3 passa a usar uma biblioteca GPL-3. É uso pessoal; o código já é público no GitHub.
- **Sistemas novos:** SG-1000, Game Gear, Sega CD, 32X, Saturn, Dreamcast, 3DS. Pasta/alias decide para `.cue/.chd/.bin/.iso`; extensões únicas: `.sg` (SG-1000), `.gg` (Game Gear), `.32x`, `.gdi/.cdi` (Dreamcast), `.3ds/.cci/.cxi` (3DS). `.cia` não é jogo (é instalador do 3DS).
- **Núcleos por sistema (recomendado primeiro):** NES fceumm · SNES snes9x · GB/GBC gambatte, mgba · GBA mgba · NDS melondsds, melonds · 3DS citra · N64 mupen64plus_next_gles3 · PS1 swanstation, pcsx_rearmed · PSP ppsspp · MD/SMS/GG/SG-1000/Sega CD genesis_plus_gx, picodrive · 32X picodrive · Saturn yabasanshiro, mednafen_saturn · Dreamcast flycast.
- **Avisos honestos no Snapdragon 855:** 3DS (citra libretro) e Saturn (mednafen) pesados — marcados "parcial"; PSP via núcleo pode não ter fontes do sistema.
- **BIOS:** a launcher lista o que cada núcleo precisa, se é obrigatório ou opcional, e copia arquivos que o usuário escolher (SAF) para a pasta de sistema do motor. Nunca baixa BIOS.
- **Downloads:** HTTPS só de domínios oficiais (buildbot.libretro.com, github.com/objects.githubusercontent.com). Retomada por `Range`, progresso, velocidade, cancelar. Núcleo: confere zip (CRC) e cabeçalho ELF ARM64 antes de usar. APK: confere SHA-256 do GitHub quando existe; numa atualização, o certificado do APK novo precisa ser igual ao do app instalado.
- **Instalação de APK:** `PackageInstaller` com confirmação do usuário; permissão `REQUEST_INSTALL_PACKAGES`.
- **Atualizações:** núcleos pelo `Last-Modified` do buildbot; APKs do GitHub pela última release. Apps só da Play Store: botão abre a loja.
- **Jogo embutido:** tela própria com `GLRetroView`; botões e analógicos do controle vão direto para o núcleo; Select+Start abre o menu (continuar, salvar/carregar estado, reiniciar, sair). Salvamento (SRAM) guardado ao pausar/sair. `.zip` é extraído uma vez para o cache (o original não é tocado).
- **Escolha:** por sistema e por jogo, entre núcleos embutidos e apps externos; padrão = núcleo embutido recomendado, se baixado.

## Fora do escopo

- Instalar apps em silêncio (o Android não permite).
- Baixar ROMs ou BIOS.
- Configurar opções internas de apps externos (o botão abre o app).
