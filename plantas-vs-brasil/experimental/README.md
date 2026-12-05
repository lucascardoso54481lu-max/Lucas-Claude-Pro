# Arte Nova — amostra experimental (etapa 1)

Amostra da nova identidade visual de Plantas versus Brasil: desenho feito à mão,
nanquim, guache e papel. A direção foi aprovada e já está no jogo desde a versão
2.6: `arte.js` e `personagens.js` agora moram em `../src/` e são usados pelos dois.
A amostra continua aqui como vitrine e não mexe nos saves.

## Como ver

- No computador, abra `experimental/arte-nova.html` no navegador. É um arquivo
  só, com as fontes dentro, e funciona sem internet.
- Atalhos pelo endereço: `#jogo`, `#galeria`, `#escolha` e `#antes`.
- No celular, instale `PlantasVsBrasil_ArteNova_teste.apk`. É um aplicativo
  separado, chamado "Arte Nova (teste)" (`com.lucas.plantasvsbrasil.artenova`),
  que fica ao lado do jogo e não toca no progresso salvo.

## O que tem na amostra

| Tela | O que mostra |
|---|---|
| Título | placa de madeira pendurada em cipós, botões de tábua, carimbo, cena animada (o Açaí atira, o Saci pula o caroço e ri) |
| Sementes | pacotinhos de semente no lugar das cartas, caixote de feira, folha de caderno com fita crepe, polaroides das lendas |
| Partida | quintal pintado, HUD artesanal (prato de barro do sol, cipó com bandeirinhas nas ondas, pá, moeda de pausa), falas em balão de papel, pausa, vitória e derrota |
| Galeria | 8 personagens com 6 animações cada: parado, ataque, golpe, andar, vitória e derrota, e um botão para ligar e desligar o traço vivo |
| O que muda | as decisões artísticas, resumidas |

Os personagens da amostra são 4 plantas e 4 lendas:

- **Plantas:** Açaí Atirador (ofensivo), Ipê-Amarelo (suporte), Abóbora Moranga
  (defensiva, sem óculos e com olhos iguais aos do Ipê) e Jaca-Bomba (explosiva).
- **Lendas:** Saci, Curupira, Boitatá e a chefona Cuca.

## Arquivos

| Arquivo | Papel |
|---|---|
| `../src/arte.js` | ferramentas do desenho à mão: traço que "ferve", sombra em meia-lua, pincelada, grão, papel, olhos, letreiros |
| `../src/personagens.js` | os 8 personagens e o solzinho |
| `src/cenario.js` | o Jardim de Dia e o fundo do título, pintados uma vez só |
| `src/interface.js` | madeira, papel, pacotinho, caixote, cipó de progresso, ícones, balão, faixa, bandeirinhas |
| `src/demo.js` | telas, partida curta, galeria e cache de desenhos |
| `build.js` | junta tudo em `arte-nova.html` (`node experimental/build.js`) |
| `fontes/` | Chewy (Apache 2.0) e Patrick Hand (OFL 1.1), com as licenças |

O APK de teste é gerado com:

```bash
python3 android/build_apk.py --experimental --chave <arquivo da chave>
```

## Desempenho

Cada personagem é redesenhado 12 vezes por segundo, "em dois", como no desenho
animado feito à mão. Nos outros quadros só se move o desenho pronto, e
personagens iguais no mesmo quadro usam o mesmo desenho. O que não se mexe
fica guardado: o cenário, a parede da galeria e o fundo das sementes.

Medido no navegador sem placa de vídeo deste ambiente, contando o tempo da
placa de vídeo, a partida com 20 plantas e 10 lendas fica em torno de 12 ms por
quadro. O título e a galeria ficam em cerca de 11 ms, e as sementes em 8 ms.
O número de verdade é o do celular.
