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
    // ---------- novas (atualização 2) ----------
    4: [
      { texto: 'Vizinho, apaga a churrasqueira! Vem aí o Boitatá, a cobra de fogo que protege a mata e ilumina a noite!' },
      { texto: 'Planta que ele morde fica pegando fogo um tempão. Bota uma Abóbora na frente que abóbora não tem medo de churrasco!' },
      { texto: 'A partir de agora são cinco caminhos e você escolhe as sementes antes de começar. Escolhe direitinho, hein!' }
    ],
    5: [
      { texto: 'Tá ouvindo essa cantoria? É a Iara, a mãe-d\'água! Ela canta tão bonito que até planta larga o serviço pra escutar.' },
      { texto: 'Planta perto dela fica encantada e esquece de atirar. Eu tapei os ouvidos com cuscuz, recomendo!' }
    ],
    6: [
      { texto: 'Lua cheia, vizinho! Sabe o que isso quer dizer? Lobisomem! Chega de camisa social e sai de pelo e focinho.' },
      { texto: 'Quando apanha bastante ele uiva, vira lobo e corre que nem eu quando a vizinha cobra o fubá emprestado!' }
    ],
    7: [
      { texto: 'Esconde as plantas! O Homem do Saco tá chegando! Ele enfia a primeira planta que vê no saco e sai correndo!' },
      { texto: 'Se derrubar ele antes de sumir, a planta volta pro lugar. Ele levou meu chinelo em 1998 e nunca devolveu!' }
    ],
    8: [
      { texto: 'Vixe Maria, o chão tremeu! É o Mapinguari, o gigante peludo da Amazônia com a boca no umbigo!' },
      { texto: 'Ele esmaga planta com um tapão e é o único que derruba o Mandacaru. Taca tudo que tiver nesse bicho!' }
    ],
    9: [
      { texto: 'Hoje é Noite de São João! Tem quentão, pamonha, fogueira, quadrilha... e TODAS as lendas vieram pro arraial!' },
      { texto: 'De noite cai menos solzinho do céu, então planta Ipê-Amarelo que hoje o Ipê vale ouro!' }
    ],
    10: [
      { texto: 'Silêncio... tá sentindo esse cheiro de caldeirão? É a CUCA, vizinho! A chefona de todas as lendas!' },
      { texto: 'Ela joga caldeirão que faz planta dormir e chama Curupira pra ajudar. Ela vem depois da primeira turma, segura as pontas!' }
    ],
    cuca: [
      { texto: 'OLHA ELA AÍ! Nana nenê que a Cuca vem pegar... pegar NADA! Taca tudo nessa jacaroa!' }
    ],
    arraialLiberado: [
      { texto: 'E tem mais: liberei o Modo Arraial! Ondas sem fim, festa junina a noite toda e a Cuca voltando de dez em dez ondas.' },
      { texto: 'Quem aguentar mais ondas ganha meu respeito eterno e um pedaço do cuscuz. Pequeno.' }
    ],
    arraial: [
      { texto: 'Bem-vindo ao Arraial do SamuLouco! Aqui as lendas não param de chegar. Anarriê!' },
      { texto: 'Escolhe seis sementes, cata muito solzinho e vê até que onda você aguenta!' }
    ]
  };
  raiz.Falas = FALAS;
  if (typeof module !== 'undefined' && module.exports) module.exports = FALAS;
})(typeof window !== 'undefined' ? window : this);
