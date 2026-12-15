# Anime War Legacy

Jogo para Android (WebView, funciona offline). App: `com.lucas.animewarlegacy`.

- Jogo: `www/index.html`
- APKs: `releases/AnimeWarLegacy_<versão>.apk`
- Atualizar: aumente `versionCode`/`versionName` em `android/versao.json` e rode
  `python3 anime-war-legacy/android/build_apk.py --chave AnimeWarLegacy_chave_assinatura.md`

A chave de assinatura **não** fica no repositório (ele é público). O script só aceita a chave
cujo certificado bate com `android/certificado-sha256.txt`, para toda versão instalar por cima da anterior
sem perder o progresso (`localStorage['anime-war-legacy:progresso']`).
