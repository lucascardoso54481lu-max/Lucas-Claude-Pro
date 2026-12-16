# Versão Windows (aplicativo instalado, com atualização automática)

O jogo roda num aplicativo próprio (Electron) instalado em `%LOCALAPPDATA%\Programs\AnimeWarLegacy`,
com atalhos no Menu Iniciar e na Área de Trabalho. O progresso fica em `%APPDATA%\Anime War Legacy`
(a mesma pasta do .exe portátil antigo, então o save continua) e tem cópia em `progresso.json`.

Ao abrir (e a cada 30 min) o app lê `android/versao.json` deste ramo no GitHub; se o `versionCode` for maior,
aparece no jogo "Versão X disponível — Atualizar agora": ele baixa
`releases/AnimeWarLegacy_Instalador_<versão>.exe`, roda calado (`/S /ABRIR`) e reabre o jogo.

**Toda versão que muda `android/versao.json` precisa do instalador dela em `releases/` no mesmo push**,
e o nome do ramo (`claude/zen-newton-auzvdn`) não pode mudar, senão o aviso aponta para um arquivo que não existe.

Gerar (Linux, precisa de Node, NSIS/makensis e Pillow):

```bash
python3 windows/build_exe.py          # app Windows + instalador em releases/
python3 windows/build_exe.py --linux  # só para testar o app aqui (windows/dist/linux)
```

Segundo plano: o app não deixa o Chromium congelar a janela minimizada, e o jogo continua a partida por um relógio
próprio quando não vem quadro (Opções → Rodar em segundo plano). O som fica mudo enquanto a janela está escondida.

Teclas: 1–6 escolhem a unidade na partida, F11 (ou Alt+Enter) tela cheia, Esc pausa.
