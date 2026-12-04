/* ============================================================
   Plantas versus Brasil — FALAS DO SAMULOUCO
   As falas da versão 1.0 ficam exatamente como eram (há um teste
   que confere). As novas vêm depois delas.
   ============================================================ */
(function (raiz) {
  'use strict';
  var FALAS = {
    1: [
      { texto: 'Ô vizinho! Eu sou o SamuLouco! Louco porque comi cuscuz com açaí e vi o Curupira andando de ré!' },
      { texto: 'Planta esse Açaí Atirador aí que eles tão vindo!', mostrar: 'acai' },
      { texto: 'Clica na semente lá em cima e depois na grama. E cata os solzinhos que caem do céu, que planta não cresce de graça não!' }
    ],
    2: [
      { texto: 'Toma esse Ipê-Amarelo! Ele faz solzinho.', mostrar: 'ipe' },
      { texto: 'E fica esperto que o Saci pula planta igual eu pulo cerca do vizinho!' },
      { texto: 'Agora são três caminhos, viu? Planta uns Ipês lá atrás primeiro pra fazer um pé-de-meia de solzinho.' },
      // novas (atualização 2)
      { texto: 'Ah, e toma esse Inhame! Enterra ele, espera brotar uns 15 segundinhos e... BUM! Inhame é força, vizinho!', mostrar: 'inhame' }
    ],
    3: [
      { texto: 'Vixe, olha a turma da cachaça chegando!' },
      { texto: 'Toma esse Boldo: cura até ressaca de Réveillon!', mostrar: 'boldo' },
      { texto: 'Bêbado que passa perto dele fica sóbrio na hora e para de ziguezaguear.' },
      { texto: 'E se a coisa apertar, joga a Jaca-Bomba!', mostrar: 'jaca' },
      // novas (atualização 2)
      { texto: 'Leva também essa Abóbora Moranga! Ela é que nem minha sogra: senta na frente da porta e ninguém passa.', mostrar: 'abobora' }
    ],
    final: [
      { texto: 'VOCÊ SALVOU O JARDIM!' },
      { texto: 'Agora me dá licença que vou fazer um cuscuz de comemoração!' }
    ],
    // ---------- novas (atualização 2 e Capítulo 1 completo) ----------
    4: [
      { texto: 'Ô vizinho, é Carnaval! Os Papangus tão chegando mascarados! Minha mãe dizia: desconfia de quem chega fantasiado no seu quintal!' },
      { texto: 'Mascarado só dá pra acertar de pertinho, viu? Mas uma explosão arranca a máscara na hora!' },
      { texto: 'A partir de agora são cinco caminhos e você escolhe as sementes antes de começar. Escolhe direitinho, hein!' }
    ],
    5: [
      { texto: 'O Romãozinho tá vindo! Esse moleque já quebrou minha telha, minha janela e minha cuscuzeira reserva!' },
      { texto: 'Ele para longe e joga pedra na planta mais perto da casa. A pedra passa por cima da Abóbora, então não se iluda!' }
    ],
    6: [
      { texto: 'Vixe, olha o disco voador! É o ET de Varginha! Eu sabia! Ele veio buscar a receita do meu cuscuz!' },
      { texto: 'Esconde as plantas! O Homem do Saco tá chegando! Ele enfia a primeira planta que vê no saco e sai correndo!' },
      { texto: 'Se derrubar ele antes de sumir, a planta volta pro lugar. Ele levou meu chinelo em 1998 e nunca devolveu!' }
    ],
    7: [
      { texto: 'Ê boi! Ê boi! O Boi-Bumbá cai e levanta de novo, vizinho! Igual eu na festa de São João!' },
      { texto: 'Pra ele ficar no chão de vez, só com explosão. Guarda uma Jaca pra esse boi!' }
    ],
    8: [
      { texto: 'Olha o Quibungo! Ele tem uma boca nas costas, vizinho! Imagina o tamanho do bocejo!' },
      { texto: 'Ele vira de costas e engole planta inteirinha! Só a Abóbora ele não consegue... e é o único que amassa Mandacaru.' }
    ],
    9: [
      { texto: 'Sol de Meio-Dia, vizinho! Tá caindo solzinho que nem manga madura do pé... e TODAS as lendas resolveram aparecer de uma vez!' },
      { texto: 'Vem dois Porta-Bandeiras abrindo o desfile e a turma toda atrás. Cata solzinho e planta ligeiro!' }
    ],
    10: [
      { texto: 'Ventou! Ventou! É o Saci do Redemoinho! Segura a cuscuzeira que lá vem ele!' },
      { texto: 'Ele pula de caminho, troca as plantas de lugar e chama os Sacis pequenos. Ele vem depois da primeira turma, segura as pontas!' }
    ],
    chefe: [
      { texto: 'OLHA ELE AÍ! Que redemoinho, vizinho! Taca tudo nesse Saci antes que ele leve meu chapéu!' }
    ],
    arraialLiberado: [
      { texto: 'E tem mais: liberei o Modo Arraial! Ondas sem fim na quermesse e o Saci do Redemoinho voltando de dez em dez ondas.' },
      { texto: 'Quem aguentar mais ondas ganha meu respeito eterno e um pedaço do cuscuz. Pequeno.' }
    ],
    capitulo2: [
      { texto: 'Ô vizinho, de noite é outra história... ainda não tô pronto pra isso não!' }
    ],
    capitulo3: [
      { texto: 'Beira do rio? Eu nem sei nadar direito, vizinho! Deixa eu treinar na bacia primeiro.' }
    ],
    capitulo4: [
      { texto: 'A Floresta Amazônica é grande demais pro meu chinelo! Primeiro a gente cuida do quintal.' }
    ],
    arraial: [
      { texto: 'Bem-vindo ao Arraial do SamuLouco! Aqui as lendas não param de chegar. Anarriê!' },
      { texto: 'Escolhe sete sementes, cata muito solzinho e vê até que onda você aguenta!' }
    ]
  };
  raiz.Falas = FALAS;
  if (typeof module !== 'undefined' && module.exports) module.exports = FALAS;
})(typeof window !== 'undefined' ? window : this);
