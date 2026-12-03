# Plantas versus Brasil

Jogo de defesa de jardim para navegador: plantas brasileiras contra as lendas do folclore.
São 3 fases, com o gramado ainda incompleto: a fase 1 tem 1 caminho com grama e as fases 2 e 3 têm 3.

## Como jogar

Abra o `index.html` direto no navegador. Ele traz tudo dentro (HTML, CSS e JS) e só busca as fontes no Google Fonts. Sem internet, ele usa fontes do sistema.

- Toque numa semente na barra de cima e depois na grama para plantar. A **pá** arranca plantas.
- Toque nos solzinhos para coletar (25 cada).
- Teclado: `1`–`4` escolhem a semente, `Esc`/`P` pausam, `M` liga e desliga o som. Botão direito cancela a seleção.
- As fases liberadas ficam salvas no `localStorage`. Sem ele (aba anônima bloqueada etc.), o jogo funciona do mesmo jeito, só não guarda o progresso.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | O jogo pronto, gerado pelo `build.js`. É o único arquivo necessário para jogar. |
| `src/logica.js` | Regras, estado e ondas, sem DOM. Vai para o `<script id="logica">`. |
| `src/jogo.js` | Desenho em canvas, telas, entrada (mouse/toque), sons Web Audio. Vai para o `<script id="jogo">`. |
| `src/pagina.html` | Esqueleto da página (CSS, canvas). |
| `test/logica.test.js` | Testes da lógica com `node:test`, rodando o código de dentro do `index.html`. |

Depois de mudar algo em `src/`:

```bash
node build.js
```

```bash
node --test
```

Um teste confere que o `index.html` está em dia com `src/logica.js`. Outro coloca um "jogador robô" para jogar as três fases com várias sementes aleatórias e vencer, para garantir que o balanceamento continua jogável.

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
