# Anime War Legacy

Jogo para Android (WebView, funciona offline). App: `com.lucas.animewarlegacy`.

- Jogo: `www/index.html` (abre direto no navegador do PC ou do celular)
**Tower Defense** em pixel art chibi, visão de cima (3/4). Desde a 0.3 (a 0.1/0.2 era um jogo de luta;
o save antigo é migrado sozinho).

- Código em módulos comentados (`www/js/`):
  - `td.js` — motor do tower defense (waves, inimigos, unidades, AoE, alvo, evolução, venda, farms, ¥, base)
  - `especiais.js` — especiais (genéricos e únicos com cut-in) e efeitos dos ataques
  - `mapas.js` — os 8 mapas (caminhos, vagas, decoração e base de cada tema)
  - `sprites.js` — personagens chibi (placeholder detalhado ou `spritesheet` PNG)
  - `dados.js` — balanceamento: raridades, limites, traits, waves, recompensas, loja, missões
  - `personagens.js` — atributos finais (nível × trait × evolução)
  - `progresso.js` — summon, feed, fuse, Máquina de Traits, loja, missões, história, Legend Stage
  - `save.js` — save no aparelho (com migração), `telas.js` — telas e HUD, `cenas.js` — intro e summon
- Personagens estilo MUGEN: uma pasta por personagem em `www/personagens/<id>/personagem.json`
  (raridade, anime, `atributos` {dano, alcance, recarga, custo}, `aoe` {tipo: circulo/cone/reta, raio/angulo/largura},
  `evolucoes`, `farm`/`renda`, `especial` {nome, tipo, aoe, poder, recarga, cores} e, opcionalmente,
  `spritesheet` e `retrato` PNG — o formato está no começo de `sprites.js`).
  `tipo`: `terrestre` (vagas do chão, só acerta inimigos do chão), `aereo` (só nas colinas, acerta voadores) ou `hibrido` (qualquer vaga, acerta tudo).
  Personagens SECRETOS: crie a pasta com `"raridade": "secreto"` e eles passam a cair no Legend Stage
  (com `"banner": true` ficam só no banner próprio — ver `AWL.BANNERS` em `dados.js`).
- Títulos (perfil) em `AWL.TITULOS` (`dados.js`): caem nas vitórias do Legend Stage.
  Depois de criar/editar uma pasta, rode `node anime-war-legacy/ferramentas/gerar_lista.js` (o build já roda)
- APKs: `releases/AnimeWarLegacy_<versão>.apk`
- Atualizar: aumente `versionCode`/`versionName` em `android/versao.json` e rode
  `python3 anime-war-legacy/android/build_apk.py --chave AnimeWarLegacy_chave_assinatura.md`

A chave de assinatura **não** fica no repositório (ele é público). O script só aceita a chave
cujo certificado bate com `android/certificado-sha256.txt`, para toda versão instalar por cima da anterior
sem perder o progresso (`localStorage['anime-war-legacy:progresso']`).
