# LPPS3 — Design

Data: 2026-11-30 · Status: aguardando aprovação

## 1. Intenção

O LPPS3 ("Launcher Proprietária de PS3") é um **modo console** para o Xiaomi Mi 9T Pro do Lucas. Ao abrir o app, o celular vira uma launcher em tela cheia, com interface **inspirada** na barra em cruz do PS3: categorias na horizontal e itens na vertical. Tudo se controla só com o gamepad.

A launcher **não emula nada**. Ela organiza as ROMs do usuário e abre emuladores externos (RetroArch, PPSSPP, DuckStation etc.) já com o jogo certo. Ao sair do emulador, a launcher volta focada no mesmo jogo.

O app é de **uso pessoal**: não vai para a Play Store. Por isso o nome LPPS3 fica, mesmo contendo "PS3". Nenhum outro asset, som, fonte ou logo é da Sony.

## 2. Objetivos

1. Navegação 100% por controle: Bluetooth (DualShock 4, DualSense, Xbox One/Series, 8BitDo, genéricos) e USB-C/OTG (XInput e HID).
2. Interface fluida a 60/90 fps no Snapdragon 855 / Adreno 640.
3. Biblioteca de jogos escaneada das pastas do usuário, com capas automáticas.
4. Abrir cada sistema, do NES ao PSP, no emulador escolhido, por sistema ou por jogo.
5. Funcionar como app comum e, opcionalmente, como launcher padrão (Home).
6. Abrir em menos de 1 segundo.

## 3. Não-objetivos

- Emular qualquer sistema.
- Incluir ROMs ou BIOS.
- Publicar na Play Store ou dar suporte a outros aparelhos além do básico (o app roda em qualquer Android 10+, mas só o Mi 9T Pro é otimizado e testado).
- Navegador de arquivos genérico, loja, rede social ou conquistas.

## 4. Anti-objetivos (fracasso mesmo que funcione)

- Precisar tocar na tela para qualquer ação comum quando há controle conectado.
- Travadas visíveis na navegação ou na animação de fundo.
- Usar assets, sons, fontes ou logos da Sony.
- O emulador abrir sem o jogo (cair no menu dele) por erro de Intent ou permissão.
- Perder a biblioteca ou as configurações por falta de backup.

## 5. Restrições

| Item | Valor |
|---|---|
| Aparelho | Mi 9T Pro: Snapdragon 855, Adreno 640, 6/8 GB RAM, AMOLED 2340x1080, sem notch |
| Sistema | Android 10/11, MIUI 12 |
| minSdk / targetSdk / compileSdk | 29 / 35 / 35 |
| Linguagem | Kotlin |
| UI | Jetpack Compose (Material 3 só como base, visual próprio) |
| Arquitetura | MVVM + Clean Architecture, Hilt |
| Dados | Room (biblioteca), DataStore (configurações) |
| Assíncrono | Coroutines / Flow |
| Imagens | Coil |
| Trabalho em segundo plano | WorkManager |
| Idioma | PT-BR padrão |
| Build | Gradle Kotlin DSL, version catalog, Android SDK no ambiente cloud + GitHub Actions |

**Restrições da MIUI:** otimização de bateria, autostart, sobreposição e "abrir janelas em segundo plano" podem impedir a volta para a launcher ou a abertura do emulador. Um assistente leva o usuário a cada tela de configuração.

## 6. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **A. Compose multimódulo, como especificado** (escolhida) | Segue a stack pedida; módulos isolam controle, biblioteca, emuladores e configurações; fácil de testar | Mais arquivos e configuração inicial |
| B. Módulo único, dividir depois | Começo mais rápido | Contraria o pedido; refatoração grande depois |
| C. Views clássicas + RecyclerView | Menos dependências | Contraria o pedido; animações e shader mais trabalhosos |

A stack e a ordem de construção já foram decididas pelo usuário, então só a abordagem A faz sentido.

## 7. Decisões tomadas

**Do usuário:**
- Nome: LPPS3. Uso pessoal.
- Stack e módulos: `app`, `core-ui`, `core-input`, `feature-library`, `feature-emulators`, `feature-settings`.
- Ordem: arquitetura + controles → UI → emuladores (biblioteca e configurações entram onde forem necessárias).
- Perguntar antes de mudar o escopo.

- **Modo Home e outros apps:** não há categoria de apps. Quando o LPPS3 é a tela inicial, **"Sair" desliga o modo console e abre a launcher da MIUI** (`com.miui.home`; se não existir, o seletor de tela inicial do Android).
- **Aparelho:** Android 11 (MIUI 12).
- **Controle:** por agora só um **BSP-D3**, que aparece no Android como "Wireless Controller" (nome usado pelos clones de DualShock 4). Outros controles da lista continuam suportados, mas só o BSP-D3 será testado à mão.
- **Tamanho da biblioteca:** indefinido. O design tem que aguentar de dezenas a milhares de jogos.
- **Pastas por sistema:** o usuário escolhe uma pasta raiz e a launcher cria nela `LPPS3/` com uma subpasta por sistema (`NES`, `SNES`, `GB`, `GBC`, `GBA`, `MegaDrive`, `MasterSystem`, `N64`, `NDS`, `PS1`, `PSP`, `BIOS`). A pasta define o sistema; a extensão só confirma (e decide quando o arquivo está fora delas). Nomes e lista de pastas vêm do `emulators.json`.
- **RetroArch do site** (`com.retroarch.aarch64`), com acesso a todos os arquivos. A versão da Play Store foi removida pelo usuário.
- **Cores do RetroArch:** nenhum app externo grava na pasta de cores do RetroArch. A launcher tem um **assistente do RetroArch**: lista os cores que faltam para os sistemas usados e abre o RetroArch para o usuário baixar em Atualizador Online → Baixar Núcleos.
- **Padrão de emuladores para Snapdragon 855 / 6 GB:** PS1 → DuckStation; PSP → PPSSPP; NDS → melonDS; N64 → Mupen64Plus FZ; NES, SNES, GB/GBC/GBA, Mega Drive/Master System → RetroArch.
- **Não lotar o armazenamento:** a launcher nunca copia ROMs; cache de capas limitado a 200 MB (apaga as mais antigas); dica para usar `.chd` (PS1) e `.cso` (PSP).

**Do Claude (o usuário pode corrigir):**
- O LPPS3 substitui o esqueleto antigo `launcher-game-mi9tpro/`, que é removido. O projeto fica em `lpps3/`.
- Trabalho na branch `lpps3`; a `main` só recebe o que o usuário aprovar.
- Cada etapa compila localmente (SDK instalado no ambiente) e no GitHub Actions.
- Capas: primeiro pelos thumbnails do libretro (grátis, por nome). ScreenScraper fica opcional, com a conta do usuário.
- RetroArch recebe o **caminho real** da ROM (convertido da pasta SAF na memória interna). Os demais emuladores recebem o URI do SAF com permissão de leitura.
- Baseline Profile fica para a última etapa (precisa de aparelho ou emulador para gerar). R8 ativado desde o início no build release.
- "Liberar memória" = a launcher solta o próprio cache (capas, bitmaps) e chama `trimMemory`; não fecha outros apps.
- "Não Perturbe" exige a permissão de acesso à política de notificações; o assistente leva até ela. Sem permissão, a launcher só sugere.
- **Assinatura do APK:** uma chave fixa do projeto (`lpps3/keystore/lpps3-debug.jks`, versionada no repositório) assina debug e release, local e no CI. Assim cada APK novo instala por cima do anterior sem apagar a biblioteca. Como o app é só pessoal, guardar a chave no repositório é aceitável; se um dia for publicado, troca-se por uma chave em segredo do GitHub.
- **Backup:** exportação/restauração manual (JSON via SAF) **e** Android Auto Backup ligado para o banco e o DataStore, sem trabalho extra em segundo plano.

## 8. Arquitetura

### 8.1 Módulos

```
lpps3/
├── app                  # Activity única, navegação, Hilt app, boot, modo console/Home
├── core-ui              # tema, cores, fundo em ondas (AGSL + Canvas), componentes XMB, sons
├── core-input           # gamepads: detecção, leitura, zona morta, remapeamento, ícones de botões
├── feature-library      # Room, scanner de ROMs, capas, favoritos/recentes/tempo jogado
├── feature-emulators    # JSON de emuladores, detecção, montagem de Intents, abertura
└── feature-settings     # DataStore, telas de configuração, assistente MIUI, backup
```

Dependências: `app` → todos; `feature-*` → `core-ui`, `core-input`; `feature-emulators` → modelo de domínio de `feature-library` (via interface, sem depender de Room).

Cada módulo de feature segue: `data` (repositórios, fontes), `domain` (modelos, casos de uso), `ui` (ViewModel + Composables).

### 8.2 Sistema de entrada (prioridade máxima)

- `GamepadManager` (singleton Hilt) registra `InputManager.InputDeviceListener` e publica `StateFlow<List<Gamepad>>`. Conectar/desconectar gera evento para um aviso na tela.
- A `MainActivity` intercepta `dispatchKeyEvent` e `dispatchGenericMotionEvent` e entrega ao `InputRouter`.
- `InputRouter` traduz eventos crus em **ações** da launcher: `Up, Down, Left, Right, Confirm, Back, Options, Search, PrevCategory, NextCategory`. A UI só conhece ações.
- Analógico e D-pad em HAT (`AXIS_HAT_X/Y`) viram direções, com zona morta configurável e repetição ao segurar (atraso inicial + intervalo).
- Gatilhos (`AXIS_LTRIGGER/RTRIGGER/BRAKE/GAS`) normalizados.
- **Família do controle** (Xbox / PlayStation / Nintendo-like / genérico) detectada por vendorId/productId e nome. Define os ícones de botões na tela e a troca A/B no layout Nintendo.
- **Remapeamento:** tela que pede "aperte o botão para Confirmar" etc. Perfil salvo por `descriptor` do dispositivo no DataStore.
- **Toque** continua funcionando quando não há controle.
- **BSP-D3 primeiro.** Clones de DualShock 4 costumam mandar códigos de botão trocados (ex.: gatilhos como botões, Select/Start em códigos fora do padrão). Por isso a etapa 2 entrega uma **tela de teste de controle** que mostra o código cru de cada botão e eixo. Com ela, o mapeamento padrão do "Wireless Controller" é ajustado ao BSP-D3 real, e o remapeamento cobre o resto. O nome "Wireless Controller" ou o vendorId da Sony definem ícones no estilo PlayStation.

### 8.3 Interface

- **Fundo:** ondas fluidas. Android 13+: `RuntimeShader` (AGSL). Android 10/11 (o caso do Mi 9T Pro): Canvas com caminhos senoidais em camadas, animados por `withFrameNanos`, desenhados em `graphicsLayer`. Cor pela hora do dia ou escolhida pelo usuário.
- **Barra de categorias** horizontal: Jogos, Sistemas, Favoritos, Recentes, Configurações, Sair.
- **Lista vertical** (`LazyColumn`) com ícone, nome e capa; item focado com zoom e brilho via `graphicsLayer` (sem recomposição a cada frame).
- **Fundo do jogo focado:** capa em blur (`Modifier.blur` no Android 12+; no 10/11, bitmap reduzido e escalado com filtro).
- **Barra de status própria:** relógio, bateria, ícone do controle conectado.
- **Sons** curtos e originais, gerados para o projeto, tocados com `SoundPool`.
- **Boot** curto (menos de 1,5 s), com logo próprio do LPPS3, que pode ser desligado.
- Tela cheia imersiva (barras escondidas). `preferredDisplayModeId` no modo de maior taxa disponível.

### 8.4 Emuladores

- `emulators.json` empacotado nos assets e copiado para o armazenamento do app na primeira execução; o usuário pode editar ou importar outro. Para cada sistema: extensões, lista de emuladores com `package`, `activity`, `action`, tipo de dado (caminho ou URI), extras e core do RetroArch.
- Detecção dos instalados via `PackageManager` (com `<queries>` no manifesto). Faltantes mostram "instalar" (link da Play Store ou F-Droid/GitHub).
- Escolha por sistema e por jogo (por jogo sobrepõe).
- **RetroArch:** `ROM` (caminho), `LIBRETRO` (caminho do core), `CONFIGFILE`. **PPSSPP, DuckStation, melonDS etc.:** `ACTION_VIEW` com URI do SAF + `FLAG_GRANT_READ_URI_PERMISSION`.
- Antes de abrir: salvar o jogo focado, soltar cache, modo imersivo. Ao voltar (`onResume`), restaurar o foco.
- **RetroArch no Android 11:** a versão do site (`com.retroarch.aarch64`) com "acesso a todos os arquivos" lê a ROM pelo caminho real. É a versão do usuário. Se o acesso não estiver liberado, a launcher avisa e mostra como liberar, em vez de abrir o emulador sem o jogo. O caminho dos cores (`/data/data/com.retroarch.aarch64/cores/`) fica no JSON.

### 8.5 Biblioteca

- Pastas escolhidas por SAF (`OpenDocumentTree`), com permissão persistida.
- Scanner por extensão: `.nes`, `.sfc/.smc`, `.gb/.gbc/.gba`, `.md/.gen/.sms`, `.n64/.z64/.v64`, `.cue/.chd/.pbp/.m3u` (PS1), `.nds`, `.iso/.cso` (PSP), mais `.zip/.7z` (sistema pela pasta ou pelo nome do arquivo dentro).
- `.m3u` agrupa discos; os `.cue` referenciados não aparecem soltos. Duplicatas por nome normalizado + tamanho.
- Capas: libretro thumbnails por nome (`Named_Boxarts`), cache em disco via Coil; capa manual escolhida pelo usuário.
- Favoritos, recentes, tempo jogado (medido entre abrir o emulador e voltar), busca e filtros.
- Reescaneamento periódico e manual com WorkManager.
- **Escala (biblioteca de tamanho indefinido):** Room com índices em sistema, nome normalizado, favorito e último acesso; listas via Paging 3 + `LazyColumn`; scanner em lotes, incremental (só arquivos novos ou alterados, por caminho + tamanho + data); "Jogos" agrupa por sistema e tem letra rápida (pular por inicial); capas baixadas sob demanda, no máximo 4 em paralelo.

### 8.6 Configurações

Tema/cor, sons, idioma (PT-BR padrão), pastas de ROMs, emulador padrão por sistema, perfis de controle, zona morta, launcher padrão (abre a tela de apps padrão), assistente MIUI, backup/restauração (JSON com configurações + biblioteca, salvo via SAF).

## 9. Etapas de entrega

1. **Fundação:** projeto multimódulo, version catalog, Hilt, tema base, Activity em tela cheia, CI.
2. **Controles:** `core-input` completo + tela de teste de controle (mostra botões e eixos em tempo real) + remapeamento.
3. **UI estilo XMB:** fundo em ondas, barra de categorias, lista, foco, status, sons, boot — com dados de exemplo.
4. **Biblioteca:** SAF, scanner, Room, capas, favoritos/recentes.
5. **Emuladores:** JSON, detecção, Intents, volta ao jogo focado, tempo jogado.
6. **Configurações e MIUI:** telas, assistente, launcher padrão, backup.
7. **Desempenho e entrega:** R8, Baseline Profile, testes, instruções de instalação no Mi 9T Pro.

Cada etapa termina compilando e com o APK disponível. O usuário testa no aparelho entre as etapas.

## 10. Testes

- **Unitários (JVM):** `InputRouter` (zona morta, repetição, mapeamento), detecção de família do controle, scanner de extensões e `.m3u`, montagem de Intents a partir do JSON, conversão SAF → caminho real.
- **Manuais no Mi 9T Pro** (lista entregue no fim): navegação 100% por controle; conectar/desconectar BT e USB; abrir cada emulador com uma ROM de cada sistema; voltar ao jogo focado; MIUI com e sem as permissões.

## 11. Em aberto para o construtor

- Valores exatos de animação (durações, curvas) e paleta, seguindo as skills de design.
- Lista exata de vendorId/productId para cada família de controle.
- Extras exatos de Intent de cada emulador (verificar na documentação de cada um na etapa 5).
