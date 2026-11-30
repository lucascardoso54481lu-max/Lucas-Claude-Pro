# LPPS3

Launcher em **modo console** para o Xiaomi Mi 9T Pro (Android 11, MIUI 12). Feita para jogar só com controle: organiza suas ROMs e abre cada jogo no emulador certo.

Design: [`docs/superpowers/specs/2026-11-30-lpps3-design.md`](../docs/superpowers/specs/2026-11-30-lpps3-design.md)

## O que tem

- Tela em cruz própria: categorias na horizontal (Jogos, Sistemas, Favoritos, Recentes, Configurações, Sair) e itens na vertical, com fundo em ondas animado e cor pela hora do dia.
- Navegação 100% por controle (Bluetooth ou USB), com aviso ao conectar ou desconectar, ícones de botão no estilo do controle, tela de teste e remapeamento. Toque também funciona.
- Biblioteca: pastas `LPPS3/<Sistema>`, escaneamento automático, capas do libretro, favoritos, recentes, tempo jogado, salto por letra (Select).
- Emuladores: RetroArch, DuckStation, PPSSPP, melonDS, Mupen64Plus FZ e alternativas, configurados em `LPPS3/emulators.json` (editável). Escolha por sistema e por jogo.
- Configurações: cor, sons, tela de abertura, zona morta, modo jogo (Não Perturbe), tela inicial padrão, assistente da MIUI, backup e restauração.

## Instalar

1. Instale o APK (`LPPS3-0.7.0.apk`) e permita fontes desconhecidas quando a MIUI pedir.
2. Abra o **LPPS3**.

## Configurar no Mi 9T Pro

1. **Configurações → Pasta de ROMs**: escolha a pasta onde estão suas ROMs, na **memória interna** (o RetroArch precisa do caminho real). A launcher lê essa pasta inteira, com todas as subpastas.
2. O sistema de cada ROM é reconhecido pelo nome da pasta (`psx`, `ps1`, `snes`, `gba`, `megadrive`, `LPPS3/PS1`…), pela extensão única (`.gba`, `.sfc`, `.nes`, `.chd`, `.cso`…) ou pelo que tem dentro do `.zip`. Arquivos que podem ser de vários sistemas (`.bin`, `.iso`, `.7z`) precisam estar numa pasta com nome de sistema. Para economizar espaço use `.chd` (PS1) e `.cso` (PSP).
3. **Configurações → Procurar jogos agora**.
4. **Configurações → Assistente da MIUI**: libere bateria, inicialização automática, janelas em segundo plano, sobreposição e Não Perturbe.
5. **RetroArch** (versão do site, `com.retroarch.aarch64`): dê "acesso a todos os arquivos" e baixe os cores em Atualizador Online → Baixar Núcleos: `fceumm`, `snes9x`, `mgba`, `genesis_plus_gx`, `mupen64plus_next_gles3`, `swanstation`, `ppsspp`, `melonds`.
6. (Opcional) **Configurações → Tela inicial padrão** para usar o LPPS3 como tela inicial. "Sair do modo console" volta para a launcher da MIUI.

## Controles

| Ação | Botão |
|---|---|
| Navegar | D-pad ou analógico |
| Abrir | ✕ / A |
| Voltar | ◯ / B |
| Opções do jogo (favoritar, emulador, capa) | Start |
| Pular por letra | Select |
| Trocar de categoria | L1 / R1 |

## Lista de testes no aparelho

- [ ] Abrir o app: boot curto e tela em cruz sem travar.
- [ ] Navegar por todas as categorias **sem tocar na tela**.
- [ ] Conectar e desconectar o BSP-D3 por Bluetooth: aparece o aviso.
- [ ] Controle por USB-C (OTG): aparece o aviso e navega.
- [ ] Tela de teste do controle: cada botão aparece com o nome certo; remapear se algum vier trocado.
- [ ] Volume do celular continua funcionando com a launcher aberta.
- [ ] Escolher a pasta de ROMs e procurar jogos: os jogos aparecem nas categorias certas, com capa.
- [ ] Abrir um jogo de cada sistema: NES, SNES, GB, GBC, GBA, Mega Drive, Master System, N64, NDS, PS1 (`.chd` e `.cue`), PSP.
- [ ] Sair do emulador: volta para a launcher **no mesmo jogo**; o jogo aparece em Recentes.
- [ ] Favoritar pelo Start; trocar o emulador de um jogo; escolher capa manual.
- [ ] Configurações: mudar cor, desligar sons e tela de abertura; fechar e abrir o app (continua igual).
- [ ] Assistente da MIUI: cada passo abre a tela certa.
- [ ] Modo jogo ligado: Não Perturbe liga ao jogar e desliga ao voltar.
- [ ] Fazer backup e restaurar.
- [ ] Usar como tela inicial padrão e "Sair do modo console".

Se algo falhar, anote o sistema, o emulador e o que aconteceu.

## Compilar

```bash
cd lpps3
./gradlew assembleDebug assembleRelease testDebugUnitTest lintDebug
```

Precisa do JDK 17 e do Android SDK (plataforma 35). APKs em `app/build/outputs/apk/`.
