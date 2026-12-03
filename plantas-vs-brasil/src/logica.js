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
  var VALOR_SOL = 25;
  var VIDA_SOL = 12; // segundos que um solzinho fica no chão
  var CHAVE_PROGRESSO = 'plantas-vs-brasil:progresso';

  var PLANTAS = {
    acai: {
      nome: 'Açaí Atirador', custo: 100, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20,
      descricao: 'Atira caroço de açaí em quem vier pelo caminho. Sem granola, porque granola é para os fracos.'
    },
    ipe: {
      nome: 'Ipê-Amarelo', custo: 50, vida: 300, recarga: 7.5,
      primeiro: 7, intervalo: 24,
      descricao: 'Florido, bonito e trabalhador: faz solzinho de graça. É o único funcionário do jardim que não pede aumento.'
    },
    jaca: {
      nome: 'Jaca-Bomba', custo: 150, vida: 9999, recarga: 35,
      pavio: 1, dano: 1800,
      descricao: 'Cai do pé com tudo e explode numa área 3×3. Quem já levou uma jaca na cabeça sabe que não é brincadeira.'
    },
    boldo: {
      nome: 'Boldo', custo: 75, vida: 400, recarga: 15,
      intervalo: 5, cura: 50,
      descricao: 'Cura a rapaziada da ressaca: recupera as plantas em volta e deixa qualquer bêbado sóbrio. Amargo, mas funciona.'
    }
  };

  var INIMIGOS = {
    curupira: { nome: 'Curupira', vida: 200, vel: VEL_NORMAL },
    saci: { nome: 'Saci', vida: 120, vel: VEL_NORMAL * 2 },
    mula: { nome: 'Mula sem Cabeça', vida: 800, vel: VEL_NORMAL * 0.7 },
    bebado: { nome: 'Bêbado', vida: 250, vel: VEL_NORMAL }
  };
  var DANO_MORDIDA = 100; // por segundo
  var INTERVALO_BEBADO = 4;
  var FATOR_SOBRIO = 0.6;
  var DURACAO_PULO = 0.9;
  var VEL_PROJETIL = 6;
  var VEL_CARRINHO = 7;

  function onda(t, inimigos, final) {
    return { t: t, inimigos: inimigos, final: !!final };
  }

  var FASES = [
    {
      numero: 1,
      nome: 'O Quintal',
      linhas: [false, false, true, false, false],
      solInicial: 150,
      sementes: ['acai'],
      premio: 'ipe',
      ondas: [
        onda(22, ['curupira']),
        onda(44, ['curupira']),
        onda(62, ['curupira']),
        onda(78, ['curupira']),
        onda(92, ['curupira']),
        onda(104, ['curupira']),
        onda(128, ['curupira', 'curupira', 'curupira'], true)
      ]
    },
    {
      numero: 2,
      nome: 'A Horta',
      linhas: [false, true, true, true, false],
      solInicial: 50,
      sementes: ['acai', 'ipe'],
      premio: 'jaca',
      ondas: [
        onda(30, ['curupira']),
        onda(50, ['curupira']),
        onda(66, ['saci']),
        onda(80, ['curupira']),
        onda(92, ['saci']),
        onda(104, ['curupira', 'curupira']),
        onda(118, ['saci']),
        onda(142, ['curupira', 'saci', 'curupira', 'saci'], true)
      ]
    },
    {
      numero: 3,
      nome: 'O Boteco da Esquina',
      linhas: [false, true, true, true, false],
      solInicial: 50,
      sementes: ['acai', 'ipe', 'jaca', 'boldo'],
      premio: 'trofeu',
      ondas: [
        onda(34, ['curupira']),
        onda(54, ['bebado']),
        onda(70, ['saci']),
        onda(84, ['curupira', 'bebado']),
        onda(100, ['mula']),
        onda(114, ['saci', 'curupira']),
        onda(126, ['bebado']),
        onda(138, ['curupira', 'saci']),
        onda(166, ['mula', 'bebado', 'curupira', 'saci', 'bebado', 'curupira'], true)
      ]
    }
  ];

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
    for (var i = 0; i < fase.ondas.length; i++) n += fase.ondas[i].inimigos.length;
    return n;
  }

  function linhasAtivasLista(estado) {
    var r = [];
    for (var i = 0; i < LINHAS; i++) if (estado.linhas[i]) r.push(i);
    return r;
  }

  /* ---------- criação do estado ---------- */
  function criarEstado(numeroFase, opcoes) {
    opcoes = opcoes || {};
    var fase = FASES[numeroFase - 1];
    if (!fase) throw new Error('Fase inexistente: ' + numeroFase);
    var linhas = (opcoes.linhas || fase.linhas).slice();
    var estado = {
      fase: fase.numero,
      linhas: linhas,
      sol: opcoes.sol != null ? opcoes.sol : fase.solInicial,
      sementes: (opcoes.sementes || fase.sementes).slice(),
      ondas: opcoes.ondas || fase.ondas,
      recargas: {},
      plantas: [],
      inimigos: [],
      projeteis: [],
      sois: [],
      carrinhos: [],
      tempo: 0,
      proximoSolCeu: opcoes.primeiroSolCeu != null ? opcoes.primeiroSolCeu : 6,
      ondaIdx: 0,
      lancados: 0,
      total: 0,
      avisouTurma: false,
      status: 'jogando',
      eventos: [],
      semente: (opcoes.semente != null ? opcoes.semente : 12345) | 0,
      proximoId: 1,
      ultimaMorte: null
    };
    for (var o = 0; o < estado.ondas.length; o++) estado.total += estado.ondas[o].inimigos.length;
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
      vida: def.vida, vidaMax: def.vida, timer: 0, idade: 0, ultimaAcao: -99
    };
    if (tipo === 'acai') p.timer = 0.6;
    if (tipo === 'ipe') p.timer = def.primeiro;
    if (tipo === 'jaca') p.timer = def.pavio;
    if (tipo === 'boldo') p.timer = def.intervalo;
    estado.plantas.push(p);
    evento(estado, 'plantou', { planta: p });
    return p;
  }

  function remover(estado, linha, col) {
    var p = plantaEm(estado, linha, col);
    if (!p || p.tipo === 'jaca') return false;
    estado.plantas.splice(estado.plantas.indexOf(p), 1);
    evento(estado, 'removeu', { planta: p });
    return true;
  }

  /* ---------- áreas 3×3 ---------- */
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

  function vivo(i) { return i.estado !== 'morrendo'; }

  function ferir(estado, inim, dano) {
    if (!vivo(inim)) return;
    inim.vida -= dano;
    inim.flash = 0.12;
    if (inim.vida <= 0) matar(estado, inim);
  }

  function matar(estado, inim) {
    if (!vivo(inim)) return;
    inim.vida = 0;
    inim.estado = 'morrendo';
    inim.morteT = 0.6;
    estado.ultimaMorte = { linha: inim.linha, x: inim.x };
    evento(estado, 'morreu', { inimigo: inim });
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

  function curarBoldo(estado, boldo) {
    var curadas = [];
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.tipo === 'jaca') continue;
      if (Math.abs(p.linha - boldo.linha) <= 1 && Math.abs(p.col - boldo.col) <= 1) {
        var antes = p.vida;
        p.vida = Math.min(p.vidaMax, p.vida + PLANTAS.boldo.cura);
        if (p.vida > antes) curadas.push(p);
      }
    }
    evento(estado, 'cura', { linha: boldo.linha, col: boldo.col, curadas: curadas.length });
    return curadas;
  }

  /* ---------- inimigos ---------- */
  function criarInimigo(estado, tipo, linha, x) {
    var def = INIMIGOS[tipo];
    var e = {
      id: estado.proximoId++, tipo: tipo, linha: linha, linhaVisual: linha,
      x: x != null ? x : X_ENTRADA, vida: def.vida, vidaMax: def.vida, vel: def.vel,
      estado: 'andando', flash: 0, morteT: 0, idade: 0,
      pulou: false, pulo: null, timerTroca: INTERVALO_BEBADO, sobrio: false
    };
    estado.inimigos.push(e);
    return e;
  }

  function plantaColidindo(estado, e) {
    var melhor = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha !== e.linha || p.tipo === 'jaca') continue;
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

  function atualizarInimigo(estado, e, dt) {
    e.idade += dt;
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
    if (!vivo(e)) {
      e.morteT -= dt;
      return;
    }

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

    if (e.estado === 'pulando') {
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
        } else {
          if (e.estado !== 'comendo') evento(estado, 'mordeu', { inimigo: e, planta: alvo });
          e.estado = 'comendo';
          alvo.vida -= DANO_MORDIDA * dt;
          if (alvo.vida <= 0) {
            removerPlanta(estado, alvo);
            e.estado = 'andando';
          }
        }
      } else {
        e.estado = 'andando';
        e.x -= e.vel * dt;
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

  function atualizarPlanta(estado, p, dt) {
    p.idade += dt;
    if (p.tipo === 'acai') {
      p.timer -= dt;
      if (p.timer <= 0) {
        if (temInimigoAFrente(estado, p)) {
          p.timer = PLANTAS.acai.intervalo;
          p.ultimaAcao = estado.tempo;
          estado.projeteis.push({ id: estado.proximoId++, linha: p.linha, x: p.col + 0.75, dano: PLANTAS.acai.dano });
          evento(estado, 'tiro', { planta: p });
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
    } else if (p.tipo === 'boldo') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = PLANTAS.boldo.intervalo;
        p.ultimaAcao = estado.tempo;
        curarBoldo(estado, p);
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
    var ativas = linhasAtivasLista(estado);
    for (var i = 0; i < onda.inimigos.length; i++) {
      var linha = escolher(estado, ativas);
      criarInimigo(estado, onda.inimigos[i], linha, X_ENTRADA + i * 0.45 + aleatorio(estado) * 0.2);
      estado.lancados++;
    }
    evento(estado, 'onda', { final: onda.final });
  }

  function atualizarOndas(estado) {
    while (estado.ondaIdx < estado.ondas.length) {
      var o = estado.ondas[estado.ondaIdx];
      if (o.final && !estado.avisouTurma && estado.tempo >= o.t - 4) {
        estado.avisouTurma = true;
        evento(estado, 'turma', {});
      }
      if (estado.tempo < o.t) break;
      lancarOnda(estado, o);
      estado.ondaIdx++;
    }
  }

  function progressoOndas(estado) {
    if (!estado.total) return 1;
    return estado.lancados / estado.total;
  }

  function marcosOndas(estado) {
    var r = [], acc = 0;
    for (var i = 0; i < estado.ondas.length; i++) {
      if (estado.ondas[i].final) r.push(acc / estado.total);
      acc += estado.ondas[i].inimigos.length;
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
        if (vivo(e) && e.linha === c.linha && e.x <= c.x + 0.5) matar(estado, e);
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
      estado.proximoSolCeu += INTERVALO_SOL_CEU;
      var ativas = linhasAtivasLista(estado);
      var linhaAlvo = escolher(estado, ativas);
      criarSol(estado, 0.6 + aleatorio(estado) * (COLUNAS - 1.2), -0.6, linhaAlvo + 0.5, 'ceu');
    }

    atualizarOndas(estado);

    var plantas = estado.plantas.slice();
    for (var p = 0; p < plantas.length; p++) {
      if (estado.plantas.indexOf(plantas[p]) >= 0) atualizarPlanta(estado, plantas[p], dt);
    }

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
        evento(estado, 'acerto', { inimigo: acertou, linha: pr.linha, x: pr.x });
        estado.projeteis.splice(j, 1);
      } else if (pr.x > COLUNAS + 0.6) {
        estado.projeteis.splice(j, 1);
      }
    }

    for (var m = 0; m < estado.inimigos.length; m++) atualizarInimigo(estado, estado.inimigos[m], dt);
    estado.inimigos = estado.inimigos.filter(function (i) { return vivo(i) || i.morteT > 0; });

    atualizarCarrinhos(estado, dt);
    verificarCasa(estado);
    atualizarSois(estado, dt);
    verificarVitoria(estado);
    return estado;
  }

  function verificarVitoria(estado) {
    if (estado.status !== 'jogando') return false;
    if (estado.ondaIdx < estado.ondas.length) return false;
    for (var i = 0; i < estado.inimigos.length; i++) if (vivo(estado.inimigos[i])) return false;
    estado.status = 'vitoria';
    evento(estado, 'vitoria', { premio: FASES[estado.fase - 1].premio, onde: estado.ultimaMorte });
    return true;
  }

  /* ---------- progresso salvo ---------- */
  function progressoPadrao() {
    return { liberadas: 1, completo: false, mudo: false };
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
        if (n >= 1 && n <= FASES.length) p.liberadas = n;
        p.completo = d.completo === true;
        p.mudo = d.mudo === true;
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

  function registrarVitoria(progresso, numeroFase) {
    var r = { liberadas: progresso.liberadas, completo: progresso.completo, mudo: progresso.mudo };
    if (numeroFase < FASES.length) r.liberadas = Math.max(r.liberadas, numeroFase + 1);
    else r.completo = true;
    return r;
  }

  var api = {
    COLUNAS: COLUNAS, LINHAS: LINHAS, VEL_NORMAL: VEL_NORMAL, X_CARRINHO: X_CARRINHO,
    PLANTAS: PLANTAS, INIMIGOS: INIMIGOS, FASES: FASES,
    criarEstado: criarEstado, podePlantar: podePlantar, plantar: plantar, remover: remover,
    plantaEm: plantaEm, area3x3: area3x3, explodirJaca: explodirJaca, curarBoldo: curarBoldo,
    criarInimigo: criarInimigo, trocarLinhaBebado: trocarLinhaBebado, ficarSobrio: ficarSobrio,
    dentroDeBoldo: dentroDeBoldo, coletarSol: coletarSol, criarSol: criarSol,
    atualizar: atualizar, verificarVitoria: verificarVitoria,
    progressoOndas: progressoOndas, marcosOndas: marcosOndas, totalInimigos: totalInimigos,
    carregarProgresso: carregarProgresso, salvarProgresso: salvarProgresso,
    registrarVitoria: registrarVitoria, progressoPadrao: progressoPadrao,
    CHAVE_PROGRESSO: CHAVE_PROGRESSO
  };

  raiz.Logica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
