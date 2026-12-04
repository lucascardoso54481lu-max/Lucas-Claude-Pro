# Plantas versus Brasil

Jogo de defesa de jardim para navegador: plantas brasileiras contra as lendas do folclore.

- **4 capítulos**: só o **Capítulo 1, Jardim de Dia**, é jogável. Jardim de Noite, Beira do Rio e Floresta Amazônica aparecem com cadeado e "Em breve" (o SamuLouco comenta quando você toca neles).
- **10 fases** no Capítulo 1: 1 caminho de grama na fase 1, 3 nas fases 2 e 3 e 5 a partir da fase 4. Cada fase dá um prêmio (planta nova, +1 espaço no time, troféu de prata, placa "Cuidado com o Saci" e troféu de ouro).
- **10 plantas**: Açaí Atirador, Ipê-Amarelo, Inhame, Jaca-Bomba, Boldo, Abóbora Moranga, Caju Repetidor, Maracujá Calmante, Mandacaru e Pimenta Malagueta.
- **12 lendas** no Capítulo 1: Curupira, Saci, Porta-Bandeira, Bêbado, Chibamba, Papangu, Romãozinho, Homem do Saco, ET de Varginha, Boi-Bumbá, Quibungo e o chefão Saci do Redemoinho (fase 10). Mula, Boitatá, Cuca, Iara, Lobisomem e Mapinguari estão no registro para os próximos capítulos.
- **Ondas**: a onda 1 manda uma lenda por vez; depois as ondas vêm por tempo, cada vez mais apertadas, e as ondas grandes chegam com a Porta-Bandeira na frente ("Lá vem a turma!").
- **Modo Arraial** (liberado ao vencer a fase 10): ondas sem fim numa quermesse de fim de tarde, com o Saci do Redemoinho a cada 10 ondas. O recorde fica salvo.
- **Almanaque do Folclore**: ficha de cada planta e lenda já encontrada, com o modelo animado.

## Como jogar

Abra o `index.html` direto no navegador. Ele traz tudo dentro (HTML, CSS e JS) e só busca as fontes no Google Fonts. Sem internet, ele usa fontes do sistema.

- Jogar → escolha o capítulo → escolha a fase no mapa.
- Toque numa semente na barra de cima e depois na grama para plantar. A **pá** arranca plantas.
- Toque nos solzinhos para coletar (50 cada).
- Nas fases 1 a 3 o time é montado sozinho. A partir da fase 4, e no Arraial, abre a tela de escolha do time, que mostra as lendas da fase e avisa (sem impedir) quando há Quibungo ou chefão e nenhuma planta explosiva no time.
- O time tem **6 espaços**; o prêmio da fase 7 dá o **7º espaço**. O Arraial sempre tem 7 (`limiteSementes` em `src/logic.js`).
- O botão **1x / 1.5x**, ao lado da pausa, acelera o jogo todo. A escolha fica salva. O som liga e desliga no menu de pausa.
- Teclado: `1`–`7` escolhem a semente, `V` troca a velocidade, `Esc`/`P` pausam, `M` liga e desliga o som, `F` mostra o contador de FPS (também abre com `#debug` no endereço). Botão direito cancela a seleção.
- O progresso (capítulos, fases, recorde do Arraial, lendas vistas, velocidade) fica salvo no `localStorage` em `plantas-vs-brasil:progresso`. Sem ele (aba anônima bloqueada etc.), o jogo funciona do mesmo jeito, só não guarda o progresso. Saves das versões anteriores são migrados.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | O jogo pronto, gerado pelo `build.js`. É o único arquivo necessário para jogar. |
| `src/logic.js` | Regras, estado e ondas, sem DOM. Registros `PLANTS`, `LEGENDS` e `CHAPTERS`, tabela `AJUSTE` de dificuldade por fase. Vai para o `<script id="logica">`. |
| `src/falas.js` | Todas as falas do SamuLouco. Vai para o `<script id="falas">`. |
| `src/jogo.js` | Desenho em canvas (uma função `drawX` por personagem), cache de sprites, telas, entrada (mouse/toque), sons Web Audio. Vai para o `<script id="jogo">`. |
| `src/pagina.html` | Esqueleto da página (CSS, canvas). |
| `test/especificacao.test.js` | Os 26 testes da especificação (Jaca, Inhame, Abóbora, folhas do Chibamba, Papangu, Boi-Bumbá, Quibungo, ondas, saves, falas, desempenho da lógica) e o teste de que o `index.html` está em dia. |
| `tools/balance.mjs` | Robô de equilíbrio: joga cada fase 20 vezes só com a lógica e confere a taxa de vitória. |

Depois de mudar algo em `src/`:

```bash
node build.js
```

```bash
node --test
```

```bash
node tools/balance.mjs
```

O robô usa a ordem de jogo da especificação (coleta o sol, Jaca em grupos ou no Quibungo/chefão, Ipês atrás, Abóbora na frente, atiradores no meio) e exige 95–100% de vitórias nas fases 1–3, 75–95% nas fases 4–8 e 55–85% nas fases 9–10. Se alguma fase sair da faixa, o comando termina com erro; ajuste a quantidade de lendas, os intervalos ou a vida em `AJUSTE` (os valores das plantas ficam fixos).

## Desempenho

- Cada pose das lendas e plantas (tipo + estado + estágio + quadro da animação, 10 quadros por segundo) é desenhada uma vez numa tela pequena e depois só copiada. O cache tem teto de memória (80 MB no computador, 56 MB no celular).
- O fundo da fase fica numa tela separada, desenhada uma vez.
- A lógica anda em passos fixos de 1/60 s com acumulador (o tempo de um quadro é limitado a 0,1 s) e pausa quando a aba some.
- Nitidez limitada a 2× no computador e 1,5× no celular; nada de `shadowBlur` ou `filter`; no máximo 150 partículas, com pool; um único buffer de ruído para os sons.

## APK para Android

O APK fica em `releases/PlantasVsBrasil_<versão>.apk`. O app (`com.lucas.plantasvsbrasil`, Android 7.0 ou mais novo) é uma tela cheia deitada com o jogo num WebView, com as fontes dentro do APK, então funciona sem internet. O botão "voltar" do celular pausa o jogo e volta para o mapa, para os capítulos e para o título. No título, ele fecha o app.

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
