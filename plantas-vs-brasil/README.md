# Plantas versus Brasil

Jogo de defesa de jardim para navegador: plantas brasileiras contra as lendas do folclore.

- **10 fases**: 1 caminho de grama na fase 1, 3 nas fases 2 e 3 e 5 a partir da fase 4. Cada fase traz uma lenda nova e dá um prêmio.
- **10 plantas**: Açaí Atirador, Ipê-Amarelo, Inhame, Jaca-Bomba, Boldo, Abóbora Moranga, Caju Repetidor, Maracujá Calmante, Mandacaru e Pimenta Malagueta.
- **10 lendas**: Curupira, Saci, Mula sem Cabeça, Bêbado, Boitatá, Iara, Lobisomem, Homem do Saco, Mapinguari e a chefona Cuca (fase 10).
- **Modo Arraial** (liberado ao vencer a fase 10): ondas sem fim na festa junina, com a Cuca a cada 10 ondas. O recorde fica salvo.
- **Almanaque do Folclore**: ficha de cada planta e lenda já encontrada, com o modelo animado.

## Como jogar

Abra o `index.html` direto no navegador. Ele traz tudo dentro (HTML, CSS e JS) e só busca as fontes no Google Fonts. Sem internet, ele usa fontes do sistema.

- Toque numa semente na barra de cima e depois na grama para plantar. A **pá** arranca plantas.
- Toque nos solzinhos para coletar (50 cada).
- Enquanto todas as suas plantas cabem no time, a fase começa direto com todas elas. Quando você tem mais plantas do que espaços (a partir da fase 4, e no Arraial), abre a tela de escolha do time: as cartas voam para a barra ao escolher e voltam ao tirar.
- O time é dividido por capítulos. O **capítulo 1** (as 10 fases) tem **6 espaços**. Os próximos capítulos vão dar mais espaços, até o máximo de **7 plantas** (`CAPITULOS` e `MAX_SEMENTES` em `src/logica.js`).
- O botão **1x / 1.5x**, ao lado da pausa, acelera o jogo todo. A escolha fica salva. O som liga e desliga no menu de pausa.
- Teclado: `1`–`7` escolhem a semente, `V` troca a velocidade, `Esc`/`P` pausam, `M` liga e desliga o som. Botão direito cancela a seleção.
- O progresso (fases, recorde do Arraial, lendas vistas, velocidade) fica salvo no `localStorage`. Sem ele (aba anônima bloqueada etc.), o jogo funciona do mesmo jeito, só não guarda o progresso. Saves da versão 1.0 continuam valendo.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | O jogo pronto, gerado pelo `build.js`. É o único arquivo necessário para jogar. |
| `src/logica.js` | Regras, estado e ondas, sem DOM. Vai para o `<script id="logica">`. |
| `src/falas.js` | Todas as falas do SamuLouco. Vai para o `<script id="falas">`. |
| `src/jogo.js` | Desenho em canvas (uma função `drawX` por personagem), telas, entrada (mouse/toque), sons Web Audio. Vai para o `<script id="jogo">`. |
| `src/pagina.html` | Esqueleto da página (CSS, canvas). |
| `test/logica.test.js` | Testes da versão 1.0 (ajustados para o solzinho de 50 e as fases novas). |
| `test/atualizacao2.test.js` | Testes da atualização 2: plantas e lendas novas, caminhos, escolha de sementes, prêmios, Arraial, falas antigas e o desenho do SamuLouco intactos. |

Depois de mudar algo em `src/`:

```bash
node build.js
```

```bash
node --test
```

Um teste confere que o `index.html` está em dia com `src/logica.js`. Outro coloca um "jogador robô" para jogar as dez fases em sequência (com até 3 tentativas por fase a partir da 4) e vencer, para garantir que o balanceamento continua jogável. Outro joga o Arraial até a onda 15.

## APK para Android

O APK fica em `releases/PlantasVsBrasil_<versão>.apk`. O app (`com.lucas.plantasvsbrasil`, Android 7.0 ou mais novo) é uma tela cheia deitada com o jogo num WebView, com as fontes dentro do APK, então funciona sem internet. O botão "voltar" do celular pausa o jogo e volta para o mapa e para o título. No título, ele fecha o app.

### Gerar uma atualização

1. Aumente `versionCode` (+1) e `versionName` em `android/versao.json`. O celular só aceita a atualização se o `versionCode` for maior que o da versão instalada.
2. Rode, com o arquivo da chave:

```bash
python3 android/build_apk.py --chave /caminho/PlantasVsBrasil_chave_assinatura.md
```

Ele usa só as build-tools do Android SDK (aapt2, d8, zipalign, apksigner) e mais `node`, `javac` e `openssl`, sem Gradle.

### Assinatura

- A chave **não fica no repositório**, porque ele é público. Ela fica no arquivo `PlantasVsBrasil_chave_assinatura.md`, que o dono do jogo guarda e envia na conversa quando quer gerar uma versão nova. O `.gitignore` bloqueia arquivos de chave.
- `android/certificado-sha256.txt` guarda a impressão digital do certificado. O `build_apk.py` se recusa a assinar com qualquer outra chave, porque um APK assim não instalaria por cima da versão atual e o jogador perderia o progresso.
- Certificado: `CN=Plantas versus Brasil, O=Lucas, C=BR`, RSA 4096, válido até 2056.

### Ícone

`node android/gerar_icones.js` desenha o ícone com a arte do jogo (`PVB.desenharIcone`) em `android/res/mipmap-*`.
