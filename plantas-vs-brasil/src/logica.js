/* ============================================================
   Plantas versus Brasil — LÓGICA DO JOGO
   Regras, estado e ondas. Nada aqui toca em DOM, canvas ou som:
   tudo é testável com node:test.
   ============================================================ */
(function (raiz) {
  'use strict';

  var COLUNAS = 9;
  var LINHAS = 5;
  var VEL_NORMAL = 0.2; // casas por segundo (~1 casa a cada 5 s)
  var X_ENTRADA = 9.4; // onde os inimigos surgem (um pouco além da última casa)
  var X_CARRINHO = -0.55; // posição do carrinho de pamonha
  var X_ACIONA_CARRINHO = -0.25; // inimigo que passa daqui aciona o carrinho
  var X_CASA = -0.9; // inimigo que passa daqui sem carrinho invadiu a casa
  var INTERVALO_SOL_CEU = 10;
  var VALOR_SOL = 50;
  var VIDA_SOL = 12; // segundos que um solzinho fica no chão
  var PRIMEIRA_LENDA = 12; // segundos até a primeira lenda chegar
  var CHAVE_PROGRESSO = 'plantas-vs-brasil:progresso';
  var VERSAO_PROGRESSO = 2;
  var TOTAL_FASES = 10;

  var PLANTAS = {
    acai: {
      nome: 'Açaí Atirador', custo: 100, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20, atira: true,
      descricao: 'Atira caroço de açaí em quem vier pelo caminho. Sem granola, porque granola é para os fracos.'
    },
    ipe: {
      nome: 'Ipê-Amarelo', custo: 50, vida: 300, recarga: 7.5,
      primeiro: 7, intervalo: 24,
      descricao: 'Florido, bonito e trabalhador: faz solzinho de graça. É o único funcionário do jardim que não pede aumento.'
    },
    jaca: {
      nome: 'Jaca-Bomba', custo: 150, vida: 9999, recarga: 35,
      pavio: 1, dano: 1800, usoUnico: true,
      descricao: 'Cai do pé com tudo e explode numa área 3×3. Quem já levou uma jaca na cabeça sabe que não é brincadeira.'
    },
    boldo: {
      nome: 'Boldo', custo: 75, vida: 400, recarga: 15,
      intervalo: 5, cura: 50,
      descricao: 'Cura a rapaziada da ressaca: recupera as plantas em volta e deixa qualquer bêbado sóbrio. Amargo, mas funciona.'
    },
    inhame: {
      nome: 'Inhame', custo: 25, vida: 100, recarga: 30,
      arma: 15, dano: 1800,
      descricao: 'Fica enterradinho brotando por 15 s. Depois de armado, quem pisar nele leva um susto daqueles. Inhame é força!'
    },
    abobora: {
      nome: 'Abóbora Moranga', custo: 50, vida: 4000, recarga: 30,
      descricao: 'Não ataca ninguém: só fica parada segurando a lenda. Gorda, teimosa e resistente, que nem a vó no sofá.'
    },
    caju: {
      nome: 'Caju Repetidor', custo: 200, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20, rajada: 2, atira: true,
      descricao: 'Atira duas castanhas seguidas. A castanha do caju é o fruto de verdade; a parte suculenta é só o pedúnculo. Pois é!'
    },
    maracuja: {
      nome: 'Maracujá Calmante', custo: 175, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20, lento: 4, atira: true,
      descricao: 'Suas sementes deixam a lenda calminha e 50% mais lenta por 4 s. Suco de maracujá acalma até torcedor em final de campeonato.'
    },
    mandacaru: {
      nome: 'Mandacaru', custo: 100, vida: 400, recarga: 7.5,
      dps: 20, chao: true,
      descricao: 'O cacto que floresce na seca do sertão. Fica no chão espetando o pé de quem passa. Ninguém consegue comer, só o Mapinguari.'
    },
    pimenta: {
      nome: 'Pimenta Malagueta', custo: 125, vida: 9999, recarga: 50,
      pavio: 1, dano: 1800, usoUnico: true,
      descricao: 'Uso único: arde o caminho inteiro de ponta a ponta. Quem já comeu uma malagueta escondida no acarajé entende.'
    }
  };
  var ORDEM_PLANTAS = ['acai', 'ipe', 'inhame', 'jaca', 'boldo', 'abobora', 'caju', 'maracuja', 'mandacaru', 'pimenta'];

  var INIMIGOS = {
    curupira: { nome: 'Curupira', vida: 200, vel: VEL_NORMAL,
      descricao: 'Guardião das matas: tem cabelo de fogo e os pés virados para trás, para enganar caçador com pegadas ao contrário. Aqui ele só quer pisar na sua horta.' },
    saci: { nome: 'Saci', vida: 120, vel: VEL_NORMAL * 2,
      descricao: 'Moleque de uma perna só, gorro vermelho e cachimbo. Vive dentro de redemoinho e adora dar nó em crina de cavalo. Pula planta como quem pula amarelinha.' },
    mula: { nome: 'Mula sem Cabeça', vida: 800, vel: VEL_NORMAL * 0.7,
      descricao: 'Segundo a lenda, é uma moça amaldiçoada que vira mula nas noites de quinta para sexta. Não tem cabeça, mas solta fogo pelo pescoço. Pesadíssima e teimosa.' },
    bebado: { nome: 'Bêbado', vida: 250, vel: VEL_NORMAL,
      descricao: 'Não é lenda do folclore, é lenda de boteco: todo bairro tem um. Anda em zigue-zague de caminho em caminho. Uma xícara de Boldo resolve.' },
    boitata: { nome: 'Boitatá', vida: 300, vel: VEL_NORMAL * 1.5,
      descricao: 'Cobra de fogo que protege a mata contra quem põe fogo nela. Nome tupi: mboi (cobra) + tatá (fogo). A planta mordida fica queimando um tempão.' },
    iara: { nome: 'Iara', vida: 250, vel: VEL_NORMAL,
      descricao: 'A mãe-d\'água dos rios: metade moça, metade peixe. Seu canto encanta quem escuta. Aqui as plantas perto dela esquecem até de atirar.' },
    lobisomem: { nome: 'Lobisomem', vida: 400, vel: VEL_NORMAL,
      descricao: 'Diz a lenda que o sétimo filho homem vira lobo em noite de lua cheia. Apanhando muito ele uiva, vira lobo de vez e sai correndo.' },
    homemDoSaco: { nome: 'Homem do Saco', vida: 300, vel: VEL_NORMAL,
      descricao: 'O velho do saco que, segundo as avós, leva criança que não obedece. Aqui ele leva planta. Derrube antes que ele suma e a planta volta.' },
    mapinguari: { nome: 'Mapinguari', vida: 1500, vel: VEL_NORMAL * 0.5,
      descricao: 'Gigante peludo da Amazônia com um olho só e a boca na barriga. Dizem que o fedor dele derruba gente. Aqui o tapão derruba planta, até Mandacaru.' },
    cuca: { nome: 'Cuca', vida: 6000, vel: VEL_NORMAL * 0.4, chefe: true,
      descricao: 'A bruxa-jacaré das cantigas de ninar (\"dorme neném que a Cuca vem pegar\") e do Sítio do Picapau Amarelo. Faz poção que dá sono e chama a turma toda.' }
  };
  var ORDEM_LENDAS = ['curupira', 'saci', 'mula', 'bebado', 'boitata', 'iara', 'lobisomem', 'homemDoSaco', 'mapinguari', 'cuca'];
  var DANO_MORDIDA = 100; // por segundo
  var INTERVALO_BEBADO = 4;
  var FATOR_SOBRIO = 0.6;
  var DURACAO_PULO = 0.9;
  var VEL_PROJETIL = 6;
  var VEL_CARRINHO = 7;
  var FOGO_BOITATA = 3; // segundos que a planta continua queimando
  var DANO_FOGO = 30; // por segundo
  var IARA_CANTA = 3, IARA_DESCANSA = 4;
  var VEL_LOBO = VEL_NORMAL * 1.8;
  var VEL_FUGA_SACO = VEL_NORMAL * 2;
  var GOLPE_MAPINGUARI = 400, INTERVALO_GOLPE = 2;
  var CUCA_CALDEIRAO = 8, CUCA_SONO = 5, CUCA_CHAMADO = 15, VEL_CUCA_FURIOSA = VEL_NORMAL * 0.6;
  var VOO_CALDEIRAO = 0.8;

  /* ---------- fases ---------- */
  function onda(t, inimigos, final) {
    return { t: t, inimigos: inimigos, final: !!final };
  }

  // gerador determinístico só para montar as fases
  function rngFixo(semente) {
    var s = semente | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var PESOS = { curupira: 4, saci: 2, bebado: 2, mula: 1, boitata: 2, iara: 1.5, lobisomem: 1.5, homemDoSaco: 1.5, mapinguari: 0.7 };

  /*
   * Monta as ondas de uma fase.
   * cfg.total: quantas lendas (sem contar a chefona)
   * cfg.pool: lendas que podem aparecer; cfg.novas: lendas apresentadas nesta fase
   * cfg.grandes: tamanhos das ondas grandes (1 = só a final; 2 = no meio e no fim)
   * cfg.gap: intervalo entre grupos (já 35% menor que o da versão 1)
   * cfg.limites: máximo de cada tipo (ex.: poucos Mapinguaris)
   */
  function montarOndas(cfg) {
    var rnd = rngFixo(cfg.semente || 7);
    var contagem = {};
    function sortear() {
      for (var tentativa = 0; tentativa < 50; tentativa++) {
        var soma = 0, i;
        for (i = 0; i < cfg.pool.length; i++) soma += PESOS[cfg.pool[i]];
        var r = rnd() * soma;
        for (i = 0; i < cfg.pool.length; i++) {
          r -= PESOS[cfg.pool[i]];
          if (r <= 0) break;
        }
        var tipo = cfg.pool[Math.min(i, cfg.pool.length - 1)];
        if (cfg.limites && cfg.limites[tipo] != null && (contagem[tipo] || 0) >= cfg.limites[tipo]) continue;
        contagem[tipo] = (contagem[tipo] || 0) + 1;
        return tipo;
      }
      contagem[cfg.pool[0]] = (contagem[cfg.pool[0]] || 0) + 1;
      return cfg.pool[0];
    }
    function pegar(tipo) { contagem[tipo] = (contagem[tipo] || 0) + 1; return tipo; }

    var nGrandes = 0, k;
    for (k = 0; k < cfg.grandes.length; k++) nGrandes += cfg.grandes[k];
    var nNormais = cfg.total - nGrandes;
    // grupos normais: começam com 1 lenda e crescem para 2 no fim
    var grupos = [];
    var restantes = nNormais;
    var idx = 0;
    while (restantes > 0) {
      var tam = (idx >= 4 && restantes >= 2 && idx % 2 === 0) ? 2 : 1;
      if (cfg.total > 20 && idx >= 6 && restantes >= 3 && idx % 3 === 0) tam = 3;
      grupos.push(tam);
      restantes -= tam;
      idx++;
    }
    var novas = (cfg.novas || []).slice();
    var ondas = [];
    var t = PRIMEIRA_LENDA;
    var meio = cfg.grandes.length > 1 ? Math.ceil(grupos.length / 2) : -1;
    for (var g = 0; g < grupos.length; g++) {
      if (g === meio) {
        t += cfg.gap * 1.5;
        ondas.push(montarGrande(cfg.grandes[0], false));
        if (cfg.chefe) { t += 6; ondas.push({ t: Math.round(t * 10) / 10, inimigos: ['cuca'], final: false, chefe: true }); }
        t += cfg.gap * 1.6;
      } else if (g > 0) {
        t += cfg.gap * (1 - 0.25 * g / grupos.length);
      }
      var membros = [];
      for (var m = 0; m < grupos[g]; m++) {
        // a lenda nova aparece logo no começo (2º e 4º grupos), para o jogador conhecer
        if (m === 0 && (g === 1 || g === 3) && novas.length) membros.push(pegar(novas[(g === 1 ? 0 : 1) % novas.length]));
        else if (g === 0) membros.push(pegar(cfg.pool[0]));
        else membros.push(sortear());
      }
      ondas.push({ t: Math.round(t * 10) / 10, inimigos: membros, final: false });
    }
    t += cfg.pausaFinal || cfg.gap * 1.8;
    ondas.push(montarGrande(cfg.grandes[cfg.grandes.length - 1], true));
    return ondas;

    function montarGrande(tamanho, final) {
      var membros = [];
      if (final && cfg.todas) {
        // "todas juntas": quem ainda não apareceu entra na onda final
        for (var f = 0; f < cfg.pool.length; f++) if (!contagem[cfg.pool[f]]) membros.push(pegar(cfg.pool[f]));
      }
      for (var i = membros.length; i < tamanho; i++) {
        if (i < novas.length) membros.push(pegar(novas[i]));
        else membros.push(sortear());
      }
      return { t: Math.round(t * 10) / 10, inimigos: membros, final: final, grande: true };
    }
  }

  var POOL_TODAS = ['curupira', 'saci', 'bebado', 'mula', 'boitata', 'iara', 'lobisomem', 'homemDoSaco', 'mapinguari'];

  var FASES = [
    {
      numero: 1, nome: 'O Quintal', linhas: [false, false, true, false, false], solInicial: 150,
      sementes: ['acai'], entregues: [], premio: 'ipe', novas: ['curupira'],
      ondas: montarOndas({ total: 6, pool: ['curupira'], novas: [], grandes: [3], gap: 11, pausaFinal: 30, semente: 1 })
    },
    {
      numero: 2, nome: 'A Horta', linhas: [false, true, true, true, false], solInicial: 50,
      sementes: ['acai', 'ipe', 'inhame'], entregues: ['inhame'], premio: 'jaca', novas: ['saci'],
      ondas: montarOndas({ total: 12, pool: ['curupira', 'saci'], novas: ['saci'], grandes: [4], gap: 11.5, semente: 2 })
    },
    {
      numero: 3, nome: 'O Boteco da Esquina', linhas: [false, true, true, true, false], solInicial: 50,
      sementes: ['acai', 'ipe', 'inhame', 'jaca', 'boldo', 'abobora'], entregues: ['boldo', 'abobora'],
      premio: 'caju', novas: ['mula', 'bebado'],
      ondas: montarOndas({ total: 18, pool: ['curupira', 'saci', 'bebado', 'mula'], novas: ['bebado', 'mula'], grandes: [6], gap: 10, semente: 3, limites: { mula: 3 } })
    },
    {
      numero: 4, nome: 'A Trilha de Fogo', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'maracuja', novas: ['boitata'],
      ondas: montarOndas({ total: 20, pool: ['curupira', 'saci', 'bebado', 'mula', 'boitata'], novas: ['boitata'], grandes: [7], gap: 9.5, semente: 4, limites: { mula: 3 } })
    },
    {
      numero: 5, nome: 'Beira do Rio', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'mandacaru', novas: ['iara'],
      ondas: montarOndas({ total: 22, pool: ['curupira', 'saci', 'bebado', 'mula', 'boitata', 'iara'], novas: ['iara'], grandes: [7], gap: 9, semente: 5, limites: { mula: 3 } })
    },
    {
      numero: 6, nome: 'Noite de Lua Cheia', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'pimenta', novas: ['lobisomem'],
      ondas: montarOndas({ total: 24, pool: ['curupira', 'saci', 'bebado', 'mula', 'boitata', 'iara', 'lobisomem'], novas: ['lobisomem'], grandes: [8], gap: 8.5, semente: 6, limites: { mula: 3 } })
    },
    {
      numero: 7, nome: 'A Rua do Saco', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'medalha', novas: ['homemDoSaco'],
      ondas: montarOndas({ total: 26, pool: ['curupira', 'saci', 'bebado', 'mula', 'boitata', 'iara', 'lobisomem', 'homemDoSaco'], novas: ['homemDoSaco'], grandes: [8], gap: 8, semente: 7, limites: { mula: 3 } })
    },
    {
      numero: 8, nome: 'Floresta Funda', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'prata', novas: ['mapinguari'],
      ondas: montarOndas({ total: 28, pool: POOL_TODAS, novas: ['mapinguari'], grandes: [6, 8], gap: 10.5, semente: 8, limites: { mula: 3, mapinguari: 2 } })
    },
    {
      numero: 9, nome: 'Noite de São João', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'placa', novas: [], noite: true, intervaloSol: 20,
      ondas: montarOndas({ total: 32, pool: POOL_TODAS, novas: [], grandes: [7, 9], gap: 10.5, semente: 9, todas: true, limites: { mula: 4, mapinguari: 3, homemDoSaco: 4, iara: 4 } })
    },
    {
      numero: 10, nome: 'A Cozinha da Cuca', linhas: [true, true, true, true, true], solInicial: 150,
      sementes: null, entregues: [], premio: 'trofeu', novas: ['cuca'], chefe: 'cuca',
      ondas: montarOndas({ total: 35, pool: POOL_TODAS, novas: [], grandes: [8, 10], gap: 10.5, semente: 10, chefe: true, todas: true, limites: { mula: 4, mapinguari: 4 } })
    }
  ];

  var PREMIOS = {
    medalha: { nome: 'Medalha do Saco Vazio', descricao: 'O Homem do Saco foi embora de saco vazio! Pendure no peito e mostre para a vizinhança.' },
    // reservado para o capítulo 2 (o time passa de 6 para 7 plantas)
    espaco: { nome: '+1 espaço de semente', descricao: 'Agora cabem 7 sementes na barra! O SamuLouco achou mais um bolso na bermuda.' },
    prata: { nome: 'Troféu de Prata', descricao: 'Prata da casa! Você enfrentou até o Mapinguari, aquele gigante com a boca no umbigo.' },
    placa: { nome: 'Placa "Cuidado com a Cuca"', descricao: 'Pendure no portão. Dizem que a Cuca vem pegar quem não dorme cedo... e agora ela está vindo mesmo.' },
    trofeu: { nome: 'Troféu Defensor do Brasil', descricao: 'Você segurou todas as lendas, até a Cuca! O Modo Arraial foi liberado: ondas sem fim na festa junina.' }
  };

  /* ---------- aleatório determinístico (mulberry32) ---------- */
  function aleatorio(estado) {
    estado.semente = (estado.semente + 0x6D2B79F5) | 0;
    var t = estado.semente;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function escolher(estado, lista) {
    return lista[Math.floor(aleatorio(estado) * lista.length)];
  }

  function totalInimigos(fase) {
    var n = 0;
    for (var i = 0; i < fase.ondas.length; i++) {
      for (var j = 0; j < fase.ondas[i].inimigos.length; j++) if (fase.ondas[i].inimigos[j] !== 'cuca') n++;
    }
    return n;
  }

  function lendasDaFase(numero) {
    var f = FASES[numero - 1], vistos = {}, r = [];
    for (var i = 0; i < f.ondas.length; i++) {
      for (var j = 0; j < f.ondas[i].inimigos.length; j++) {
        var t = f.ondas[i].inimigos[j];
        if (!vistos[t]) { vistos[t] = true; r.push(t); }
      }
    }
    return ORDEM_LENDAS.filter(function (x) { return vistos[x]; });
  }

  function linhasAtivasLista(estado) {
    var r = [];
    for (var i = 0; i < LINHAS; i++) if (estado.linhas[i]) r.push(i);
    return r;
  }

  /* ---------- sementes liberadas e escolha ---------- */
  var MAX_SEMENTES = 7; // limite absoluto do time, em qualquer capítulo
  // plantas que o jogador tem ao começar a fase n
  function plantasNaFase(n) {
    var r = ['acai'];
    for (var i = 0; i < FASES.length && i < n; i++) {
      var f = FASES[i];
      for (var e = 0; e < f.entregues.length; e++) if (r.indexOf(f.entregues[e]) < 0) r.push(f.entregues[e]);
      if (i < n - 1 && PLANTAS[f.premio] && r.indexOf(f.premio) < 0) r.push(f.premio);
    }
    return ORDEM_PLANTAS.filter(function (p) { return r.indexOf(p) >= 0; });
  }

  function plantasDisponiveis(progresso) {
    if (progresso.completo) return ORDEM_PLANTAS.slice();
    return plantasNaFase(Math.min(TOTAL_FASES, progresso.liberadas));
  }

  // Espaços do time por capítulo. Capítulo 1 = as 10 fases atuais: 6 plantas.
  // Os próximos capítulos dão mais espaços, sempre até MAX_SEMENTES (7).
  var CAPITULOS = [
    { numero: 1, nome: 'O Quintal do SamuLouco', fases: [1, 10], espacos: 6 }
  ];
  function capituloAtual(progresso) {
    var n = progresso && progresso.capitulo >= 1 ? progresso.capitulo : 1;
    return CAPITULOS[Math.min(CAPITULOS.length, n) - 1];
  }
  function limiteSementes(progresso, modo) {
    return Math.min(MAX_SEMENTES, capituloAtual(progresso).espacos);
  }

  // A tela de escolha só aparece quando há mais plantas do que espaços no time;
  // antes disso a fase começa direto com todas as plantas que o jogador tem.
  function temEscolha(numero, progresso) {
    if (numero !== 'arraial' && !(numero >= 1 && numero <= TOTAL_FASES)) return false;
    var p = progresso || progressoPadrao();
    var modo = numero === 'arraial' ? 'arraial' : 'fase';
    var disp = modo === 'arraial' ? ORDEM_PLANTAS : plantasDisponiveis(p);
    return disp.length > limiteSementes(p, modo);
  }
  // time usado quando não há escolha: todas as plantas que o jogador já tem
  function timeAutomatico(numero, progresso) {
    var modo = numero === 'arraial' ? 'arraial' : 'fase';
    var disp = modo === 'arraial' ? ORDEM_PLANTAS : plantasDisponiveis(progresso);
    return disp.slice(0, limiteSementes(progresso, modo));
  }

  function validarEscolha(progresso, lista, modo) {
    if (!lista || !lista.length) return { ok: false, motivo: 'escolha pelo menos uma planta' };
    var lim = limiteSementes(progresso, modo);
    if (lista.length > lim) return { ok: false, motivo: 'no máximo ' + lim + ' plantas' };
    var disp = modo === 'arraial' ? ORDEM_PLANTAS : plantasDisponiveis(progresso);
    for (var i = 0; i < lista.length; i++) {
      if (disp.indexOf(lista[i]) < 0) return { ok: false, motivo: 'planta não liberada' };
      if (lista.indexOf(lista[i]) !== i) return { ok: false, motivo: 'planta repetida' };
    }
    return { ok: true, motivo: '' };
  }

  /* ---------- criação do estado ---------- */
  function criarEstado(numeroFase, opcoes) {
    opcoes = opcoes || {};
    var arraial = numeroFase === 'arraial';
    var fase = arraial ? null : FASES[numeroFase - 1];
    if (!arraial && !fase) throw new Error('Fase inexistente: ' + numeroFase);
    var linhas = (opcoes.linhas || (arraial ? [true, true, true, true, true] : fase.linhas)).slice();
    var sementes = (opcoes.sementes || (arraial ? ORDEM_PLANTAS.slice(0, 6) : (fase.sementes || plantasNaFase(fase.numero).slice(0, 6)))).slice(0, MAX_SEMENTES);
    var estado = {
      fase: arraial ? 0 : fase.numero,
      modo: arraial ? 'arraial' : 'fase',
      noite: arraial || !!(fase && fase.noite),
      linhas: linhas,
      sol: opcoes.sol != null ? opcoes.sol : (arraial ? 150 : fase.solInicial),
      sementes: sementes.slice(),
      ondas: opcoes.ondas || (arraial ? [] : fase.ondas),
      intervaloSol: opcoes.intervaloSol || (fase && fase.intervaloSol) || INTERVALO_SOL_CEU,
      recargas: {},
      plantas: [],
      inimigos: [],
      projeteis: [],
      sois: [],
      carrinhos: [],
      fila: [],
      caldeiroes: [],
      tempo: 0,
      proximoSolCeu: opcoes.primeiroSolCeu != null ? opcoes.primeiroSolCeu : 6,
      ondaIdx: 0,
      lancados: 0,
      total: 0,
      avisados: {},
      status: 'jogando',
      eventos: [],
      semente: (opcoes.semente != null ? opcoes.semente : 12345) | 0,
      proximoId: 1,
      ultimaMorte: null,
      arraial: arraial ? { onda: 0, inicio: 0, proxima: 8, tamanho: 0 } : null
    };
    for (var o = 0; o < estado.ondas.length; o++) {
      for (var q = 0; q < estado.ondas[o].inimigos.length; q++) if (estado.ondas[o].inimigos[q] !== 'cuca') estado.total++;
    }
    for (var s = 0; s < estado.sementes.length; s++) estado.recargas[estado.sementes[s]] = 0;
    for (var l = 0; l < LINHAS; l++) {
      if (linhas[l]) estado.carrinhos.push({ linha: l, x: X_CARRINHO, estado: 'pronto' });
    }
    return estado;
  }

  function evento(estado, tipo, dados) {
    var e = dados || {};
    e.tipo = tipo;
    estado.eventos.push(e);
    return e;
  }

  /* ---------- plantar / remover ---------- */
  function plantaEm(estado, linha, col) {
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha === linha && p.col === col) return p;
    }
    return null;
  }

  function podePlantar(estado, tipo, linha, col) {
    var def = PLANTAS[tipo];
    if (!def) return { ok: false, motivo: 'planta desconhecida' };
    if (estado.status !== 'jogando') return { ok: false, motivo: 'fora de jogo' };
    if (estado.sementes.indexOf(tipo) < 0) return { ok: false, motivo: 'semente não liberada' };
    if (!(linha >= 0 && linha < LINHAS && col >= 0 && col < COLUNAS) ||
        Math.floor(linha) !== linha || Math.floor(col) !== col) {
      return { ok: false, motivo: 'fora do gramado' };
    }
    if (!estado.linhas[linha]) return { ok: false, motivo: 'caminho sem grama' };
    if (plantaEm(estado, linha, col)) return { ok: false, motivo: 'casa ocupada' };
    if (estado.sol < def.custo) return { ok: false, motivo: 'solzinho insuficiente' };
    if ((estado.recargas[tipo] || 0) > 0) return { ok: false, motivo: 'semente recarregando' };
    return { ok: true, motivo: '' };
  }

  function plantar(estado, tipo, linha, col) {
    var teste = podePlantar(estado, tipo, linha, col);
    if (!teste.ok) return null;
    var def = PLANTAS[tipo];
    estado.sol -= def.custo;
    estado.recargas[tipo] = def.recarga;
    var p = {
      id: estado.proximoId++, tipo: tipo, linha: linha, col: col,
      vida: def.vida, vidaMax: def.vida, timer: 0, idade: 0, ultimaAcao: -99,
      dormindo: 0, queimando: 0, estagio: 0, armado: false, rajada: 0
    };
    if (tipo === 'acai' || tipo === 'caju' || tipo === 'maracuja') p.timer = 0.6;
    if (tipo === 'ipe') p.timer = def.primeiro;
    if (tipo === 'jaca' || tipo === 'pimenta') p.timer = def.pavio;
    if (tipo === 'boldo') p.timer = def.intervalo;
    if (tipo === 'inhame') p.timer = def.arma;
    estado.plantas.push(p);
    evento(estado, 'plantou', { planta: p });
    return p;
  }

  function remover(estado, linha, col) {
    var p = plantaEm(estado, linha, col);
    if (!p || PLANTAS[p.tipo].usoUnico) return false;
    estado.plantas.splice(estado.plantas.indexOf(p), 1);
    evento(estado, 'removeu', { planta: p });
    return true;
  }

  /* ---------- áreas ---------- */
  function area3x3(linha, col) {
    var r = [];
    for (var l = linha - 1; l <= linha + 1; l++) {
      for (var c = col - 1; c <= col + 1; c++) {
        if (l >= 0 && l < LINHAS && c >= 0 && c < COLUNAS) r.push({ linha: l, col: c });
      }
    }
    return r;
  }

  // limites horizontais (em coordenadas de casa) da área 3×3 recortada
  function limitesX(col) {
    return { min: Math.max(0, col - 1), max: Math.min(COLUNAS - 1, col + 1) + 1 };
  }

  function dentroDaArea(linhaCentro, colCentro, linha, x) {
    if (Math.abs(linha - linhaCentro) > 1 || linha < 0 || linha >= LINHAS) return false;
    var lim = limitesX(colCentro);
    return x >= lim.min && x < lim.max;
  }

  function vivo(i) { return i.estado !== 'morrendo' && i.estado !== 'fugiu'; }

  function ferir(estado, inim, dano, semFlash) {
    if (!vivo(inim)) return;
    inim.vida -= dano;
    if (!semFlash) inim.flash = 0.12;
    if (inim.vida <= 0) matar(estado, inim);
  }

  function matar(estado, inim) {
    if (!vivo(inim)) return;
    inim.vida = 0;
    inim.estado = 'morrendo';
    inim.morteT = inim.tipo === 'cuca' ? 1.6 : (inim.tipo === 'mapinguari' ? 1 : 0.6);
    inim.morteMax = inim.morteT;
    estado.ultimaMorte = { linha: inim.linha, x: inim.x };
    if (inim.saco) devolverPlanta(estado, inim);
    evento(estado, 'morreu', { inimigo: inim });
  }

  function devolverPlanta(estado, inim) {
    var p = inim.saco;
    inim.saco = null;
    if (!p || plantaEm(estado, p.linha, p.col)) return false;
    p.dormindo = 0; p.queimando = 0;
    estado.plantas.push(p);
    evento(estado, 'devolveu', { planta: p });
    return true;
  }

  function explodirJaca(estado, planta) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (vivo(e) && dentroDaArea(planta.linha, planta.col, e.linha, e.x)) {
        atingidos.push(e);
        ferir(estado, e, PLANTAS.jaca.dano);
      }
    }
    var idx = estado.plantas.indexOf(planta);
    if (idx >= 0) estado.plantas.splice(idx, 1);
    evento(estado, 'explosao', { linha: planta.linha, col: planta.col, area: area3x3(planta.linha, planta.col) });
    return atingidos;
  }

  function noInhame(p, e) {
    return vivo(e) && e.linha === p.linha && e.x >= p.col - 0.05 && e.x <= p.col + 1.06;
  }

  function explodirInhame(estado, p) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (noInhame(p, e)) { atingidos.push(e); ferir(estado, e, PLANTAS.inhame.dano); }
    }
    var idx = estado.plantas.indexOf(p);
    if (idx >= 0) estado.plantas.splice(idx, 1);
    evento(estado, 'inhame', { linha: p.linha, col: p.col });
    return atingidos;
  }

  function queimarLinha(estado, p) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (vivo(e) && e.linha === p.linha && e.x <= COLUNAS + 0.6) { atingidos.push(e); ferir(estado, e, PLANTAS.pimenta.dano); }
    }
    var idx = estado.plantas.indexOf(p);
    if (idx >= 0) estado.plantas.splice(idx, 1);
    evento(estado, 'pimenta', { linha: p.linha, col: p.col });
    return atingidos;
  }

  function curarBoldo(estado, boldo) {
    var curadas = [];
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (PLANTAS[p.tipo].usoUnico) continue;
      if (Math.abs(p.linha - boldo.linha) <= 1 && Math.abs(p.col - boldo.col) <= 1) {
        var antes = p.vida;
        p.vida = Math.min(p.vidaMax, p.vida + PLANTAS.boldo.cura);
        if (p.vida > antes) curadas.push(p);
      }
    }
    evento(estado, 'cura', { linha: boldo.linha, col: boldo.col, curadas: curadas.length });
    return curadas;
  }

  function estagioAbobora(p) {
    if (p.vida > p.vidaMax * 2 / 3) return 0;
    if (p.vida > p.vidaMax / 3) return 1;
    return 2;
  }

  /* ---------- inimigos ---------- */
  function criarInimigo(estado, tipo, linha, x) {
    var def = INIMIGOS[tipo];
    var e = {
      id: estado.proximoId++, tipo: tipo, linha: linha, linhaVisual: linha,
      x: x != null ? x : X_ENTRADA, vida: def.vida, vidaMax: def.vida, vel: def.vel,
      estado: 'andando', flash: 0, morteT: 0, morteMax: 0.6, idade: 0, atacando: 0,
      pulou: false, pulo: null, timerTroca: INTERVALO_BEBADO, sobrio: false,
      lento: 0, cantando: false, lobo: false, saco: null, fugindo: false,
      golpeT: 0.6, furiosa: false, caldeiraoT: CUCA_CALDEIRAO, chamadoT: CUCA_CHAMADO
    };
    estado.inimigos.push(e);
    evento(estado, 'surgiu', { inimigo: e });
    if (def.chefe) { estado.chefe = e; evento(estado, 'chefe', { inimigo: e }); }
    return e;
  }

  function podeAtacar(e, p) {
    var def = PLANTAS[p.tipo];
    if (def.usoUnico) return false; // jaca e pimenta não seguram ninguém
    if (p.tipo === 'mandacaru') return e.tipo === 'mapinguari';
    return true;
  }

  function plantaColidindo(estado, e) {
    var melhor = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha !== e.linha || !podeAtacar(e, p)) continue;
      if (e.x <= p.col + 1.05 && e.x >= p.col + 0.3) {
        if (!melhor || p.col > melhor.col) melhor = p;
      }
    }
    return melhor;
  }

  function trocarLinhaBebado(estado, e) {
    if (e.tipo !== 'bebado' || e.sobrio) return false;
    var opcoes = [];
    if (e.linha - 1 >= 0 && estado.linhas[e.linha - 1]) opcoes.push(e.linha - 1);
    if (e.linha + 1 < LINHAS && estado.linhas[e.linha + 1]) opcoes.push(e.linha + 1);
    if (!opcoes.length) return false;
    e.linha = escolher(estado, opcoes);
    evento(estado, 'cambaleou', { inimigo: e });
    return true;
  }

  function dentroDeBoldo(estado, e) {
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.tipo === 'boldo' && dentroDaArea(p.linha, p.col, e.linha, e.x)) return true;
    }
    return false;
  }

  function ficarSobrio(estado, e) {
    if (e.sobrio) return;
    e.sobrio = true;
    e.vel = INIMIGOS.bebado.vel * FATOR_SOBRIO;
    evento(estado, 'sobrio', { inimigo: e, fala: 'Opa... curei a ressaca!' });
  }

  function removerPlanta(estado, p) {
    var idx = estado.plantas.indexOf(p);
    if (idx >= 0) estado.plantas.splice(idx, 1);
    evento(estado, 'plantaMorreu', { planta: p });
  }

  function velocidadeDe(e) {
    return e.vel * (e.lento > 0 ? 0.5 : 1);
  }

  function ensacar(estado, e, p) {
    var idx = estado.plantas.indexOf(p);
    if (idx >= 0) estado.plantas.splice(idx, 1);
    e.saco = p;
    e.fugindo = true;
    e.estado = 'andando';
    evento(estado, 'ensacou', { inimigo: e, planta: p });
  }

  function atualizarCuca(estado, e, dt) {
    if (!e.furiosa && e.vida < e.vidaMax / 2) {
      e.furiosa = true;
      e.vel = VEL_CUCA_FURIOSA;
      evento(estado, 'furiosa', { inimigo: e });
    }
    if (e.x > COLUNAS - 0.2) return; // só age depois de entrar no gramado
    e.caldeiraoT -= dt;
    if (e.caldeiraoT <= 0) {
      e.caldeiraoT = CUCA_CALDEIRAO;
      var alvos = estado.plantas.filter(function (p) { return !PLANTAS[p.tipo].usoUnico && p.tipo !== 'mandacaru' && p.col < e.x; });
      if (alvos.length) {
        var alvo = escolher(estado, alvos);
        estado.caldeiroes.push({ alvo: alvo, t: VOO_CALDEIRAO, de: { x: e.x, linha: e.linha } });
        evento(estado, 'caldeirao', { inimigo: e, planta: alvo, duracao: VOO_CALDEIRAO });
      }
    }
    e.chamadoT -= dt;
    if (e.chamadoT <= 0) {
      e.chamadoT = CUCA_CHAMADO;
      var ativas = linhasAtivasLista(estado);
      for (var i = 0; i < 2; i++) {
        var l = e.linha + (i === 0 ? -1 : 1);
        if (!(l >= 0 && l < LINHAS && estado.linhas[l])) l = escolher(estado, ativas);
        criarInimigo(estado, 'curupira', l, Math.min(COLUNAS + 0.2, e.x + 0.4));
      }
      evento(estado, 'chamado', { inimigo: e });
    }
  }

  function atualizarInimigo(estado, e, dt) {
    e.idade += dt;
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
    if (e.estado === 'morrendo') {
      e.morteT -= dt;
      return;
    }
    if (e.lento > 0) e.lento = Math.max(0, e.lento - dt);
    if (e.atacando > 0) e.atacando = Math.max(0, e.atacando - dt);

    if (e.tipo === 'bebado' && !e.sobrio) {
      if (dentroDeBoldo(estado, e)) {
        ficarSobrio(estado, e);
      } else {
        e.timerTroca -= dt;
        if (e.timerTroca <= 0) {
          e.timerTroca = INTERVALO_BEBADO;
          if (e.estado === 'andando') trocarLinhaBebado(estado, e);
        }
      }
    }
    if (e.tipo === 'iara') {
      var ciclo = e.idade % (IARA_CANTA + IARA_DESCANSA);
      var cantava = e.cantando;
      e.cantando = e.x < COLUNAS && ciclo < IARA_CANTA;
      if (e.cantando && !cantava) evento(estado, 'canto', { inimigo: e });
    }
    if (e.tipo === 'lobisomem' && !e.lobo && e.vida < e.vidaMax / 2) {
      e.lobo = true;
      e.vel = VEL_LOBO;
      evento(estado, 'uivo', { inimigo: e });
    }
    if (e.tipo === 'cuca') atualizarCuca(estado, e, dt);

    if (e.fugindo) {
      e.x += VEL_FUGA_SACO * (e.lento > 0 ? 0.5 : 1) * dt;
      if (e.x > COLUNAS + 0.8) {
        e.estado = 'fugiu';
        evento(estado, 'fugiu', { inimigo: e, planta: e.saco });
      }
    } else if (e.estado === 'pulando') {
      e.pulo.t += dt;
      var k = Math.min(1, e.pulo.t / DURACAO_PULO);
      e.x = e.pulo.x0 + (e.pulo.x1 - e.pulo.x0) * k;
      if (k >= 1) {
        e.estado = 'andando';
        e.pulou = true;
        e.pulo = null;
        e.vel = VEL_NORMAL;
      }
    } else {
      var alvo = plantaColidindo(estado, e);
      if (alvo) {
        if (e.tipo === 'saci' && !e.pulou) {
          e.estado = 'pulando';
          e.pulo = { t: 0, x0: e.x, x1: alvo.col + 0.2 };
          evento(estado, 'redemoinho', { inimigo: e });
        } else if (e.tipo === 'homemDoSaco' && !e.saco && alvo.tipo !== 'mandacaru') {
          ensacar(estado, e, alvo);
        } else if (e.tipo === 'mapinguari') {
          e.estado = 'comendo';
          e.golpeT -= dt;
          if (e.golpeT <= 0) {
            e.golpeT = INTERVALO_GOLPE;
            e.atacando = 0.35;
            alvo.vida -= GOLPE_MAPINGUARI;
            evento(estado, 'golpe', { inimigo: e, planta: alvo });
            if (alvo.vida <= 0) { removerPlanta(estado, alvo); e.estado = 'andando'; }
          }
        } else {
          if (e.estado !== 'comendo') evento(estado, 'mordeu', { inimigo: e, planta: alvo });
          e.estado = 'comendo';
          alvo.vida -= DANO_MORDIDA * dt;
          if (e.tipo === 'boitata') alvo.queimando = FOGO_BOITATA;
          if (alvo.vida <= 0) {
            removerPlanta(estado, alvo);
            e.estado = 'andando';
          }
        }
      } else {
        e.estado = 'andando';
        e.golpeT = Math.min(e.golpeT, 0.6);
        e.x -= velocidadeDe(e) * dt;
      }
    }

    // animação suave da troca de caminho
    var d = e.linha - e.linhaVisual;
    var passo = 2.5 * dt;
    e.linhaVisual = Math.abs(d) <= passo ? e.linha : e.linhaVisual + Math.sign(d) * passo;
  }

  /* ---------- plantas ---------- */
  function temInimigoAFrente(estado, p) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (vivo(e) && e.linha === p.linha && e.x >= p.col + 0.2 && e.x < COLUNAS + 0.1) return true;
    }
    return false;
  }

  // Iara cantando encanta as plantas de ataque até 2 casas à frente dela
  function encantada(estado, p) {
    if (!PLANTAS[p.tipo].atira) return false;
    var c = p.col + 0.5;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (e.tipo === 'iara' && vivo(e) && e.cantando && e.linha === p.linha && c <= e.x + 0.5 && e.x - c <= 2) return true;
    }
    return false;
  }

  function atirar(estado, p) {
    var def = PLANTAS[p.tipo];
    var pr = { id: estado.proximoId++, linha: p.linha, x: p.col + 0.75, dano: def.dano, tipo: p.tipo };
    if (def.lento) pr.lento = def.lento;
    estado.projeteis.push(pr);
    p.ultimaAcao = estado.tempo;
    evento(estado, 'tiro', { planta: p });
  }

  function atualizarPlanta(estado, p, dt) {
    p.idade += dt;
    if (p.queimando > 0) {
      p.queimando = Math.max(0, p.queimando - dt);
      p.vida -= DANO_FOGO * dt;
      if (p.vida <= 0) { removerPlanta(estado, p); return; }
    }
    if (p.tipo === 'abobora') {
      var est = estagioAbobora(p);
      if (est > p.estagio) { p.estagio = est; evento(estado, 'rachou', { planta: p, estagio: est }); }
      return;
    }
    if (p.dormindo > 0) {
      p.dormindo = Math.max(0, p.dormindo - dt);
      return;
    }
    if (p.tipo === 'acai' || p.tipo === 'caju' || p.tipo === 'maracuja') {
      var def = PLANTAS[p.tipo];
      if (p.rajada > 0) {
        p.rajadaT -= dt;
        if (p.rajadaT <= 0) { p.rajada--; p.rajadaT = 0.16; atirar(estado, p); }
      }
      p.timer -= dt;
      if (p.timer <= 0) {
        if (!encantada(estado, p) && temInimigoAFrente(estado, p)) {
          p.timer = def.intervalo;
          atirar(estado, p);
          if (def.rajada) { p.rajada = def.rajada - 1; p.rajadaT = 0.16; }
        } else {
          p.timer = 0;
        }
      }
    } else if (p.tipo === 'ipe') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = PLANTAS.ipe.intervalo;
        p.ultimaAcao = estado.tempo;
        criarSol(estado, p.col + 0.5, p.linha + 0.15, p.linha + 0.55, 'ipe');
      }
    } else if (p.tipo === 'jaca') {
      p.timer -= dt;
      if (p.timer <= 0) explodirJaca(estado, p);
    } else if (p.tipo === 'pimenta') {
      p.timer -= dt;
      if (p.timer <= 0) queimarLinha(estado, p);
    } else if (p.tipo === 'boldo') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = PLANTAS.boldo.intervalo;
        p.ultimaAcao = estado.tempo;
        curarBoldo(estado, p);
      }
    } else if (p.tipo === 'inhame') {
      if (!p.armado) {
        p.timer -= dt;
        if (p.timer <= 0) { p.armado = true; evento(estado, 'armou', { planta: p }); }
      } else {
        for (var i = 0; i < estado.inimigos.length; i++) {
          if (noInhame(p, estado.inimigos[i])) { explodirInhame(estado, p); return; }
        }
      }
    } else if (p.tipo === 'mandacaru') {
      for (var j = 0; j < estado.inimigos.length; j++) {
        var e = estado.inimigos[j];
        if (vivo(e) && e.linha === p.linha && e.x >= p.col - 0.1 && e.x <= p.col + 1.0) {
          var antes = Math.floor(e.idade * 3);
          ferir(estado, e, PLANTAS.mandacaru.dps * dt, true);
          if (vivo(e) && Math.floor((e.idade + dt) * 3) !== antes) e.flash = 0.08;
        }
      }
    }
  }

  function atualizarCaldeiroes(estado, dt) {
    for (var i = estado.caldeiroes.length - 1; i >= 0; i--) {
      var c = estado.caldeiroes[i];
      c.t -= dt;
      if (c.t <= 0) {
        estado.caldeiroes.splice(i, 1);
        if (estado.plantas.indexOf(c.alvo) >= 0) {
          c.alvo.dormindo = CUCA_SONO;
          evento(estado, 'dormiu', { planta: c.alvo });
        }
      }
    }
  }

  /* ---------- solzinhos ---------- */
  function criarSol(estado, x, y, yAlvo, origem) {
    var s = { id: estado.proximoId++, x: x, y: y, yAlvo: yAlvo, valor: VALOR_SOL, idade: 0, noChao: 0, origem: origem };
    estado.sois.push(s);
    evento(estado, 'solApareceu', { sol: s });
    return s;
  }

  function coletarSol(estado, id) {
    for (var i = 0; i < estado.sois.length; i++) {
      if (estado.sois[i].id === id) {
        var s = estado.sois[i];
        estado.sois.splice(i, 1);
        estado.sol += s.valor;
        evento(estado, 'coletou', { sol: s });
        return s.valor;
      }
    }
    return 0;
  }

  function atualizarSois(estado, dt) {
    for (var i = estado.sois.length - 1; i >= 0; i--) {
      var s = estado.sois[i];
      s.idade += dt;
      if (s.y < s.yAlvo) {
        var v = s.origem === 'ceu' ? 0.9 : 1.6;
        s.y = Math.min(s.yAlvo, s.y + v * dt);
      } else {
        s.noChao += dt;
        if (s.noChao > VIDA_SOL) estado.sois.splice(i, 1);
      }
    }
  }

  /* ---------- ondas ---------- */
  function lancarOnda(estado, onda) {
    // as lendas de um grupo chegam uma atrás da outra, com 0,5–1 s entre elas
    var t = estado.tempo;
    for (var i = 0; i < onda.inimigos.length; i++) {
      if (i > 0) t += 0.5 + aleatorio(estado) * 0.5;
      estado.fila.push({ t: t, tipo: onda.inimigos[i], conta: onda.inimigos[i] !== 'cuca' });
    }
    evento(estado, 'onda', { final: onda.final, grande: !!onda.grande });
  }

  function atualizarFila(estado) {
    var ativas = linhasAtivasLista(estado);
    while (estado.fila.length && estado.fila[0].t <= estado.tempo) {
      var f = estado.fila.shift();
      // lendas seguidas não repetem o caminho da anterior: a turma vem espalhada
      var opcoes = ativas.length > 1 ? ativas.filter(function (l) { return l !== estado.ultimaLinha; }) : ativas;
      var linha = f.tipo === 'cuca' ? ativas[Math.floor(ativas.length / 2)] : escolher(estado, opcoes);
      estado.ultimaLinha = linha;
      criarInimigo(estado, f.tipo, linha, X_ENTRADA + aleatorio(estado) * 0.2);
      if (f.conta) estado.lancados++;
    }
  }

  function atualizarOndas(estado) {
    if (estado.modo === 'arraial') { atualizarArraial(estado); atualizarFila(estado); return; }
    while (estado.ondaIdx < estado.ondas.length) {
      var o = estado.ondas[estado.ondaIdx];
      if ((o.final || o.grande) && !estado.avisados[estado.ondaIdx] && estado.tempo >= o.t - 4) {
        estado.avisados[estado.ondaIdx] = true;
        evento(estado, 'turma', { final: o.final });
      }
      if (estado.tempo < o.t) break;
      lancarOnda(estado, o);
      estado.ondaIdx++;
    }
    atualizarFila(estado);
  }

  /* ---------- Modo Arraial: ondas sem fim ---------- */
  function ondaArraial(n, rnd) {
    var pool = ['curupira', 'saci'];
    if (n >= 2) pool.push('bebado', 'boitata');
    if (n >= 3) pool.push('mula', 'iara');
    if (n >= 4) pool.push('lobisomem', 'homemDoSaco');
    if (n >= 6) pool.push('mapinguari');
    var tam = 3 + Math.floor(n * 1.3);
    var membros = [], soma = 0, i;
    for (i = 0; i < pool.length; i++) soma += PESOS[pool[i]];
    var maps = 0;
    for (var m = 0; m < tam; m++) {
      var r = rnd() * soma;
      for (i = 0; i < pool.length; i++) { r -= PESOS[pool[i]]; if (r <= 0) break; }
      var tipo = pool[Math.min(i, pool.length - 1)];
      if (tipo === 'mapinguari' && ++maps > 1 + Math.floor(n / 8)) tipo = 'curupira';
      membros.push(tipo);
    }
    if (n % 10 === 0) membros.splice(Math.floor(membros.length / 2), 0, 'cuca');
    return { inimigos: membros, grande: n % 5 === 0, final: false };
  }

  function atualizarArraial(estado) {
    var a = estado.arraial;
    var vivos = 0;
    for (var i = 0; i < estado.inimigos.length; i++) if (vivo(estado.inimigos[i])) vivos++;
    var proxima = a.onda + 1;
    if (proxima % 5 === 0 && !estado.avisados[proxima] && estado.tempo >= a.proxima - 4) {
      estado.avisados[proxima] = true;
      evento(estado, 'turma', { final: false, onda: proxima });
    }
    var pronta = estado.tempo >= a.proxima ||
      (a.onda > 0 && vivos === 0 && !estado.fila.length && estado.tempo - a.inicio > 6);
    if (!pronta) return;
    a.onda = proxima;
    a.inicio = estado.tempo;
    var semente = estado.semente;
    var o = ondaArraial(a.onda, function () { return aleatorio(estado); });
    a.tamanho = o.inimigos.length;
    // intervalo entre ondas 35% menor que o "natural" (20 s + 1,2 s por lenda)
    a.proxima = estado.tempo + (20 + o.inimigos.length * 1.2) * 0.65;
    estado.total += o.inimigos.length;
    lancarOnda(estado, o);
    evento(estado, 'ondaArraial', { onda: a.onda, semente: semente });
  }

  function progressoOndas(estado) {
    if (estado.modo === 'arraial') {
      var a = estado.arraial;
      if (!a.tamanho) return 0;
      return Math.max(0, Math.min(1, (estado.tempo - a.inicio) / Math.max(1, a.proxima - a.inicio)));
    }
    if (!estado.total) return 1;
    return estado.lancados / estado.total;
  }

  function marcosOndas(estado) {
    var r = [], acc = 0;
    for (var i = 0; i < estado.ondas.length; i++) {
      if (estado.ondas[i].final || estado.ondas[i].grande) r.push(acc / estado.total);
      for (var j = 0; j < estado.ondas[i].inimigos.length; j++) if (estado.ondas[i].inimigos[j] !== 'cuca') acc++;
    }
    return r;
  }

  /* ---------- carrinho e casa ---------- */
  function carrinhoDaLinha(estado, linha) {
    for (var i = 0; i < estado.carrinhos.length; i++) {
      if (estado.carrinhos[i].linha === linha) return estado.carrinhos[i];
    }
    return null;
  }

  function atualizarCarrinhos(estado, dt) {
    for (var i = 0; i < estado.carrinhos.length; i++) {
      var c = estado.carrinhos[i];
      if (c.estado !== 'correndo') continue;
      c.x += VEL_CARRINHO * dt;
      for (var j = 0; j < estado.inimigos.length; j++) {
        var e = estado.inimigos[j];
        // só pega quem já está no gramado (quem ainda vem chegando pela calçada escapa)
        if (vivo(e) && e.linha === c.linha && e.x <= c.x + 0.5 && e.x < COLUNAS + 0.2) matar(estado, e);
      }
      if (c.x > COLUNAS + 1) c.estado = 'usado';
    }
  }

  function verificarCasa(estado) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (!vivo(e) || e.x > X_ACIONA_CARRINHO) continue;
      var c = carrinhoDaLinha(estado, e.linha);
      if (c && c.estado === 'pronto') {
        c.estado = 'correndo';
        evento(estado, 'carrinho', { linha: c.linha, fala: 'Pamonha, pamonha, pamonha!' });
        atualizarCarrinhos(estado, 0);
      } else if (e.x <= X_CASA) {
        estado.status = 'derrota';
        evento(estado, 'derrota', { inimigo: e });
        return;
      }
    }
  }

  /* ---------- passo principal ---------- */
  function atualizar(estado, dt) {
    if (estado.status !== 'jogando') return estado;
    estado.tempo += dt;

    for (var tipo in estado.recargas) {
      if (estado.recargas[tipo] > 0) estado.recargas[tipo] = Math.max(0, estado.recargas[tipo] - dt);
    }

    estado.proximoSolCeu -= dt;
    if (estado.proximoSolCeu <= 0) {
      estado.proximoSolCeu += estado.intervaloSol;
      var ativas = linhasAtivasLista(estado);
      var linhaAlvo = escolher(estado, ativas);
      criarSol(estado, 0.6 + aleatorio(estado) * (COLUNAS - 1.2), -0.6, linhaAlvo + 0.5, 'ceu');
    }

    atualizarOndas(estado);

    var plantas = estado.plantas.slice();
    for (var p = 0; p < plantas.length; p++) {
      if (estado.plantas.indexOf(plantas[p]) >= 0) atualizarPlanta(estado, plantas[p], dt);
    }
    atualizarCaldeiroes(estado, dt);

    for (var j = estado.projeteis.length - 1; j >= 0; j--) {
      var pr = estado.projeteis[j];
      pr.x += VEL_PROJETIL * dt;
      var acertou = null;
      for (var k = 0; k < estado.inimigos.length; k++) {
        var e = estado.inimigos[k];
        if (vivo(e) && e.linha === pr.linha && Math.abs(e.x - pr.x) < 0.35 && e.x < COLUNAS + 0.1) {
          if (!acertou || e.x < acertou.x) acertou = e;
        }
      }
      if (acertou) {
        ferir(estado, acertou, pr.dano);
        if (pr.lento && vivo(acertou)) acertou.lento = pr.lento;
        evento(estado, 'acerto', { inimigo: acertou, linha: pr.linha, x: pr.x, projetil: pr.tipo });
        estado.projeteis.splice(j, 1);
      } else if (pr.x > COLUNAS + 0.6) {
        estado.projeteis.splice(j, 1);
      }
    }

    var lista = estado.inimigos.slice();
    for (var m = 0; m < lista.length; m++) atualizarInimigo(estado, lista[m], dt);
    estado.inimigos = estado.inimigos.filter(function (i) {
      return i.estado !== 'fugiu' && (i.estado !== 'morrendo' || i.morteT > 0);
    });
    if (estado.chefe && estado.inimigos.indexOf(estado.chefe) < 0) estado.chefe = null;

    atualizarCarrinhos(estado, dt);
    verificarCasa(estado);
    atualizarSois(estado, dt);
    verificarVitoria(estado);
    return estado;
  }

  function verificarVitoria(estado) {
    if (estado.status !== 'jogando' || estado.modo === 'arraial') return false;
    if (estado.ondaIdx < estado.ondas.length || estado.fila.length) return false;
    for (var i = 0; i < estado.inimigos.length; i++) if (vivo(estado.inimigos[i])) return false;
    estado.status = 'vitoria';
    evento(estado, 'vitoria', { premio: FASES[estado.fase - 1].premio, onde: estado.ultimaMorte });
    return true;
  }

  /* ---------- progresso salvo ---------- */
  function progressoPadrao() {
    return { v: VERSAO_PROGRESSO, liberadas: 1, completo: false, mudo: false, velocidade: 1, recordeArraial: 0, vistos: [] };
  }

  function carregarProgresso(armazenamento) {
    var p = progressoPadrao();
    try {
      if (!armazenamento) return p;
      var bruto = armazenamento.getItem(CHAVE_PROGRESSO);
      if (!bruto) return p;
      var d = JSON.parse(bruto);
      if (d && typeof d === 'object') {
        var n = Math.floor(Number(d.liberadas));
        p.mudo = d.mudo === true;
        if (d.v === VERSAO_PROGRESSO) {
          if (n >= 1 && n <= TOTAL_FASES) p.liberadas = n;
          p.completo = d.completo === true;
          p.velocidade = d.velocidade === 1.5 ? 1.5 : 1;
          var r = Math.floor(Number(d.recordeArraial));
          if (r > 0 && r < 100000) p.recordeArraial = r;
          if (Array.isArray(d.vistos)) {
            p.vistos = d.vistos.filter(function (x, i, arr) { return INIMIGOS[x] && arr.indexOf(x) === i; });
          }
        } else {
          // save da versão 1.0 (só 3 fases): quem zerou lá ganhou a fase 3
          if (n >= 1 && n <= 3) p.liberadas = n;
          if (d.completo === true) p.liberadas = 4;
        }
      }
    } catch (e) { /* sem localStorage ou dado corrompido: segue o padrão */ }
    return p;
  }

  function salvarProgresso(armazenamento, progresso) {
    try {
      if (!armazenamento) return false;
      armazenamento.setItem(CHAVE_PROGRESSO, JSON.stringify(progresso));
      return true;
    } catch (e) {
      return false;
    }
  }

  function copiarProgresso(p) {
    return {
      v: VERSAO_PROGRESSO, liberadas: p.liberadas, completo: p.completo, mudo: p.mudo,
      velocidade: p.velocidade || 1, recordeArraial: p.recordeArraial || 0, vistos: (p.vistos || []).slice()
    };
  }

  function registrarVitoria(progresso, numeroFase) {
    var r = copiarProgresso(progresso);
    if (numeroFase < FASES.length) r.liberadas = Math.max(r.liberadas, numeroFase + 1);
    else r.completo = true;
    return r;
  }

  function registrarRecorde(progresso, onda) {
    var r = copiarProgresso(progresso);
    r.recordeArraial = Math.max(r.recordeArraial, onda);
    return r;
  }

  function registrarVisto(progresso, tipo) {
    if (!INIMIGOS[tipo] || progresso.vistos.indexOf(tipo) >= 0) return progresso;
    var r = copiarProgresso(progresso);
    r.vistos.push(tipo);
    return r;
  }

  var api = {
    COLUNAS: COLUNAS, LINHAS: LINHAS, VEL_NORMAL: VEL_NORMAL, X_CARRINHO: X_CARRINHO, VALOR_SOL: VALOR_SOL,
    TOTAL_FASES: TOTAL_FASES, PRIMEIRA_LENDA: PRIMEIRA_LENDA,
    PLANTAS: PLANTAS, INIMIGOS: INIMIGOS, FASES: FASES, PREMIOS: PREMIOS,
    ORDEM_PLANTAS: ORDEM_PLANTAS, ORDEM_LENDAS: ORDEM_LENDAS,
    criarEstado: criarEstado, podePlantar: podePlantar, plantar: plantar, remover: remover,
    plantaEm: plantaEm, area3x3: area3x3, explodirJaca: explodirJaca, curarBoldo: curarBoldo,
    criarInimigo: criarInimigo, trocarLinhaBebado: trocarLinhaBebado, ficarSobrio: ficarSobrio,
    dentroDeBoldo: dentroDeBoldo, coletarSol: coletarSol, criarSol: criarSol,
    estagioAbobora: estagioAbobora, encantada: encantada, velocidadeDe: velocidadeDe,
    atualizar: atualizar, verificarVitoria: verificarVitoria,
    progressoOndas: progressoOndas, marcosOndas: marcosOndas, totalInimigos: totalInimigos,
    lendasDaFase: lendasDaFase, ondaArraial: ondaArraial,
    plantasNaFase: plantasNaFase, plantasDisponiveis: plantasDisponiveis, limiteSementes: limiteSementes,
    validarEscolha: validarEscolha, temEscolha: temEscolha, timeAutomatico: timeAutomatico, MAX_SEMENTES: MAX_SEMENTES, CAPITULOS: CAPITULOS, capituloAtual: capituloAtual,
    carregarProgresso: carregarProgresso, salvarProgresso: salvarProgresso,
    registrarVitoria: registrarVitoria, registrarRecorde: registrarRecorde, registrarVisto: registrarVisto,
    progressoPadrao: progressoPadrao,
    CHAVE_PROGRESSO: CHAVE_PROGRESSO
  };

  raiz.Logica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
