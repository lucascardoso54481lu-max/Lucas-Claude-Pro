# Versão Windows (.exe)

Electron portátil (um único .exe, não precisa instalar).

Gerar (Linux ou Windows, Node 18+):

```bash
cd windows && npm i -D electron@33 electron-builder@25
rm -rf www && cp -r ../www www && cp ../android/icone-512.png icon.png
npx electron-builder --win portable --x64
```

Sai em `windows/dist/AnimeWarLegacy_<versão>.exe`. Atualize `version` no package.json junto com `android/versao.json`.
Teclas: 1–6 escolhem a unidade na partida, F11 tela cheia, Esc pausa.
