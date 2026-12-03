# SoccerDraft 27

Jogo de futebol (Draft, Manager, Carreira, Amistoso e Arena) em HTML/JS dentro de um app Capacitor para Android.

- `www/`: o jogo (é o `assets/public` do APK). O motor da partida está em `www/js/campo.js`.
- `base/SoccerDraft27_Beta_10.2.apk`: APK base. O app nativo (Capacitor) é reaproveitado dele.
- `releases/`: APKs prontos de cada versão.
- `build_apk.py`: gera o APK de uma nova versão.

## Versões são ATUALIZAÇÕES

Quem já tem o jogo não pode perder o progresso. Toda versão nova:

- mantém o pacote `com.lucas.soccerdraft27`;
- é assinada com a **mesma chave** da Beta 7.2 em diante (a chave **não** fica no repositório);
- sobe o `versionCode` (Beta 10.2 = 24, Beta 10.3 = 25, Beta 11.0 = 26, Beta 11.1 = 27, Beta 11.2 = 28, Beta 11.3 = 29, Beta 12.0 = 30, Beta 12.1 = 31, Beta 12.2 = 32, Beta 12.3 = 33, Beta 13.0 = 34 (saiu com o nome 12.4), Beta 13.1 = 36 (o 35 saiu como 12.5), Beta 13.2 = 37, Beta 13.3 = 38, Beta 14.0 = 39, Beta 14.1 = 40, Beta 14.2 = 41, Beta 14.3 = 42, Beta 15.0 = 43, ...);
- não renomeia nem apaga os saves do aparelho (chaves `sd27_*` no armazenamento do WebView). Se o formato de um
  save mudar, o dado antigo é convertido para o novo.

A numeração segue: 10.3, 11.0, 11.1, 11.2, 11.3, 12.0, 12.1, 12.2, 12.3, 13.0, 13.1, 13.2, 13.3, 14.0, ...

## Gerar o APK

```bash
openssl pkcs8 -topk8 -nocrypt -in chave.pem -outform DER -out chave.pk8
python3 build_apk.py --code 25 --name "Beta 10.3" --key chave.pk8 --cert cert.pem --out SoccerDraft27_Beta_10.3.apk
```

Antes, atualize `VERSAO` em `www/js/jogo.js` e as Novidades em `www/js/recursos.js`.

## Mundo (12.0)

Países, ligas, copas, clubes e prêmios do Manager e da Carreira ficam em `www/dados/mundo.json`.
Ele é gerado por `tools/gerar_mundo.py` a partir de `tools/clubes_fonte.json` (a coluna de inspiração fica só na fonte e não vai para o jogo):

    python3 tools/gerar_mundo.py

## Ícone (13.1)

Os PNGs do ícone ficam em `icone/res/` (mesmos nomes dos arquivos `res/` do APK base) e o build troca automaticamente. A arte está em `icone/icone4.svg` (ícone comum e redondo) e `icone/icone4_fg.svg` (frente do ícone adaptável, com o conteúdo na zona segura). `icone/icone_512.png` serve para a Play Store.

## Controles nativos (14.2)

Ver `nativo/LEIAME.md`: a `PadAtividade` (Java) entrega os controles físicos ao jogo; o build adiciona `nativo/classes2.dex` e troca a Activity de entrada no manifest.

## Animação dos bonecos (14.3)

Cada pose do corpo é desenhada uma vez num canvas e guardada (`M.spr`, chave `corpo|tamanho|pose`). Em `campo.js`:
- `drawJogador` desenha a pose exata enquanto houver tempo no quadro (`M.sprOrc`, em ms, calculado da folga real do quadro);
  sem tempo, `vizinha()` devolve a pose pronta mais próxima no ciclo (a 1–2 poses ela é usada sem gastar o orçamento);
- `aquecer()` roda em todo quadro e pré-desenha do grosso para o fino (1 pose a cada 12, 6, 3, 2, 1 de cada passada),
  cabeças primeiro; se tudo não cabe em `M.sprCap`, passa para uma pose sim, outra não (`M.passo = 2`).

## Robustez (15.0)

- `PadAtividade` escuta o `InputManager`: controle removido → `padNativo('x')` (zera e desconecta); app em pausa → `padNativo('r')`.
- `recursos.js`: tocar na tela desarma o controle até botões soltos e analógico no centro (`padArmado`).
- `blindaModo()` envolve `entrarManager/Carreira/Amistoso/Arena`: limpa `#mgr` antes e mostra aviso em caso de erro;
  erros ficam em `localStorage.sd27_erros` (Opções → Erros recentes).
- Narração só em texto (`opts.narra`: 'texto' ou 'off'; o antigo 'voz' vale como texto).
