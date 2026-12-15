# Anime War Legacy

Jogo para Android (WebView, funciona offline). App: `com.lucas.animewarlegacy`.

- Jogo: `www/index.html` (abre direto no navegador do PC ou do celular)
- Código em módulos (`www/js/`): `luta.js` (engine e impacto), `especiais.js`, `ia.js`, `sprites.js`,
  `cenarios.js`, `progresso.js` (summon, feed, fuse, loja, missões), `telas.js`, `cenas.js` (intro e summon),
  `pagamento.js` (compra com dinheiro — simulada, pronta para integrar), `dados.js` (balanceamento)
- Personagens estilo MUGEN: uma pasta por personagem em `www/personagens/<id>/personagem.json`
  (raridade, anime, atributos, golpes com hitbox, especial e, opcionalmente, `spritesheet` PNG).
  Depois de criar/editar uma pasta, rode `node anime-war-legacy/ferramentas/gerar_lista.js` (o build já roda)
- APKs: `releases/AnimeWarLegacy_<versão>.apk`
- Atualizar: aumente `versionCode`/`versionName` em `android/versao.json` e rode
  `python3 anime-war-legacy/android/build_apk.py --chave AnimeWarLegacy_chave_assinatura.md`

A chave de assinatura **não** fica no repositório (ele é público). O script só aceita a chave
cujo certificado bate com `android/certificado-sha256.txt`, para toda versão instalar por cima da anterior
sem perder o progresso (`localStorage['anime-war-legacy:progresso']`).
