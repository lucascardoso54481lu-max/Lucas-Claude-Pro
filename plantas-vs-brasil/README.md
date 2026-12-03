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
