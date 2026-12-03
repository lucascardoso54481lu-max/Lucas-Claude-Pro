/* ===== Campo: motor 2D de partida (simulação em campo e modo jogável) =====
   Coordenadas em metros: x de 0 a 105 (comprimento), y de 0 a 68 (largura).
   Time 0 ataca para a direita (x = 105), time 1 ataca para a esquerda (x = 0). */
(function (global) {
  'use strict';
  // 9.1: atrito de rolagem da bola (antes 1,15). Com atrito menor, o mesmo passe sai mais lento e chega igual.
  const FR = .85;
  const L = 105, W = 68, HL = L / 2, HW = W / 2, GW = 7.32, GY1 = HW - GW / 2, GY2 = HW + GW / 2, GH = 2.44;
  const DT = 1 / 60;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hyp = Math.hypot;
  const TAC = {
    off: { push: 7, shootR: 30, passFwd: 1.25, press: 1.2 },
    bal: { push: 0, shootR: 27, passFwd: 1, press: 1 },
    def: { push: -8, shootR: 23, passFwd: .8, press: .9 },
    cnt: { push: -5, shootR: 28, passFwd: 1.5, press: .95 }
  };
  /* 11.1: níveis de dificuldade = jeito de jogar da IA (não as estrelas dos jogadores). Valem para o time adversário
     (lado 1); o seu time e os seus companheiros continuam como sempre (nível 3).
     think: tempo para decidir (×) · erro/chute: erro de passe e de chute (×) · ruido: erro na escolha da jogada (×)
     press: pressão e bote (×) · ataque: corridas em profundidade e bolas enfiadas (×) · bote/corte: desarme e corte (×)
     gkReac: reação do goleiro (+ s) · gkDef: chance de defesa (+) · marca: marcação mais colada (+)
     atira: vontade de chutar quando há chance (×) · sqMin: qualidade mínima para chutar · shootR: distância de chute (+ m) · corre: correr na pressão (×) · refaz: passos entre
     reavaliações da marcação e do apoio */
  const NIVEIS = {
    1: { nome: 'Extra fácil', think: 2.1, erro: 2.1, chute: 2.1, ruido: 2.8, press: .62, ataque: .3, bote: .45, corte: .5, gkReac: .13, gkDef: -.24, marca: -.28, atira: .7, sqMin: .03, shootR: -6, corre: .84, refaz: 22 },
    2: { nome: 'Fácil', think: 1.5, erro: 1.5, chute: 1.5, ruido: 1.8, press: .8, ataque: .6, bote: .72, corte: .75, gkReac: .06, gkDef: -.11, marca: -.13, atira: .85, sqMin: .05, shootR: -3, corre: .92, refaz: 14 },
    3: { nome: 'Médio', think: 1, erro: 1, chute: 1, ruido: 1, press: 1, ataque: 1, bote: 1, corte: 1, gkReac: 0, gkDef: 0, marca: 0, atira: 1, sqMin: .08, shootR: 0, corre: 1, refaz: 8 },
    4: { nome: 'Difícil', think: .75, erro: .68, chute: .68, ruido: .55, press: 1.15, ataque: 1.35, bote: 1.2, corte: 1.15, gkReac: -.03, gkDef: .05, marca: .1, atira: 1.4, sqMin: .065, shootR: 1, corre: 1.04, refaz: 6 },
    5: { nome: 'Astro mundial', think: .56, erro: .44, chute: .45, ruido: .28, press: 1.3, ataque: 1.7, bote: 1.35, corte: 1.3, gkReac: -.05, gkDef: .09, marca: .18, atira: 1.8, sqMin: .05, shootR: 2, corre: 1.08, refaz: 4 }
  };
  const NV3 = NIVEIS[3];
  const nvDe = T => (T && T.nv) || NV3;
  // tática do time: estilo base + ajustes do modo Manager (linha, pressão, passes, chutes) + nível da IA
  const tacOf = T => {
    const b = TAC[T.tac] || TAC.bal, x = T.tacX, nv = nvDe(T);
    if (T._tc && T._tk === T.tac && T._tx === x && T._tn === nv) return T._tc;
    const t = x ? { push: b.push + (x.push || 0), shootR: b.shootR + (x.shootR || 0), passFwd: b.passFwd * (x.passFwd || 1), press: b.press * (x.press || 1) } : { ...b };
    t.press *= nv.press; t.shootR += nv.shootR;
    T._tc = t; T._tk = T.tac; T._tx = x; T._tn = nv;
    return t;
  };
  const statOf = s => {
    s = clamp(s || 1, 1, 6);
    return { s, spd: 5.95 + s * .33, passErr: .16 - s * .022, shotErr: .135 - s * .016, gk: .36 + s * .052, iq: .55 + s * .075 };
  };

  /* ---------- jogadores 2D (visão panorâmica) ----------
     9.3: boneco com esqueleto. Cada quadro é uma pose (pernas, braços, tronco e pulo); as animações
     são poses-chave interpoladas e cada quadro pronto fica guardado numa imagem pequena.
     Os pés ficam sempre no chão: a altura do quadril sai da perna mais esticada. */
  const LOOK0 = { sk: '#e8b48a', hc: '#1a1a1a', hs: 0, bd: false };
  const NQ = 12;   // quadros da corrida antigos (só para chamadas antigas com número)
  const NI = 30, NF = 16;   // 11.2: poses da respiração parado / goleiro pronto (antes 8) e da comemoração (antes 6)
  const NR = 24;   // quadros por passada da corrida
  // 10.0: amplitude da passada e quadros por passada de cada uma: 0 = trote, 1 = sprint; 11.1: 2 = caminhada (passo curto)
  // 11.2: poses por passada calculadas para trocar de desenho a cada quadro numa tela de 60 Hz (antes 18/24/16,
  // ou seja ~20–40 desenhos por segundo): trote 56, sprint 36, caminhada 46
  const AMPS = [.66, 1, .4], NRA = [56, 36, 46];
  // pontas de um icosaedro normalizadas (os 12 gomos da bola)
  const ICO = (() => { const f = (1 + Math.sqrt(5)) / 2, v = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]]; return v.map(p => { const m = Math.hypot(p[0], p[1], p[2]); return [p[0] / m, p[1] / m, p[2] / m] }) })();
  // medidas (em u = R/10): coxa, canela, altura do tornozelo, ombro acima do quadril, braço e antebraço
  const CX = 6.6, CN = 6.4, TORN = .9, OMB = 9.4, BR1 = 4.4, BR2 = 4.0;
  /* pose: l = pernas [perto, longe] como [coxa, dobra do joelho, ponta do pé];
     a = braços [perto, longe] como [ombro, cotovelo]; lean = tronco; j = sobe (−) / desce (+);
     rot = giro do corpo inteiro (mergulho, carrinho, queda), aplicado na hora de desenhar */
  const PZ = (l, a, lean, j, o) => Object.assign({ l, a, lean: lean || 0, j: j || 0, rot: 0 }, o || {});
  const POS = {
    parado: PZ([[.08, .1, 0], [-.06, .08, 0]], [[.16, .38], [-.12, .32]]),
    parado2: PZ([[.08, .16, 0], [-.06, .14, 0]], [[.22, .5], [-.07, .44]], .02, .1),
    gkPronto: PZ([[.34, .72, 0], [-.2, .58, 0]], [[.78, .55], [.58, .5]], .16),
    gkPronto2: PZ([[.36, .8, 0], [-.22, .64, 0]], [[.86, .6], [.66, .55]], .19, .12),
    recua: PZ([[-.45, .95, .2], [.1, .22, 0]], [[-.35, .8], [.75, .55]], -.03),
    prep: PZ([[-.95, 1.65, .35], [.16, .28, 0]], [[-.65, .85], [1.15, .5]], -.08),
    contato: PZ([[.32, .45, .45], [.02, .24, 0]], [[-.95, .7], [.95, .55]], .07),
    alto: PZ([[1.3, .22, .25], [-.12, .18, 0]], [[-.9, .8], [.45, .6]], -.14),
    volta: PZ([[.55, .95, .3], [0, .22, 0]], [[-.3, .8], [.28, .8]]),
    passe0: PZ([[.3, .4, .25], [.02, .22, 0]], [[-.5, .8], [.5, .6]], .05),
    passe1: PZ([[.8, .28, .2], [-.05, .18, 0]], [[-.55, .8], [.38, .7]], -.05),
    passe2: PZ([[.3, .65, .2], [0, .18, 0]], [[-.2, .7], [.2, .6]]),
    meio: PZ([[.6, 1.15, 0], [.5, 1.05, 0]], [[.65, .5], [.55, .5]], .25),
    agacha: PZ([[1.15, 2.3, 0], [1.05, 2.2, 0]], [[.95, .3], [.85, .3]], .45),
    levanta: PZ([[.55, 1.0, 0], [.45, .9, 0]], [[.75, 1.4], [.6, 1.4]], .18),
    recebe: PZ([[.12, .2, 0], [-.08, .15, 0]], [[1.15, .75], [1.0, .75]], .04),
    peito: PZ([[.1, .15, 0], [-.08, .12, 0]], [[.75, 1.55], [.6, 1.55]]),
    alcanca: PZ([[.14, .35, .3], [-.1, .25, .3]], [[2.6, .2], [2.45, .2]], -.05, -1.6),
    agarra: PZ([[.1, .3, .2], [-.08, .22, .2]], [[2.3, .55], [2.15, .55]], 0, -.8),
    carga: PZ([[.42, .95, 0], [.26, .82, 0]], [[1.2, .5], [1, .5]], .25),
    impulso: PZ([[-.15, .2, .4], [.35, .5, .3]], [[2.2, .15], [2.05, .15]], 0, -.6, { rot: .45 }),
    esticado: PZ([[-.3, .25, .5], [.25, .3, .5]], [[2.65, .05], [2.5, .05]], 0, -.4, { rot: 1 }),
    deitado: PZ([[-.2, .4, .4], [.3, .5, .4]], [[2.45, .1], [2.3, .1]], 0, 0, { rot: 1.08 }),
    lancaMeio: PZ([[.12, .22, 0], [-.08, .18, 0]], [[-1.2, 1.2], [.7, 1.3]], -.05),
    lanca0: PZ([[.15, .25, 0], [-.1, .2, 0]], [[-2.5, .7], [.6, 1.2]], -.12),
    lanca1: PZ([[.25, .3, .1], [-.15, .25, 0]], [[1.7, .12], [.2, .8]], .14),
    lanca2: PZ([[.12, .2, 0], [-.08, .15, 0]], [[.9, .4], [-.1, .6]], .06),
    carrinho: PZ([[1.42, 0, -.15], [1.3, 2.6, 0]], [[-1.75, .25], [-1.2, .4]], -.6, 0, { rot: .12 }),
    caido: PZ([[.75, .5, 0], [.4, .7, 0]], [[1.9, .4], [-1.3, .5]], -.3, 0, { rot: -.35 }),
    festaChao: PZ([[.2, .55, 0], [-.12, .45, 0]], [[1.6, 1.2], [1.4, 1.2]], .05, .3),
    festaAr: PZ([[.3, .7, .35], [-.25, .6, .35]], [[2.75, .1], [2.6, .1]], -.06, -1.2)
  };
  // ações: poses-chave [momento 0–1, pose]; S = quantos quadros diferentes a ação tem
  // (11.2: S = duração da ação × 60, para a ação ter um desenho novo a cada quadro de 60 Hz)
  const ACAO = {
    prep: { S: 8, k: [[0, 'parado'], [.5, 'recua'], [1, 'prep']] },
    chute: { S: 30, k: [[0, 'prep'], [.16, 'contato'], [.42, 'alto'], [.7, 'volta'], [1, 'parado']] },
    passe: { S: 21, k: [[0, 'passe0'], [.35, 'passe1'], [.7, 'passe2'], [1, 'parado']] },
    pegaChao: { S: 36, k: [[0, 'parado'], [.25, 'meio'], [.5, 'agacha'], [.78, 'levanta'], [1, 'peito']] },
    alto: { S: 30, k: [[0, 'parado'], [.32, 'alcanca'], [.62, 'agarra'], [1, 'peito']] },
    segura: { S: 17, k: [[0, 'parado'], [.5, 'recebe'], [1, 'peito']] },
    mergulho: { S: 42, k: [[0, 'carga'], [.2, 'impulso'], [.5, 'esticado'], [.8, 'deitado'], [1, 'deitado']] },
    // 15.1: depois do mergulho ele fica um instante no chão e levanta (antes ficava de pé num quadro só)
    levantaMg: { S: 36, k: [[0, 'deitado'], [.3, 'deitado'], [.65, 'agacha'], [1, 'gkPronto']] },
    arma: { S: 18, k: [[0, 'peito'], [.5, 'lancaMeio'], [1, 'lanca0']] },
    repoe: { S: 24, k: [[0, 'lanca0'], [.28, 'lanca1'], [.62, 'lanca2'], [1, 'parado']] }
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  function mix(A, B, t) {
    const L2 = (x, y) => x.map((v, i) => lerp(v, y[i] || 0, t));
    return { l: [L2(A.l[0], B.l[0]), L2(A.l[1], B.l[1])], a: [L2(A.a[0], B.a[0]), L2(A.a[1], B.a[1])], lean: lerp(A.lean, B.lean, t), j: lerp(A.j, B.j, t), rot: lerp(A.rot, B.rot, t) };
  }
  // altura do quadril (em u) para os pés ficarem no chão
  const altPerna = lp => CX * Math.cos(lp[0]) + CN * Math.cos(lp[0] - lp[1]);
  const quadrilY = P => -(Math.max(altPerna(P.l[0]), altPerna(P.l[1])) + TORN) + P.j;
  /* corrida: f = fase (0–1), amp = amplitude (trote curto até sprint). Coxa balança; o joelho dobra muito
     na volta da perna e pouco no apoio; a ponta do pé desce na volta; braço oposto à perna. */
  function poseCorre(f, amp) {
    if (amp == null) amp = 1;
    const ph = f * 6.2832, s = Math.sin(ph), c = Math.cos(ph);
    const perna = sg => { const s1 = s * sg, rec = Math.max(0, c * sg); return [(s1 > 0 ? s1 * .95 : s1 * .58) * amp - .03, .2 + rec * (.45 + .95 * amp) + Math.max(0, -s1) * .32 * amp, rec * .6 * amp] };
    const braco = sg => { const s1 = s * sg; return [-s1 * .9 * amp + .05, 1.15 + .1 * amp + Math.max(0, -s1) * .45 * amp] };
    return { l: [perna(1), perna(-1)], a: [braco(1), braco(-1)], lean: .06 * amp, j: (-(.5 - .5 * Math.cos(2 * ph)) * 1.1 + .2) * amp, rot: 0 };
  }
  /* comprimento da passada (em u) de cada amplitude, medido na própria pose: quanto o pé de apoio
     anda para trás enquanto está no chão. Com isso a cadência casa com a velocidade e o pé não patina. */
  const PASSADA = AMPS.map(amp => {
    let mn = 1e9, mx = -1e9;
    for (let i = 0; i < 240; i++) {
      const P = poseCorre(i / 240, amp), l = P.l[0], x = Math.sin(l[0]) * CX + Math.sin(l[0] - l[1]) * CN;
      if (altPerna(P.l[0]) >= altPerna(P.l[1])) { mn = Math.min(mn, x); mx = Math.max(mx, x) }
    }
    return 2 * (mx - mn);
  });
  function poseAcao(nome, q) {
    const A = ACAO[nome]; if (!A) return POS.parado;
    const t = clamp(q / A.S, 0, 1), k = A.k;
    let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
    const [t0, n0] = k[i], [t1, n1] = k[i + 1], x = clamp((t - t0) / ((t1 - t0) || 1), 0, 1);
    return mix(POS[n0], POS[n1], x * x * (3 - 2 * x));   // suaviza a entrada e a saída de cada trecho
  }
  /* nome do quadro: 'r7' corrida, 'i3' parado respirando, 'g3' goleiro pronto, 'f4' comemoração,
     'Achute@9' ação no passo 9, ou o nome de uma pose ('carrinho', 'caido', 'peito'). Números antigos: 0–11 corrida, 12 parado. */
  const POSE_Q = new Map();
  function poseDe(fr) {
    let P = POSE_Q.get(fr);
    if (P) return P;
    if (typeof fr === 'number') P = fr < NQ ? poseCorre(fr / NQ) : POS.parado;
    else {
      const c0 = fr[0], n = +fr.slice(1);
      if (c0 === 'r') { const q = fr.slice(1).split(':'); P = q.length > 1 ? poseCorre(+q[1] / NRA[+q[0]], AMPS[+q[0]]) : poseCorre(n / NR) }
      else if (c0 === 'i') P = mix(POS.parado, POS.parado2, (1 - Math.cos(n / NI * 6.2832)) / 2);
      else if (c0 === 'g') P = mix(POS.gkPronto, POS.gkPronto2, (1 - Math.cos(n / NI * 6.2832)) / 2);
      else if (c0 === 'f') P = mix(POS.festaChao, POS.festaAr, n / NF);
      else if (c0 === 'A') { const at = fr.indexOf('@'); P = poseAcao(fr.slice(1, at), +fr.slice(at + 1)) }
      else P = POS[fr] || POS.parado;
    }
    POSE_Q.set(fr, P);
    return P;
  }
  // posição do número nas costas (em u, a partir dos pés), acompanhando o tronco
  function numPos(P) {
    const hy = quadrilY(P), x = -1.3, y = -6.2, c = Math.cos(P.lean), s = Math.sin(P.lean);
    return [x * c - y * s, hy + x * s + y * c];
  }
  function lookOf(p) {
    if (p._lr !== p.ref || p._lm !== !!p.manga) {
      p._lr = p.ref; p._lm = !!p.manga; p._key = null;
      const b = (global.aparencia && p.ref ? global.aparencia(p.ref) : null) || LOOK0;
      p._lk = p.manga ? Object.assign({}, b, { manga: true }) : b;
    }
    return p._lk;
  }
  const escurece = (hex, k) => { const n = parseInt(String(hex).slice(1), 16); if (isNaN(n)) return hex; const f = v => Math.round(v * (1 - k)); return 'rgb(' + f(n >> 16 & 255) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')' };
  const clareia = (hex, k) => { const n = parseInt(String(hex).slice(1), 16); if (isNaN(n)) return hex; const f = v => Math.round(v + (255 - v) * k); return 'rgb(' + f(n >> 16 & 255) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')' };
  /* 10.1: orçamento de pixels do canvas pela capacidade do aparelho (núcleos e memória); a densidade
     sai de orçamento ÷ área da tela, então celular pequeno usa a densidade toda e tablet fica mais leve */
  function orcPadrao() {
    const n = (global.navigator && navigator.hardwareConcurrency) || 4, m = (global.navigator && navigator.deviceMemory) || 4;
    return n >= 8 && m >= 6 ? 3.2e6 : n >= 6 || m >= 4 ? 2.5e6 : n >= 4 ? 1.9e6 : 1.4e6;
  }
  const figW = R => Math.ceil(R * 3.3), figH = R => Math.ceil(R * 4.2), figPe = R => R / 10 * 1.6;
  /* 10.0: no campo o boneco é desenhado em camadas: cabelo de trás (de cada jogador), corpo com os braços
     (compartilhado entre jogadores do mesmo time com a mesma pele) e frente da cabeça (de cada jogador).
     parte: 'tudo' | 'corpo' | 'cabTras' | 'cabFrente' */
  function figura(lk, kit, gk, gkc, fr, R, num, parte) {
    parte = parte || 'tudo';
    const cab = parte === 'cabTras' || parte === 'cabFrente', tudo = parte === 'tudo';
    const P = cab ? POS.parado : poseDe(fr);
    const u = R / 10, Wd = cab ? cabW(R) : figW(R), Hd = cab ? cabH(R) : figH(R), c = document.createElement('canvas');
    c.width = Wd; c.height = Hd;
    const g = c.getContext('2d');
    // na cabeça, o centro dela cai em CAB0 (cabX, cabY); senão a origem fica nos pés
    if (cab) g.translate(cabX(R) - u * .7, cabY(R) + u * 16.2); else g.translate(Wd / 2, Hd - figPe(R));
    g.lineCap = 'round'; g.lineJoin = 'round';
    const shirt = gk ? gkc : kit.a, det = gk ? '#111' : kit.b, shorts = gk ? '#1f2937' : (kit.b === kit.a ? '#1f2937' : kit.b), sock = gk ? gkc : kit.a;
    const OL = 'rgba(24,18,16,.5)', OLW = Math.max(1, u * .7), hipY = cab ? 0 : quadrilY(P) * u;
    const linha = (pts, w, cor) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke() };
    const bola = (x, y, r, cor, borda) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); if (borda) { g.strokeStyle = OL; g.lineWidth = OLW * .8; g.stroke() } };
    const perna = (k, dark) => {
      const [a, bend, pf] = P.l[k], hx = (k ? .6 : -.6) * u, hy = hipY;
      const kx = hx + Math.sin(a) * CX * u, ky = hy + Math.cos(a) * CX * u, fx = kx + Math.sin(a - bend) * CN * u, fy = ky + Math.cos(a - bend) * CN * u;
      const sk = dark ? escurece(lk.sk, .2) : lk.sk, meia = dark ? escurece(sock, .2) : sock, calc = dark ? escurece(shorts, .2) : shorts;
      const mx = kx + (fx - kx) * .3, my = ky + (fy - ky) * .3, cx2 = hx + (kx - hx) * .45, cy2 = hy + (ky - hy) * .45;
      linha([[hx, hy], [kx, ky], [fx, fy]], u * 3.2 + OLW, OL);
      linha([[hx, hy], [kx, ky]], u * 3.2, sk);
      linha([[kx, ky], [mx, my]], u * 2.8, sk);
      linha([[mx, my], [fx, fy]], u * 3, meia);
      g.strokeStyle = dark ? escurece(det, .2) : det; g.lineWidth = u * .5; g.beginPath();   // listra da meia
      g.moveTo(mx + (fx - mx) * .12 - (fy - my) * .0, my + (fy - my) * .12); g.lineTo(mx + (fx - mx) * .2, my + (fy - my) * .2); g.stroke();
      // barra do calção acompanha a coxa
      linha([[hx, hy], [cx2, cy2]], u * 4.2 + OLW, OL); linha([[hx, hy], [cx2, cy2]], u * 4.2, calc);
      // chuteira presa ao tornozelo, seguindo a canela; a ponta desce conforme o pé
      let dx = fx - kx, dy = fy - ky; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const cs = Math.cos(pf), sn = Math.sin(pf), ox = dy * cs + dx * sn, oy = dy * sn - dx * cs;
      const ch = lk.chut || '#151515', cor = dark ? escurece(ch, .3) : ch;
      const hx2 = fx - ox * u * .8 + dx * u * .45, hy2 = fy - oy * u * .8 + dy * u * .45, tx2 = fx + ox * u * 2.6 + dx * u * .75, ty2 = fy + oy * u * 2.6 + dy * u * .75;
      linha([[fx - dx * u * .25, fy - dy * u * .25], [hx2, hy2], [tx2, ty2]], u * 2.5 + OLW, OL);
      linha([[fx - dx * u * .25, fy - dy * u * .25], [hx2, hy2], [tx2, ty2]], u * 2.5, cor);
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = u * .5; g.beginPath(); g.moveTo(hx2 - dx * u * .55 + ox * u * .6, hy2 - dy * u * .55 + oy * u * .6); g.lineTo(tx2 - dx * u * .6 - ox * u * .3, ty2 - dy * u * .6 - oy * u * .3); g.stroke();   // brilho
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = u * .55; g.beginPath(); g.moveTo(hx2 + dx * u * .95, hy2 + dy * u * .95); g.lineTo(tx2 + dx * u * .85, ty2 + dy * u * .85); g.stroke();   // sola
    };
    // braço no referencial do tronco (ombro em 0, −OMB)
    const braco = (k, dark) => {
      const [a, cot] = P.a[k], sx = (k ? .3 : -.3) * u, sy = -OMB * u;
      const ex = sx + Math.sin(a) * BR1 * u, ey = sy + Math.cos(a) * BR1 * u, hx = ex + Math.sin(a + cot) * BR2 * u, hy = ey + Math.cos(a + cot) * BR2 * u;
      const mg = lk.manga || gk, cam = dark ? escurece(shirt, .22) : shirt, sk = dark ? escurece(lk.sk, .2) : lk.sk;
      linha([[sx, sy], [ex, ey], [hx, hy]], u * 2.6 + OLW, OL);
      linha([[ex, ey], [hx, hy]], u * (mg ? 2.6 : 2.3), mg ? cam : sk);
      linha([[sx, sy], [ex, ey]], u * 3, cam);
      if (mg && !gk) linha([[ex + (hx - ex) * .8, ey + (hy - ey) * .8], [ex + (hx - ex) * .9, ey + (hy - ey) * .9]], u * 2.7, dark ? escurece(det, .2) : det);   // punho
      if (lk.munh && !gk) linha([[ex + (hx - ex) * .64, ey + (hy - ey) * .64], [ex + (hx - ex) * .8, ey + (hy - ey) * .8]], u * 2.7, dark ? escurece(lk.munh, .2) : lk.munh);
      const mao = gk ? '#f8fafc' : lk.luva || lk.sk;
      bola(hx, hy, u * (gk ? 1.8 : lk.luva ? 1.5 : 1.35), dark ? escurece(mao, .2) : mao, true);
    };
    // cabeça (no referencial do tronco)
    const hx = u * .7, hy = -u * 16.2, hr = u * 5.2, hc = lk.hc || '#1a1a1a', hs = lk.hs | 0;
    const hcE = escurece(hc, .3), hcC = clareia(hc, .18);
    const contorno = (fn, w) => { g.save(); g.strokeStyle = OL; g.lineWidth = w || OLW; fn(); g.stroke(); g.restore() };
    // capa de cabelo: preenche a cabeça acima da linha do cabelo (f = testa, b = nuca, em raios)
    const capa = (f, b, alpha, rr) => {
      g.save(); g.beginPath(); g.arc(hx, hy, hr * (rr || 1.07), 0, 6.2832); g.clip();
      if (alpha) g.globalAlpha = alpha;
      g.fillStyle = hc; g.beginPath();
      g.moveTo(hx + hr * 1.3, hy + hr * f - hr * .05); g.lineTo(hx + hr * .72, hy + hr * f);
      g.quadraticCurveTo(hx + hr * .2, hy + hr * (f - .12), hx - hr * .12, hy + hr * (f + .14));
      g.quadraticCurveTo(hx - hr * .52, hy + hr * (b * .55), hx - hr * .58, hy + hr * b);
      g.lineTo(hx - hr * 1.3, hy + hr * b); g.lineTo(hx - hr * 1.3, hy - hr * 1.4); g.lineTo(hx + hr * 1.3, hy - hr * 1.4); g.closePath(); g.fill();
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.ellipse(hx + hr * .1, hy - hr * .78, hr * .5, hr * .14, -.25, 0, 6.2832); g.fill();   // brilho
      g.restore();
    };
    /* 10.0: cada corte tem penteados relacionados (lk.hv). 0 = o desenho de antes. */
    const hv = lk.hv | 0;
    const compridoTras = (ondas) => {   // cai atrás da cabeça até os ombros (por trás do pescoço e da camisa)
      g.beginPath(); g.moveTo(hx - hr * .1, hy - hr * .98);
      g.bezierCurveTo(hx - hr * 1.35, hy - hr * .85, hx - hr * 1.4, hy + hr * .6, hx - hr * 1.25, hy + hr * 1.5);
      g.quadraticCurveTo(hx - hr * .85, hy + hr * 1.72, hx - hr * .4, hy + hr * 1.45);
      g.quadraticCurveTo(hx - hr * .15, hy + hr * .9, hx - hr * .1, hy + hr * .3); g.closePath(); g.fill();
      if (ondas) for (let k = 0; k < 4; k++) bola(hx - hr * (1.3 - (k % 2) * .08), hy + hr * (-.2 + k * .48), hr * .26, hc, false);   // ondas na borda
      contorno(() => { g.beginPath(); g.moveTo(hx - hr * .9, hy - hr * .7); g.bezierCurveTo(hx - hr * 1.38, hy - hr * .2, hx - hr * 1.38, hy + hr * .8, hx - hr * 1.25, hy + hr * 1.5); g.quadraticCurveTo(hx - hr * .85, hy + hr * 1.72, hx - hr * .4, hy + hr * 1.45) });
      g.strokeStyle = hcE; g.lineWidth = hr * .07; g.beginPath(); g.moveTo(hx - hr * .75, hy + hr * .1); g.quadraticCurveTo(hx - hr * .95, hy + hr * .8, hx - hr * .85, hy + hr * 1.4); g.stroke();
    };
    const cachos = (a0, a1, n, rr, rc, extra) => {   // volume de cachos num arco (ângulos em π), só em cima e atrás
      const L = [];
      for (let k = 0; k <= n; k++) { const an = Math.PI * (a0 + (a1 - a0) * k / n), fr2 = an > Math.PI * 1.7; L.push([hx + Math.cos(an) * hr * (fr2 ? rr - .07 : rr), hy + Math.sin(an) * hr * (fr2 ? rr - .07 : rr), hr * (fr2 ? rc * .78 : rc)]) }
      if (extra) extra.forEach(e => L.push([hx + hr * e[0], hy + hr * e[1], hr * e[2]]));
      g.save(); g.strokeStyle = OL; g.lineWidth = OLW * 2; L.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke() }); g.restore();
      g.fillStyle = hc; L.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill() });
      g.strokeStyle = hcE; g.lineWidth = hr * .07; L.forEach(([x, y, r]) => { g.beginPath(); g.arc(x + r * .1, y + r * .1, r * .45, .6, 4.2); g.stroke() });
    };
    const coque = (x, y, r) => { bola(hx + hr * x, hy + hr * y, hr * r, hc, true); g.strokeStyle = hcE; g.lineWidth = hr * .07; g.beginPath(); g.arc(hx + hr * x, hy + hr * y, hr * r * .55, .4, 3.6); g.stroke() };
    const cabeloTras = () => {
      g.fillStyle = hc;
      if (hs === 2) compridoTras(hv === 2);
      else if (hs === 9 && hv === 2) compridoTras(false);   // meio coque: o resto do cabelo solto
      else if (hs === 9 && hv === 1) coque(-1.12, .3, .42);   // coque baixo, na nuca
      else if (hs === 7 && hv !== 2) {   // dreads: fios caindo da parte de trás da cabeça (curtos: até a nuca)
        const comp = hv === 1 ? .55 : 1;
        for (let k = 0; k < 5; k++) {
          const an = Math.PI * (1.62 - k * .15), x0 = hx + Math.cos(an) * hr * .85, y0 = hy + Math.sin(an) * hr * .85;
          const x1 = hx - hr * (.55 + k * .17), y1 = y0 + (hy + hr * (1.4 + (k % 2) * .15 - k * .05) - y0) * comp, cx = Math.min(x0, x1) - hr * .32, cy = (y0 + y1) / 2;
          const fio = (w, cor) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke() };
          fio(hr * .28 + OLW, OL); fio(hr * .28, k % 2 ? hc : hcC);
        }
      } else if (hs === 8) {   // rabo de cavalo: baixo, alto ou trançado
        g.lineCap = 'round';
        const y0 = hv === 1 ? -.85 : -.3, x0 = hv === 1 ? -.72 : -.95;
        const curva = () => { g.beginPath(); g.moveTo(hx + hr * x0, hy + hr * y0); g.quadraticCurveTo(hx - hr * 1.8, hy + hr * (y0 + .25), hx - hr * 1.5, hy + hr * (y0 + 1.35)) };
        const rabo = (w, cor) => { g.strokeStyle = cor; g.lineWidth = w; curva(); g.stroke() };
        if (hv === 2) {   // trança: gomos ao longo do rabo
          for (let k = 0; k <= 5; k++) { const t = k / 5, it = 1 - t, x = it * it * x0 + 2 * it * t * -1.8 + t * t * -1.5, y = it * it * y0 + 2 * it * t * (y0 + .25) + t * t * (y0 + 1.35); g.save(); g.translate(hx + hr * x, hy + hr * y); g.rotate(.9 + t * .6 + (k % 2 ? .35 : -.35)); g.fillStyle = hc; g.beginPath(); g.ellipse(0, 0, hr * .27, hr * .18, 0, 0, 6.2832); g.fill(); g.strokeStyle = OL; g.lineWidth = OLW * .8; g.stroke(); g.restore() }
        } else { rabo(hr * .55 + OLW, OL); rabo(hr * .55, hc); rabo(hr * .16, hcC) }
      } else if (hs === 4) {   // black: clássico, alto (high top) ou curto
        const [ex, ey, rx, ry] = hv === 1 ? [-.1, -.75, 1.18, 1.45] : hv === 2 ? [-.2, -.25, 1.2, 1.12] : [-.25, -.38, 1.4, 1.3];
        g.beginPath(); g.ellipse(hx + hr * ex, hy + hr * ey, hr * rx, hr * ry, 0, 0, 6.2832); g.fill();
        contorno(() => { g.beginPath(); g.ellipse(hx + hr * ex, hy + hr * ey, hr * rx, hr * ry, 0, 0, 6.2832) });
      } else if (hs === 10) {   // cacheado: volume, curto, na régua (laterais baixas) ou longo
        if (hv === 1) cachos(.82, 1.83, 7, .97, .34);
        else if (hv === 2) cachos(1.12, 1.84, 5, 1.0, .4);
        else if (hv === 3) cachos(.6, 1.83, 9, 1.05, .46, [[-1.05, 1.15, .42], [-.7, 1.4, .38], [-1.3, .7, .4]]);
        else cachos(.78, 1.83, 7, 1.02, .46);
      }
    };
    const cabeloFrente = () => {
      if (hs === 5) {   // careca: lisa, calvície (cabelo só dos lados e atrás) ou sombra de máquina
        if (hv === 1) { g.save(); g.beginPath(); g.rect(hx - hr * 1.5, hy - hr * .2, hr * 1.42, hr * 2); g.clip(); capa(-.2, .5); g.restore() }   // só atrás da orelha
        else if (hv === 2) capa(-.48, .3, .2, 1.01);
        g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(hx + hr * .05, hy - hr * .7, hr * .45, hr * .16, -.3, 0, 6.2832); g.fill(); return;
      }
      if (hs === 1) {   // raspado: máquina 2, máquina 0, militar (topo mais cheio) ou com risquinho
        capa(-.48, .3, [.55, .28, .25, .55][hv] || .55, 1.02);
        if (hv === 2) { g.save(); g.beginPath(); g.rect(hx - hr * 1.5, hy - hr * 1.6, hr * 3, hr * .95); g.clip(); capa(-.48, .3, .9, 1.03); g.restore() }
        if (hv === 3) { g.strokeStyle = lk.sk; g.lineWidth = hr * .09; g.beginPath(); g.moveTo(hx - hr * .75, hy - hr * .25); g.lineTo(hx - hr * .15, hy - hr * .62); g.stroke() }
        return;
      }
      if (hs === 3) {   // moicano: clássico, falso (baixo) ou punk (alto)
        const alt = [1, .45, 1.55][hv] || 1;
        capa(-.5, .3, hv === 1 ? .5 : .32, 1.02);
        g.fillStyle = hc; g.beginPath();
        for (let k = 0; k <= 5; k++) {
          const an = Math.PI * (1.2 + k * .115), ri = hr * .9, ro = hr * (.95 + (.27 + (k % 2) * .12) * alt);
          const xi = hx + Math.cos(an) * ri, yi = hy + Math.sin(an) * ri, xo = hx + Math.cos(an + .07) * ro, yo = hy + Math.sin(an + .07) * ro;
          if (!k) g.moveTo(xi, yi); else g.lineTo(xi, yi);
          g.lineTo(xo, yo);
        }
        g.closePath(); g.fill(); contorno(() => { });
        return;
      }
      if (hs === 11) {   // degradê: mid, low, high, taper ou navalhado (altura do corte e quanto as laterais aparecem)
        const [al, la] = [[1.05, .4], [1.45, .55], [.8, .25], [1.6, .7], [1.05, .12]][hv] || [1.05, .4];
        capa(-.46, .3, la, 1.02);
        g.save(); g.beginPath(); g.rect(hx - hr * 1.5, hy - hr * 1.6, hr * 3, hr * al); g.clip(); capa(-.46, .3, 0, 1.06); g.restore();
        return;
      }
      if (hs === 10) {   // cacheado: capa com borda de cachinhos na testa (na régua: laterais baixas)
        if (hv === 2) { capa(-.4, .4, .38, 1.02); g.save(); g.beginPath(); g.rect(hx - hr * 1.5, hy - hr * 1.6, hr * 3, hr * 1.0); g.clip(); capa(-.4, .4); g.restore() }
        else capa(-.4, hv === 3 ? .9 : .55);
        for (let k = 0; k < 3; k++) bola(hx + hr * (.6 - k * .32), hy - hr * (.36 + k * .05), hr * (hv === 1 ? .16 : .2), hc, false);
        return;
      }
      if (hs === 7 && hv === 2) {   // dreads presos num coque no alto
        capa(-.4, .45);
        coque(-.3, -1.15, .5);
        g.strokeStyle = hcC; g.lineWidth = hr * .1; g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(hx - hr * (.62 - k * .25), hy - hr * 1.4); g.lineTo(hx - hr * (.5 - k * .25), hy - hr * .9) } g.stroke();
        return;
      }
      let f = hs === 2 ? -.34 : hs === 4 ? -.46 : -.4, b = hs === 2 || (hs === 9 && hv === 2) ? 1 : hs === 4 ? .65 : hs === 7 ? .6 : .42;
      if (hs === 0 && hv === 2) f = -.22;          // curto com franja
      if (hs === 2 && hv === 1) f = -.46;          // comprido repartido
      if (hs === 2 && hv === 3) f = -.2;           // comprido com franja
      capa(f, b);
      if (hs === 0 && hv === 0) { g.fillStyle = hc; g.beginPath(); g.moveTo(hx + hr * .78, hy - hr * .45); g.lineTo(hx + hr * .95, hy - hr * .18); g.lineTo(hx + hr * .55, hy - hr * .36); g.fill() }   // franja
      if (hs === 0 && hv === 1) {   // social: risca do lado e volume em cima
        g.fillStyle = hc; g.beginPath(); g.ellipse(hx + hr * .25, hy - hr * .95, hr * .65, hr * .25, -.2, 0, 6.2832); g.fill();
        g.strokeStyle = hcE; g.lineWidth = hr * .07; g.beginPath(); g.moveTo(hx - hr * .55, hy - hr * .82); g.quadraticCurveTo(hx - hr * .1, hy - hr * .95, hx + hr * .35, hy - hr * .78); g.stroke();
      }
      if (hs === 0 && hv === 3) {   // arrepiado: pontas no alto
        g.fillStyle = hc; g.beginPath();
        for (let k = 0; k < 6; k++) { const an = Math.PI * (1.12 + k * .14), x0 = hx + Math.cos(an - .08) * hr * .95, y0 = hy + Math.sin(an - .08) * hr * .95, x1 = hx + Math.cos(an) * hr * 1.3, y1 = hy + Math.sin(an) * hr * 1.3, x2 = hx + Math.cos(an + .08) * hr * .95, y2 = hy + Math.sin(an + .08) * hr * .95; g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2) }
        g.fill();
      }
      if (hs === 2 && hv === 1) { g.strokeStyle = hcE; g.lineWidth = hr * .07; g.beginPath(); g.moveTo(hx + hr * .15, hy - hr * 1.02); g.quadraticCurveTo(hx + hr * .45, hy - hr * .7, hx + hr * .75, hy - hr * .5); g.stroke() }   // risca
      if (hs === 2) { g.fillStyle = hc; g.beginPath(); g.moveTo(hx - hr * .05, hy - hr * .45); g.quadraticCurveTo(hx - hr * .45, hy + hr * .2, hx - hr * .3, hy + hr * .75); g.lineTo(hx - hr * .65, hy + hr * .6); g.lineTo(hx - hr * .6, hy - hr * .3); g.fill() }   // mecha sobre a orelha
      if (hs === 6) {   // topete: clássico, pompadour (maior) ou baixo
        const k = [1, 1.38, .68][hv] || 1, qx = hx + hr * (.35 - (k - 1) * .1), qy = hy - hr * (.98 + (k - 1) * .3);
        g.fillStyle = hc; g.beginPath(); g.ellipse(qx, qy, hr * .68 * k, hr * .42 * k, -.35, 0, 6.2832); g.fill();
        contorno(() => { g.beginPath(); g.ellipse(qx, qy, hr * .68 * k, hr * .42 * k, -.35, Math.PI * 1.05, Math.PI * 2.1) });
        g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.ellipse(qx + hr * .05, qy - hr * .14 * k, hr * .35 * k, hr * .1, -.35, 0, 6.2832); g.fill();
      }
      if (hs === 8) bola(hx + hr * (hv === 1 ? -.72 : -.95), hy + hr * (hv === 1 ? -.85 : -.3), hr * .17, lk.faixa || '#e11d48', true);   // prendedor do rabo
      if (hs === 9 && hv === 0) coque(-.52, -1.02, .44);
      if (hs === 9 && hv === 2) coque(-.62, -.98, .32);
    };
    // ===== desenho, de trás para a frente =====
    const tronco = () => { g.save(); if (!cab) { g.translate(0, hipY); g.rotate(P.lean) } };
    if (tudo || parte === 'corpo') { tronco(); braco(1, true); g.restore() }
    if (tudo || parte === 'cabTras') { tronco(); cabeloTras(); g.restore() }
    if (parte === 'cabTras') return c;
    if (tudo || parte === 'corpo') {
    perna(1, true); perna(0, false);
    tronco();
    // calção
    // 9.3: tronco reto (atlético); a barriga só aparece com peso alto (IMC acima de 25, jogador da carreira)
    const bar = clamp(((lk.imc || 0) - 25) / 7, 0, 1);
    const calcao = () => { g.beginPath(); g.moveTo(-u * 4.1, -u * 2.4); g.lineTo(u * (3.9 + bar * .5), -u * 2.4); g.lineTo(u * (4.1 + bar * .5), u * 1.5); g.lineTo(-u * 4.3, u * 1.5); g.closePath() };
    calcao(); g.fillStyle = shorts; g.fill(); g.strokeStyle = OL; g.lineWidth = OLW; g.stroke();
    // pescoço
    g.fillStyle = escurece(lk.sk, .12); g.fillRect(-u * 1.15, -u * 12.6, u * 2.3, u * 2.6);
    // camisa com a estampa
    const camisa = () => {
      g.beginPath(); g.moveTo(-u * 4.0, -u * 1.6); g.lineTo(-u * 4.35, -u * 8.3); g.quadraticCurveTo(-u * 4.3, -u * 10.4, -u * 2.5, -u * 10.8); g.quadraticCurveTo(0, -u * 11.1, u * 2.5, -u * 10.8); g.quadraticCurveTo(u * 4.2, -u * 10.4, u * 4.15, -u * 8.3);
      if (bar > 0) g.quadraticCurveTo(u * (4.1 + bar * 2.6), -u * 4.6, u * (3.85 + bar * .5), -u * 1.6);   // barriga
      else g.lineTo(u * 3.85, -u * 1.6);
      g.closePath();
    };
    g.save(); camisa(); g.fillStyle = shirt; g.fill(); g.clip();
    const pat = gk ? 'liso' : kit.pattern;
    g.fillStyle = det;
    if (pat === 'listras') for (let k = -1; k <= 1; k++) g.fillRect(k * u * 3 - u * .75, -u * 12, u * 1.5, u * 11);
    else if (pat === 'faixas') { g.fillRect(-u * 6, -u * 8.6, u * 12, u * 1.6); g.fillRect(-u * 6, -u * 4.8, u * 12, u * 1.6) }
    else if (pat === 'diagonal') { g.beginPath(); g.moveTo(-u * 6, -u * 4); g.lineTo(u * 6, -u * 10.6); g.lineTo(u * 6, -u * 8); g.lineTo(-u * 6, -u * 1.4); g.fill() }
    else if (pat === 'faixa') g.fillRect(-u * 1.3, -u * 12, u * 2.6, u * 11);
    g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-u * 5, -u * 12, u * 1.9, u * 11);         // sombra nas costas
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(u * 2.2, -u * 12, u * .9, u * 4.2);   // luz no peito
    if (num && R >= 16) {
      g.font = `900 ${Math.round(u * 5.6)}px "Montserrat",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = Math.max(1, u * .7); g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeText(num, -u * 1.3, -u * 6.2);
      g.fillStyle = gk ? '#111' : (kit.b === kit.a ? '#fff' : kit.b); g.fillText(num, -u * 1.3, -u * 6.2);
    }
    g.restore();
    camisa(); g.strokeStyle = OL; g.lineWidth = OLW; g.stroke();
    g.strokeStyle = det; g.lineWidth = u * .9; g.beginPath(); g.moveTo(-u * 2.1, -u * 10.85); g.quadraticCurveTo(0, -u * 10.3, u * 2.1, -u * 10.85); g.stroke();   // gola
    g.restore();
    if (parte === 'corpo') { tronco(); braco(0, false); g.restore() }   // no campo o braço da frente vem junto com o corpo
    }
    if (tudo || parte === 'cabFrente') {
    tronco();
    // cabeça
    g.fillStyle = lk.sk; g.beginPath(); g.arc(hx, hy, hr, 0, 6.2832); g.fill(); g.strokeStyle = OL; g.lineWidth = OLW; g.stroke();
    bola(hx + hr * .97, hy + hr * .14, hr * .17, lk.sk, true);   // nariz
    g.fillStyle = lk.sk; g.beginPath(); g.arc(hx + hr * .82, hy + hr * .12, hr * .18, 0, 6.2832); g.fill();
    bola(hx - hr * .2, hy + hr * .1, hr * .24, escurece(lk.sk, .08), true);   // orelha
    g.strokeStyle = escurece(lk.sk, .3); g.lineWidth = hr * .05; g.beginPath(); g.arc(hx - hr * .2, hy + hr * .1, hr * .11, -1.2, 1.6); g.stroke();
    cabeloFrente();
    if (lk.bd) { g.fillStyle = hc; g.globalAlpha = .92; g.beginPath(); g.arc(hx + hr * .1, hy + hr * .12, hr * .93, Math.PI * .05, Math.PI * .72); g.quadraticCurveTo(hx + hr * .2, hy + hr * .45, hx + hr * .82, hy + hr * .42); g.closePath(); g.fill(); g.globalAlpha = 1 }
    if (lk.faixa) {   // faixa de cabelo
      g.save(); g.beginPath(); g.arc(hx, hy, hr * 1.08, 0, 6.2832); g.clip();
      g.fillStyle = lk.faixa; g.save(); g.translate(hx, hy - hr * .5); g.rotate(-.12); g.fillRect(-hr * 1.2, -hr * .19, hr * 2.4, hr * .38); g.restore(); g.restore();
      g.fillStyle = lk.faixa; g.beginPath(); g.moveTo(hx - hr * .95, hy - hr * .4); g.lineTo(hx - hr * 1.5, hy - hr * .1); g.lineTo(hx - hr * 1.4, hy + hr * .2); g.closePath(); g.fill();
    }
    // rosto: bochecha, sobrancelha, olho com brilho e boca
    g.fillStyle = 'rgba(255,105,105,.22)'; g.beginPath(); g.arc(hx + hr * .38, hy + hr * .36, hr * .2, 0, 6.2832); g.fill();
    g.strokeStyle = hs === 5 ? escurece(lk.sk, .45) : hcE; g.lineWidth = hr * .11; g.beginPath(); g.moveTo(hx + hr * .32, hy - hr * .36); g.lineTo(hx + hr * .7, hy - hr * .4); g.stroke();
    g.fillStyle = lk.ec || '#1b1b1b'; g.beginPath(); g.ellipse(hx + hr * .52, hy - hr * .04, hr * .13, hr * .2, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(hx + hr * .56, hy - hr * .11, hr * .055, 0, 6.2832); g.fill();
    g.strokeStyle = escurece(lk.sk, .45); g.lineWidth = hr * .07; g.beginPath(); g.moveTo(hx + hr * .6, hy + hr * .52); g.quadraticCurveTo(hx + hr * .72, hy + hr * .58, hx + hr * .82, hy + hr * .5); g.stroke();
    g.restore();
    }
    if (tudo) { tronco(); braco(0, false); g.restore() }
    return c;
  }
  // caixa da cabeça (cabelo de trás, black e coque cabem nela) e onde fica o centro da cabeça dentro dela
  const cabW = R => Math.ceil(R * .52 * 3.6), cabH = R => Math.ceil(R * .52 * 4), cabX = R => R * .52 * 2.1, cabY = R => R * .52 * 2.05;
  // altura e peso mexem na velocidade (spdMul) e na força nas divididas (forca)
  // atributos da carreira (0–99) viram números do motor: velocidade, erro de passe e de chute, desarme, drible e força
  const sAt = v => clamp(1 + (v - 45) / 9, 1, 6.5);
  const stOf = p => {
    const st = statOf(p.s), r = p.ref || p, at = r.at;
    st.tk = st.s; st.dr = st.s;
    if (r.spdMul) st.spd *= r.spdMul;
    st.forca = r.forca || 0;
    if (at) {
      st.spd *= 1 + (at.vel - 60) * .004;
      st.passErr = Math.max(.01, .16 - sAt(at.pas) * .022);
      st.shotErr = Math.max(.01, .135 - sAt(at.fin) * .016);
      st.tk = sAt(at.def); st.dr = sAt(at.dri);
      st.forca += (at.fis - 60) * .003;
    }
    // 14.0: a Lenda (6 estrelas) é absurda: mais rápida, quase não erra passe nem chute, dribla e desarma
    // como ninguém, ganha as divididas e lê o jogo melhor
    if ((p.s || 0) >= 6) { st.spd *= 1.12; st.passErr *= .45; st.shotErr *= .4; st.tk += 1.2; st.dr += 1.6; st.forca += .12; st.iq += .15; st.lenda = true }
    // 15.1: envergadura (m), usada pelo goleiro: sai da altura (1,82 a 1,97 m, sempre a mesma para cada nome; o
    // goleiro da carreira usa a altura dele). Goleiro alto alcança mais longe no mergulho e na bola colocada.
    let h = 0; const nm = String(r.name || p.name || '');
    for (let i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) >>> 0;
    st.alt = r.alt || (182 + h % 16); st.env = st.alt / 100 * 1.03;
    return st;
  };
  function create(o) {
    const M = {
      teams: [], ball: { x: HL, y: HW, z: 0, vx: 0, vy: 0, vz: 0, owner: null, last: null, passTo: null, shot: null, tried: null },
      t: 0, clima: (o.clima && o.clima.t) || 'ameno', camJog: o.camera === 'jogador', radar: o.radar !== false, rit: o.ritmo || 1, subQ: [], dur: o.duration || 120, hinoD: clamp(+o.hino || 7, 3, 45), score: [0, 0], state: 'pause', hold: 0, half: 1, speed: 1, paused: false, ended: false,
      prot: 0, human: o.human ? 0 : -1, ctrl: null, input: { x: 0, y: 0, sprint: false, pass: false, shoot: false, shootPress: false, shootHeld: false, sw: false, thru: false, cross: false, colocado: false },
      // buffer de comandos: um toque vale por alguns décimos de segundo (passe/chute de primeira)
      buf: { pass: 0, press: 0, shot: 0, thru: 0, cross: 0, pw: 0, col: false, skipRel: false },
      charge: 0, flash: '', flashT: 0, cv: o.canvas || null, ctx: null, pitch: null, pw: 0, ph: 0, raf: 0, dead: false, demo: !!o.demo,
      scorers: [], nextKick: 0, sn: 0, swCd: 0, lastOwnT: null, autoQ: !!o.autoQ, dynDpr: 9, ema: 1 / 60, qT: 0, goodT: 0, esc: 1, work: .004, per: 1 / 60, amostras: [], orc: o.orcPx || orcPadrao(), vigOn: o.vig !== false, cap: o.fpsCap || 60, lastDraw: 0, dAcc: 0, emaD: 1 / 60, lentoT: 0, maxDpr: o.maxDpr || 2, rect: null, ro: null, needDraw: true, spr: new Map()
    };
    { const mem = (global.navigator && navigator.deviceMemory) || 4; M.sprMB = o.sprMB || (mem >= 8 ? 140 : mem >= 6 ? 110 : mem >= 4 ? 90 : 52); M.animModo = o.anim || 'auto'; M.passoMin = M.sprMB < 60 ? 2 : 1; M.passo = M.animModo === 'leve' ? 2 : M.passoMin; M.animT = 0 }   // pouca memória ou modo leve: uma pose sim, outra não (~30/s)
    const emit = ev => { ev.min = minute(); if (o.onEvent) try { o.onEvent(ev) } catch (e) { console.error(e) } };
    const minute = () => Math.max(1, Math.min(90, Math.ceil(M.t / M.dur * 90)));

    /* ---------- times ---------- */
    function buildTeam(def, side) {
      const T = { side, name: def.name, kit: def.kit, tac: def.tactic || 'bal', tacX: def.tacX || null, players: [], gkColor: def.gkColor || '#facc15', runT: 0 };
      const rows = def.rows && def.rows.length ? def.rows : [4, 3, 3];
      let k = 0;
      const mk = (p, role, bx, by, row) => ({
        t: T, i: T.players.length, name: p.name, ref: p.ref || p, role, st: stOf(p), row,
        bx, by, x: 0, y: 0, vx: 0, vy: 0, fx: side ? -1 : 1, fy: 0, tx: 0, ty: 0, run: .8,
        think: 0, stun: 0, cool: 0, slide: 0, slid: false, num: T.players.length + 1, hold: 0, runT: 0, dk: 0, safe: 0, anim: Math.random() * 6
      });
      T.players.push(mk(def.players[k++], 'GOL', 4.5, HW, -1));
      rows.forEach((n, ri) => {
        const role = ri === 0 ? 'DEF' : ri === rows.length - 1 ? 'ATA' : 'MEI';
        const bx = rows.length > 1 ? 15 + ri * (31 / (rows.length - 1)) : 30;
        for (let i = 0; i < n; i++) {
          const p = def.players[k++] || { name: 'Reserva', s: 1 };
          const by = n === 1 ? HW : 7 + (W - 14) * i / (n - 1);
          T.players.push(mk(p, role, bx, by, ri));
        }
      });
      T.lastRow = rows.length - 1;
      return T;
    }
    M.teams = [buildTeam(o.home, 0), buildTeam(o.away, 1)];
    M.nivel = NIVEIS[o.nivel] ? +o.nivel : 3; M.nivelMin = M.nivel;
    M.teams[1].nv = NIVEIS[M.nivel];
    // mangas compridas conforme o clima; o jogador da carreira pode fixar (ref.manga: 'auto' | 'sempre' | 'nunca')
    {
      const pm = { calor: 0, ameno: .12, frio: .72, chuva: .5 }[M.clima] || 0;
      M.teams.forEach(T => T.players.forEach(p => {
        const h = Math.abs(Math.sin((p.i + 1) * 12.9898 + T.side * 78.233 + (o.seedManga || 0)) * 43758.5453) % 1;
        const pref = p.ref && p.ref.manga;
        p.manga = pref === 'sempre' ? true : pref === 'nunca' ? false : h < pm;
      }));
    }
    // 9.1: o ritmo do jogo acelera só os jogadores (a bola mantém a física dela)
    if (M.rit !== 1) M.teams.forEach(T => T.players.forEach(p => { p.st.spd *= M.rit }));
    // modo carreira: o jogador marcado com ref.car é o único que o usuário controla
    M.car = M.teams[0].players.find(p => p.ref && p.ref.car && p.role !== 'GOL') || null;
    M.ask = 0;
    M.cs = { gols: 0, ast: 0, chutes: 0, passes: 0, passOk: 0, desarmes: 0, toques: 0 };
    const fwd = (T, x) => T.side === 0 ? x : L - x;           // coordenada "para frente" do time
    const wx = (T, f) => T.side === 0 ? f : L - f;            // volta para coordenada do mundo
    /* 9.2: ARENA LIVRE (o.treino = { modo: 'chute' | 'penalti' }): só o jogador escolhido
       (marcado com ref.arenaJog), a bola, o goleiro escolhido e o gol. Sem relógio. */
    M.treino = o.treino || null;
    if (M.treino) {
      const T0 = M.teams[0], T1 = M.teams[1];
      const jog = T0.players.find(p => p.ref && p.ref.arenaJog) || T0.players[T0.players.length - 1];
      jog.role = jog.ref.role && jog.ref.role !== 'GOL' ? jog.ref.role : 'ATA'; jog.i = 0; jog.row = 2;
      T0.players = [jog]; T1.players = [T1.players[0]]; T1.players[0].i = 0;
      M.dur = 1e9; M.car = null;
      M.tr = { chutes: 0, gols: 0, defesas: 0, fora: 0 }; M.penAim = 0;
    }
    // lista fixa de jogadores (antes era recriada várias vezes por quadro)
    M.ap = M.teams[0].players.concat(M.teams[1].players);
    const all = () => M.ap;
    const other = T => M.teams[1 - T.side];

    /* Saída de bola como na vida real: todos parados no próprio campo, o time que não sai
       fora do círculo central, um jogador na bola e um companheiro logo atrás para receber.
       O jogo só anda quando o da bola toca para trás (estado 'ko'). */
    // reinício da arena: chute de um ponto sorteado perto da área, ou a marca do pênalti
    function trReset() {
      const b = M.ball, p = M.teams[0].players[0], gk = M.teams[1].players[0];
      gk.x = L - .6; gk.y = HW; gk.vx = gk.vy = 0; gk.gkMao = false; gk.poseT = 0; gk.mg = null; gk.mgS = 0; gk.voo = 0; gk.stun = 0; gk.cool = 0; gk.hold = 0;
      p.vx = p.vy = 0; p.stun = 0; p.slide = 0; p.cool = 0; p.poseT = 0; p.fx = 1; p.fy = 0;
      b.z = b.vx = b.vy = b.vz = 0; b.passTo = null; b.shot = null; b.pf = null; b.tried = new Set();
      M.charge = 0; M.trIdle = 0; M.trT = 0; clearInput(false);
      if (M.treino.modo === 'penalti') {
        b.x = L - 11; b.y = HW; b.owner = p; b.last = p;   // 'dono' só para o botão mostrar CHUTE; a bola fica parada na marca
        p.x = L - 11 - 2.2; p.y = HW - .6; M.state = 'pen'; M.penAim = 0;
      } else {
        const d = rnd(17, 28), a = rnd(-.62, .62);
        p.x = L - d * Math.cos(a); p.y = HW + d * Math.sin(a);
        b.x = p.x + .7; b.y = p.y; b.owner = p; b.last = p; b.fresh = true;
        M.state = 'play';
      }
      M.ctrl = p; M.prot = 0; predSn = -1;
      if (M.cv) camera(true);
    }
    // resultado de uma tentativa na arena
    function trFim(res) {
      const tr = M.tr;
      tr[res === 'gol' ? 'gols' : res === 'defesa' ? 'defesas' : 'fora']++;
      M.score = [tr.gols, tr.defesas + tr.fora];
      M.flash = res === 'gol' ? 'GOL!' : res === 'defesa' ? 'DEFENDEU!' : 'PRA FORA!'; M.flashT = 1.2; M.flashD = 1.2;
      if (res === 'gol' && !M.fast) M.net = { side: 1, t: 1.1 };
      M.state = 'trwait'; M.hold = res === 'gol' ? 1.6 : 1.3;
      emit({ type: 'treino', res, tr: Object.assign({}, tr) });
    }
    // pênalti: mira (setinha) com o analógico/setas e força segurando CHUTE.
    // A força decide a altura: fraca = rasteira, média = meia altura, forte = alta, demais = por cima.
    function penKick() {
      const p = M.teams[0].players[0], pw = Math.max(.1, M.charge);
      M.charge = 0; M.state = 'play'; M.ball.owner = p;
      cobraPen(p, M.penAim, pw);
      M.tr.chutes++;
    }
    /* pênalti (arena e, desde a 11.1, partida): aim de -1,3 a 1,3 (±1 = colado na trave, do ponto de vista de quem
       chuta, lado do mundo y), pw = força 0–1 (fraca rasteira, média meia altura, forte no alto, demais por cima) */
    function cobraPen(p, aim, pw) {
      const T = p.t, D = other(T), gk = D.players[0], b = M.ball, gx = T.side === 0 ? L : 0, dir = T.side === 0 ? 1 : -1;
      const ty = HW + aim * (GW / 2 - .3) + rnd(-1, 1) * p.st.shotErr * 3.5 * (M.human === T.side && p === M.ctrl ? 1 : nvDe(T).chute);
      const sp = 15 + pw * 12, vz = pw < .3 ? .12 : .3 + Math.pow(pw - .3, 1.3) * 12.5;
      p.x = b.x - dir * .9; p.y = b.y;
      kick(p, gx + dir * .5 - b.x, ty - b.y, sp, vz);
      // goleiro escolhe o canto na hora: às vezes lê o batedor, às vezes chuta no escuro, às vezes fica
      const tl = Math.abs(gx - b.x) / Math.abs(b.vx || 1), zl = b.z + b.vz * tl - 4.9 * tl * tl;
      const lado = ty < HW - .9 ? -1 : ty > HW + .9 ? 1 : 0;
      const le = Math.random() < .14 + gk.st.gk * .26 + nvDe(D).gkDef;
      const esc = le ? lado : (Math.random() < .14 ? 0 : (Math.random() < .5 ? -1 : 1));
      const dy = HW + esc * 2.6, noAlvo = ty > GY1 && ty < GY2 && zl < GH, reach = Math.abs(ty - dy);
      const save = noAlvo && Math.random() < clamp(gk.st.gk + .14 - reach * .32 - (zl > 1.8 ? .22 : 0) - (sp - 20) * .012, .02, .85);
      b.shot = { by: p, decided: true, save, pega: save && Math.random() < .45, gk, cy: ty, dy, wide: !noAlvo };
      // 15.1: mergulho com voo de verdade para o canto escolhido; defesa decidida: o voo leva as luvas até a bola
      if (esc) { const br = (gk.st.env || 1.9) * .8, need = Math.abs(ty - gk.y); mergulha(gk, esc, .8, save ? clamp(need - br, .2, 2.6) : rnd(.9, 2), clamp(zl * .55, .06, 1), Math.max(.2, tl)) }
      else pose(gk, 'alto', .5);
      pose(p, 'chute', .5);
      emit({ type: 'shot', team: T.side, p: p.ref, name: p.name });
    }
    function kickoff(side) {
      if (M.treino) return trReset();
      const b = M.ball;
      fazTrocas();   // 11.1: depois de gol ou no intervalo
      M.teams.forEach(T => T.players.forEach(p => {
        let f = p.role === 'GOL' ? 3 : Math.min(p.bx - 3, 47);
        const dy = p.by - HW;
        if (T.side !== side && p.role !== 'GOL' && Math.abs(dy) < 9.8 && hyp(f - HL, dy) < 9.8) f = HL - Math.sqrt(9.8 * 9.8 - dy * dy) - .4;
        p.x = wx(T, f); p.y = p.by; p.vx = p.vy = 0; p.stun = 0; p.slide = 0; p.slid = false; p.cool = 0; p.hold = 0; p.lean = 0; p.wind = null; p.poseT = 0; p.mg = null; p.mgS = 0; p.voo = 0;
        p.tx = p.x; p.ty = p.y; p.fx = T.side ? -1 : 1; p.fy = 0;
      }));
      // 11.1: quem acabou de entrar volta para a lateral e trota até o lugar da saída
      M.ap.forEach(p => { if (p.trote > 0) { p.tx = p.x; p.ty = p.y; p.y = p.y < HW ? -.6 : W + .6 } });
      const T = M.teams[side];
      // na carreira, se o seu jogador é de frente, é ele quem dá a saída
      const car = side === 0 && M.car && M.car.role !== 'DEF' && M.human === 0 ? M.car : null;
      const st = car || T.players.filter(p => p.row === T.lastRow && !(p.trote > 0)).sort((a, c) => Math.abs(a.by - HW) - Math.abs(c.by - HW))[0] || T.players[T.players.length - 1];
      if (st.trote > 0) { st.trote = 0; st.alfa = null }
      st.x = wx(T, HL - .8); st.y = HW;
      // quem recebe: o meia mais central, um pouco atrás da bola
      const rc = T.players.filter(p => p !== st && p.role !== 'GOL' && p.role !== 'DEF' && !(p.trote > 0)).sort((a, c) => Math.abs(a.by - HW) - Math.abs(c.by - HW))[0] || T.players.find(p => p !== st && p.role !== 'GOL');
      if (rc) { rc.x = wx(T, HL - 8); rc.y = HW + (rc.by >= HW ? 4 : -4); rc.tx = rc.x; rc.ty = rc.y }
      b.x = HL; b.y = HW; b.z = b.vx = b.vy = b.vz = 0; b.owner = st; b.last = st; b.passTo = null; b.shot = null; b.pf = null;
      M.prot = 1.2; M.state = 'ko'; M.koT = 0; M.koSide = side; M.koK = st; M.koR = rc;
      if (M.human === 0) { M.ctrl = M.car || (side === 0 ? st : null); clearInput(false) }
    }
    // o da bola toca para trás e o jogo começa
    function saida() {
      const st = M.koK, rc = M.koR;
      M.state = 'play';
      if (rc && M.ball.owner === st) passTo(st, rc, false);
      if (M.human === 0) { const I = M.input; I.pass = I.shoot = I.shootPress = false; M.buf.pass = M.buf.press = M.buf.shot = 0; M.charge = 0; M.buf.skipRel = !!I.shootHeld }
      emit({ type: 'kickoff', team: M.koSide });
    }

    /* ---------- bola ---------- */
    /* 10.2: chute e defesas do goleiro "plantam o pé". Antes a pose da perna ficava parada enquanto o corpo
       seguia a 6–9 m/s (o motor não reduzia a velocidade), e o boneco deslizava pelo campo. Agora, ao começar
       o golpe, a velocidade cai na hora para 10% e fica no máximo em 0,9 m/s durante 75% da animação. */
    const PLANTA = { chute: 1, pegaChao: 1, alto: 1, segura: 1, repoe: 1 };
    function pose(p, seq, dur, dv) { p.poseSeq = seq; p.poseT = p.poseD = dur; p.dv = dv || 0; if (PLANTA[seq]) { p.vx *= .1; p.vy *= .1 } }
    const plantado = p => p.poseT > p.poseD * .25 && PLANTA[p.poseSeq] === 1;
    // 15.1: goleiro no mergulho ou levantando dele: não anda, não sai no bote e a IA espera ele levantar
    const deitado = p => (p.poseSeq === 'mergulho' || p.poseSeq === 'levantaMg') && p.poseT > 0;
    /* 15.1: mergulho com o corpo voando de verdade. Antes a pose de mergulho era só um desenho girado (no celular em
       pé o giro saía para o lado contrário ao da bola) e o corpo quase não saía do lugar. Agora: lado = para onde, no
       eixo y do mundo; dur = duração da pose; desloc = quanto o corpo voa de lado; alt = altura do voo; tv = tempo até
       a bola chegar. O voo começa depois do impulso (agachar e empurrar o chão). O giro na tela sai de p.mgS. */
    function mergulha(p, lado, dur, desloc, alt, tv) {
      lado = lado < 0 ? -1 : 1;
      pose(p, 'mergulho', dur, lado * (p.t.side === 0 ? 1 : -1));
      p.mgS = lado;
      const d0 = Math.min(.09, dur * .16), t = Math.max(.12, (tv || dur * .5) - d0);
      p.mg = { d: d0, t, T: t, vy: lado * clamp(desloc / t, 0, 9.5), vx: (p.t.side === 0 ? 1 : -1) * .15, alt: Math.max(.4, alt == null ? .3 : alt) };   // voo sempre visível (antes, em bola rasteira, ele mal saía do chão)
      return p.mg;
    }
    // 15.1: onde estão as mãos do goleiro, no mundo (no mergulho, esticadas para o lado do pulo)
    function maosMundo(p) {
      const fx = p.t.side === 0 ? 1 : -1;
      if (deitado(p) && p.mgS) {
        const k = p.poseSeq === 'mergulho' ? clamp((1 - p.poseT / p.poseD) / .45, .3, 1) : 1;
        return { x: p.x + fx * .2, y: p.y + p.mgS * (p.st.env || 1.9) * .8 * k, z: (p.mg ? p.mg.alt : .2) * 1.5 + .25 };
      }
      return { x: p.x + fx * .35, y: p.y, z: p.poseSeq === 'alto' && p.poseT > 0 ? 2.2 : 1.1 };
    }
    function kick(p, dx, dy, sp, vz) {
      const b = M.ball, m = hyp(dx, dy) || 1;
      predSn = -1;
      dx /= m; dy /= m;
      b.owner = null; b.vx = dx * sp; b.vy = dy * sp; b.vz = vz || 0; b.z = Math.max(b.z, .1);
      b.x = p.x + dx * .9; b.y = p.y + dy * .9;
      b.last = p; b.tried = new Set(); b.perto = new Map(); b.px = b.x; b.py = b.y; p.cool = .35; b.passTo = null; b.shot = null; b.pf = null; b.cruz = false; b.spin = 0;
      if (p.gkMao) p.gkMao = false;
      if (sp > 6) pose(p, sp > 20 ? 'chute' : 'passe', sp > 20 ? .5 : .34);   // perna acompanha o chute
      if (sp > 24) dust(p.x + dx * .5, p.y + dy * .5, 2, 1.2);
      emit({ type: 'kick', power: sp });
    }
    function take(p) {
      const b = M.ball, prev = b.owner || b.last;
      // goleiro dentro da área pega com as mãos o que vem do adversário ou bola solta (recuo de companheiro é com o pé)
      if (p.role === 'GOL' && fwd(p.t, p.x) < 16.8 && Math.abs(p.y - HW) < 20.4 && !(b.pf && b.pf.t === p.t && prev && prev.t === p.t)) {
        const sp = hyp(b.vx, b.vy);
        p.gkMao = true;
        // 15.1: a bola vai até as mãos (desenho) em vez de aparecer nelas; agarrou no mergulho: continua a queda com ela
        if (M.bolaTela) { b.maoDe = M.bolaTela.slice(); b.maoT = M.t }
        if (deitado(p)) { }
        else if (b.z > 1.35) pose(p, 'alto', .5);
        else if (b.z < .45 && sp < 13 && !b.shot) { pose(p, 'pegaChao', .6); p.pega = .5 }
        else pose(p, 'segura', .28);
      } else p.gkMao = false;
      if (b.passTo && b.passTo.t === p.t && prev && prev.t === p.t) emit({ type: 'recv', team: p.t.side, exact: b.passTo === p });
      if (prev && prev.t === p.t) p.safe = .2 + p.st.s * .06;   // domínio: meio segundo de proteção contra o bote
      // quem recebeu um passe guarda o autor por alguns segundos (para contar assistência)
      if (b.pf && b.pf.t === p.t && b.pf !== p) { p.ast = b.pf; p.astT = M.t; if (b.pf === M.car) M.cs.passOk++ }
      else if (!prev || prev.t !== p.t) p.ast = null;
      // 10.3: cruzamento que chega na área: finaliza de primeira (cabeçada ou batida) se tiver ângulo
      p.primeira = !!(b.cruz && b.pf && b.pf.t === p.t && p.role !== 'GOL' && fwd(p.t, p.x) > 85 && Math.abs(p.y - HW) < 19);
      if (p === M.car) { M.cs.toques++; if (b.owner && b.owner.t !== p.t) M.cs.desarmes++ }
      if (prev) prev.wind = null;
      p.wind = null;
      b.owner = p; b.last = p; b.passTo = null; b.shot = null; b.vx = b.vy = b.vz = 0; b.z = 0; b.cruz = false;
      p.think = p.primeira ? 0 : rnd(.12, .3); p.hold = 0; p.runT = 0;
      if (prev && prev.t !== p.t) emit({ type: 'turnover', team: p.t.side });
    }
    function rotate(dx, dy, a) { const c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c]; }
    /* 15.1: chute colocado: menos força, mais precisão e efeito. A bola sai por dentro e faz a curva em arco para o canto
       (com o analógico, o canto pedido; sem ele, o canto mais longe). A direção de saída é achada com a própria física
       (simula), para a curva terminar no canto. */
    function chuteColocado(p, aimY, pw) {
      const T = p.t, b = M.ball, gx = T.side === 0 ? L + .5 : -.5, dirx = T.side === 0 ? 1 : -1;
      const lado = aimY != null && Math.abs(aimY - HW) > .4 ? Math.sign(aimY - HW) : (p.y < HW ? 1 : -1);
      const alvo = HW + lado * (GW / 2 - .62), sp = 15.5 + pw * 6.5, vz = .9 + pw * 2;
      const spin = lado * dirx * (5.2 + pw * 2.2) * (1 + rnd(-.08, .08));
      kick(p, gx - p.x, alvo - p.y, sp, vz);
      const base = Math.atan2(alvo - b.y, gx - b.x);
      let lo = base - .6, hi = base + .6;
      const cyDe = a => { const r = simula(b.x, b.y, b.z, Math.cos(a) * sp, Math.sin(a) * sp, vz, spin, gx); return r ? r.cy : null };
      const sobe = (cyDe(base + .05) || 0) > (cyDe(base - .05) || 0);
      for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, c = cyDe(m); if (c == null) break; if ((c < alvo) === sobe) lo = m; else hi = m }
      const err = p.st.shotErr * .55 * (1 + hyp(gx - p.x, HW - p.y) / 45) * (M.human === T.side && p === M.ctrl ? 1 : nvDe(T).chute);
      const a = (lo + hi) / 2 + err * rnd(-1, 1);
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.spin = spin;
      b.shot = { by: p, decided: false, save: false, col: true };
      pose(p, 'chute', .5);
      if (M.treino) M.tr.chutes++;
      if (p === M.car) M.cs.chutes++;
      emit({ type: 'shot', team: T.side, p: p.ref, name: p.name, col: true });
    }
    function shoot(p, aimY, power, col) {
      if (col) return chuteColocado(p, aimY, power != null ? power : rnd(.4, .85));
      const T = p.t, gx = T.side === 0 ? L + .5 : -.5;
      const ty = aimY != null ? aimY : HW + (Math.random() < .5 ? -1 : 1) * rnd(.6, GW / 2 - .25);
      let dx = gx - p.x, dy = ty - p.y;
      const pr = nearestOpp(p).d, d = hyp(dx, dy);
      const err = p.st.shotErr * (1 + (pr < 2 ? .6 : 0) + d / 40) * (power != null ? .85 : 1) * (M.human === T.side && p === M.ctrl ? 1 : nvDe(T).chute);
      [dx, dy] = rotate(dx, dy, err * rnd(-1, 1));
      const pw = power != null ? power : rnd(.45, .95);
      kick(p, dx, dy, 14 + pw * 11.5, .4 + pw * pw * (power != null ? 4.2 : 3.1) * rnd(.5, 1.1));
      M.ball.shot = { by: p, decided: false, save: false };
      pose(p, 'chute', .5);
      if (M.treino) M.tr.chutes++;
      if (p === M.car) M.cs.chutes++;
      emit({ type: 'shot', team: T.side, p: p.ref, name: p.name });
    }
    function nearestOpp(p) {
      let best = null, bd = 1e9;
      other(p.t).players.forEach(q => { const d = hyp(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q } });
      return { q: best, d: bd };
    }
    function segDist(ax, ay, bx, by, px, py) {
      const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
      const t = clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1);
      return hyp(ax + vx * t - px, ay + vy * t - py);
    }
    /* ---------- previsão da bola e interceptação ---------- */
    // posição da bola daqui a t segundos (atrito leve no ar, forte no chão)
    function ballAt(t, out) {
      const b = M.ball;
      let tf = 0;
      if (b.z > .05 || b.vz > 0) tf = (b.vz + Math.sqrt(b.vz * b.vz + 19.6 * Math.max(0, b.z))) / 9.8;
      const ta = Math.min(t, tf), ka = (1 - Math.exp(-.08 * ta)) / .08;
      let x = b.x + b.vx * ka, y = b.y + b.vy * ka, z = t < tf ? b.z + b.vz * t - 4.9 * t * t : 0;
      if (t > tf) { const e = Math.exp(-.08 * tf), kg = (1 - Math.exp(-FR * (t - tf))) / FR; x += b.vx * e * kg; y += b.vy * e * kg }
      out[0] = x; out[1] = y; out[2] = z;
      return out;
    }
    // amostras da trajetória (calculadas uma vez por passo de física)
    const PN = 60, PDT = .05, PX = new Float32Array(PN + 1), PY = new Float32Array(PN + 1), PZ = new Float32Array(PN + 1), tmp3 = [0, 0, 0];
    let predSn = -1;
    function preds() {
      if (predSn === M.sn) return;
      predSn = M.sn;
      for (let k = 0; k <= PN; k++) { ballAt(k * PDT, tmp3); PX[k] = tmp3[0]; PY[k] = tmp3[1]; PZ[k] = tmp3[2] }
    }
    // primeiro ponto da trajetória que o jogador alcança a tempo
    function intercept(p, out) {
      preds();
      const sp = p.st.spd * 1.05, zMax = p.role === 'GOL' ? 2.3 : 1.15;
      for (let k = 1; k <= PN; k++) {
        // 10.3: bola saindo do campo: ninguém corre para fora atrás dela. O alvo vira o último ponto
        // dentro das linhas (antes os jogadores seguiam a trajetória até 2 m fora do campo)
        if (PX[k] < -.3 || PX[k] > L + .3 || PY[k] < -.3 || PY[k] > W + .3) {
          const j = Math.max(0, k - 1);
          out.x = clamp(PX[j], .5, L - .5); out.y = clamp(PY[j], .5, W - .5);
          out.t = Math.max(j * PDT, hyp(out.x - p.x, out.y - p.y) / sp);
          return out;
        }
        if (PZ[k] > zMax) continue;
        const t = k * PDT, d = hyp(PX[k] - p.x, PY[k] - p.y) - .9;
        if (d <= sp * Math.max(0, t - .12)) { out.x = PX[k]; out.y = PY[k]; out.t = t; return out }
      }
      out.x = PX[PN]; out.y = PY[PN]; out.t = PN * PDT + hyp(PX[PN] - p.x, PY[PN] - p.y) / sp;
      return out;
    }
    const ic1 = { x: 0, y: 0, t: 0 }, ic2 = { x: 0, y: 0, t: 0 };

    function shotQuality(p) {
      const T = p.t, gx = T.side === 0 ? L : 0, dx = gx - p.x, d = hyp(dx, HW - p.y);
      if (d > 33) return 0;
      // ângulo de visão do gol
      const a = Math.abs(Math.atan2(GY2 - p.y, Math.abs(dx)) - Math.atan2(GY1 - p.y, Math.abs(dx)));
      let block = 0;
      other(T).players.forEach(q => {
        if (q.role === 'GOL') return;
        const along = ((q.x - p.x) * dx + (q.y - p.y) * (HW - p.y)) / (d * d || 1);
        if (along > 0 && along < 1 && segDist(p.x, p.y, gx, HW, q.x, q.y) < .8 + along * 1.4) block++;
      });
      return clamp(a / .5, 0, 1.2) * (d < 12 ? 1 : d < 20 ? .8 : .45) * Math.max(0, 1 - .25 * block);
    }
    // mira no canto longe do goleiro
    function aimFor(p) {
      const gk = other(p.t).players[0], far = gk.y > HW ? -1 : 1;
      const side = Math.random() < .8 ? far : -far;
      return HW + side * rnd(1.4, GW / 2 - .35);
    }

    // passe: velocidade calculada para a bola chegar "macia" no companheiro
    function passTo(p, q, lob, tx, ty) {
      let lx = tx, ly = ty;
      if (lx == null) {
        const d0 = hyp(q.x - p.x, q.y - p.y), lead = clamp(d0 / 22, .2, .9) * (q.runT > 0 ? 1.4 : 1);
        lx = q.x + q.vx * lead; ly = q.y + q.vy * lead;
      }
      lx = clamp(lx, 1, L - 1); ly = clamp(ly, 1, W - 1);
      let dx = lx - p.x, dy = ly - p.y; const d = hyp(dx, dy);
      [dx, dy] = rotate(dx, dy, p.st.passErr * rnd(-1, 1) * (d > 25 ? 1.15 : 1) * (M.human === p.t.side && p === M.ctrl ? 1 : nvDe(p.t).erro));
      if (lob) {
        const vz = clamp(d * .22, 3.2, 8), ft = 2 * vz / 9.8;
        kick(p, dx, dy, clamp(d * .82 / ft, 6, 21), vz);
      } else {
        const va = clamp(3.5 + d * .12, 4, 7);   // velocidade de chegada (9.1: mais baixa)
        kick(p, dx, dy, clamp(va + FR * d, 7, 26), 0);
      }
      M.ball.passTo = q; M.ball.pf = p;
      if (p === M.car) M.cs.passes++;
      emit({ type: 'pass', team: p.t.side });
    }

    /* 9.1: passe em profundidade. A bola vai para o espaço À FRENTE de um companheiro
       (rumo ao gol), não no pé dele; ele dispara para alcançar. dx/dy = direção do analógico (opcional). */
    function thruPass(p, dx, dy, soAvalia) {
      const T = p.t, dir = T.side === 0 ? 1 : -1, gx = T.side === 0 ? L : 0, fp = fwd(T, p.x), opp = other(T).players;
      let best = null;
      T.players.forEach(q => {
        if (q === p || q.role === 'GOL' || q.stun > 0) return;
        const fq = fwd(T, q.x);
        if (fq < fp - 6 || fq > 100) return;
        const d0 = hyp(q.x - p.x, q.y - p.y);
        if (d0 < 6 || d0 > 48) return;
        // espaço à frente dele, puxando um pouco para o gol
        const gdx = gx - q.x, gdy = HW - q.y, gd = hyp(gdx, gdy) || 1;
        let vx = dir * .72 + gdx / gd * .28, vy = gdy / gd * .28 + (q.vy || 0) * .03; const vm = hyp(vx, vy) || 1; vx /= vm; vy /= vm;
        const lead = clamp(7 + d0 * .17, 7, 15);
        let tx = clamp(q.x + vx * lead, 2, L - 2), ty = clamp(q.y + vy * lead, 3, W - 3);
        if (fwd(T, tx) > 101) tx = wx(T, 101);
        const d = hyp(tx - p.x, ty - p.y);
        let open = 12, bloq = 0;
        opp.forEach(r => {
          open = Math.min(open, hyp(r.x - tx, r.y - ty));
          const s = clamp(((r.x - p.x) * (tx - p.x) + (r.y - p.y) * (ty - p.y)) / (d * d || 1), 0, 1);
          if (s > .08 && s < .95 && hyp(p.x + (tx - p.x) * s - r.x, p.y + (ty - p.y) * s - r.y) < 1.4 + s * d * .05) bloq++;
        });
        let sc = Math.min(open, 10) * .5 + (fwd(T, tx) - fp) * .08 - bloq * 2.2 - d * .02 + (q.runT > 0 ? 1.5 : 0);
        if (dx != null) { const ux = (tx - p.x) / (d || 1), uy = (ty - p.y) / (d || 1); sc += (ux * dx + uy * dy) * 4 }
        if (!best || sc > best.sc) best = { q, tx, ty, sc, lob: bloq > 0 && d > 16, open };
      });
      if (!best || soAvalia) return best;
      best.q.runT = 2.4;   // o companheiro dispara para a bola
      passTo(p, best.q, best.lob, best.tx, best.ty);
      emit({ type: 'thru', team: T.side });
      return best;
    }
    function bestPass(p, pressured) {
      const T = p.t, tac = tacOf(T), fp = fwd(T, p.x), opp = other(T).players, line = oppLine(T);
      let best = null;
      T.players.forEach(q => {
        if (q === p) return;
        const d0 = hyp(q.x - p.x, q.y - p.y);
        if (d0 < 5 || d0 > 42) return;
        if (q.role === 'GOL' && (fp > 35 || !pressured)) return;
        const lead = clamp(d0 / 22, .2, .9) * (q.runT > 0 ? 1.4 : 1);
        const tx = clamp(q.x + q.vx * lead, 1, L - 1), ty = clamp(q.y + q.vy * lead, 1, W - 1);
        const d = hyp(tx - p.x, ty - p.y), gain = fwd(T, tx) - fp;
        let open = 9, blocked = false, margin = 9;
        opp.forEach(r => {
          open = Math.min(open, hyp(r.x - tx, r.y - ty));
          // quanto mais longe na linha do passe, mais tempo o defensor tem para chegar
          const vx = tx - p.x, vy = ty - p.y, s = clamp(((r.x - p.x) * vx + (r.y - p.y) * vy) / (d * d || 1), 0, 1);
          // 11.0: folga maior (o corte agora depende de quão perto a bola passa do defensor)
          const ds = hyp(p.x + vx * s - r.x, p.y + vy * s - r.y), reach = 1.3 + s * d * .06;
          if (s > .05 && ds < reach) blocked = true;
          margin = Math.min(margin, ds - reach);
        });
        const lob = blocked && d > 14 && d < 40;
        if (blocked && !lob) return;
        let sc = (gain > 0 ? gain * .3 : gain * .22) * tac.passFwd + Math.min(open, 8) * .45 - (margin < 1.2 ? 1.6 : 0) - d * .03 - (lob ? 1.3 : 0);
        if (q.runT > 0 && fwd(T, tx) > line - 1) sc += 3.2;                     // bola em profundidade
        if (fwd(T, tx) > 84 && Math.abs(ty - HW) < 20) sc += 1.5;
        if (!pressured && gain < -3) sc -= 1.4;
        if (open < 2.2) sc -= 2.5;
        sc += rnd(-1, 1) * (1.2 - p.st.iq) * 4 * nvDe(T).ruido + (nvDe(T).ruido > 1.5 ? rnd(-1, 1) * (nvDe(T).ruido - 1) : 0);
        if (!best || sc > best.sc) best = { q, sc, lob, tx, ty, gain, open };
      });
      return best;
    }

    /* ---------- IA ---------- */
    function dribbleDir(p) {
      const T = p.t, gx = T.side === 0 ? L : 0, fg = hyp(gx - p.x, HW - p.y);
      const base = Math.atan2((HW - p.y) * (fg < 30 ? 1 : .35), gx - p.x);
      let bestA = base, bs = -1e9;
      for (let k = -3; k <= 3; k++) {
        const a = base + k * .4, dx = Math.cos(a), dy = Math.sin(a), ax = p.x + dx * 4.5, ay = p.y + dy * 4.5;
        let sc = (T.side === 0 ? dx : -dx) * 4.5 - Math.abs(k) * .18 + (k === p.dk ? .35 : 0);
        // 10.3: perto das linhas a penalidade cresce aos poucos (antes era tudo ou nada a 1,5 m e o
        // jogador ia até colar na linha e ficava empurrando a bola contra ela)
        const mg = Math.min(ay, W - ay, ax, L - ax);
        if (mg < 3) sc -= (3 - mg) * 2.6;
        if (mg < 1) sc -= 6;
        other(T).players.forEach(q => {
          const dq = hyp(q.x - p.x, q.y - p.y);
          if (dq > 10) return;
          sc -= Math.max(0, 3.4 - segDist(p.x, p.y, ax, ay, q.x + q.vx * .3, q.y + q.vy * .3)) * 1.7;
        });
        if (sc > bs) { bs = sc; bestA = a; p.dk = k }
      }
      return [Math.cos(bestA), Math.sin(bestA)];
    }
    function carrierAI(p, dt) {
      const T = p.t, tac = tacOf(T), gx = T.side === 0 ? L : 0;
      p.think -= dt; p.hold += dt;
      // 9.3: a IA puxa a perna para trás antes de chutar (dá para chegar no bote nesse tempo)
      if (p.wind) {
        p.wind.t -= dt; p.tx = p.x + p.vx * .8 + p.fx * .3; p.ty = p.y + p.vy * .8 + p.fy * .3; p.run = .95;   // mantém a passada
        if (p.wind.t <= 0) { const a = p.wind.a, col = p.wind.col; p.wind = null; return shoot(p, a, col ? rnd(.45, .8) : null, col) }
        return;
      }
      const C = M.car;
      if (M.ask > 0 && C && M.human === 0 && p.t === C.t && p !== C && C.stun <= 0 && p.hold > .15) {
        const d = hyp(C.x - p.x, C.y - p.y);
        if (d > 3 && d < 52) {
          // passe por cima se tem adversário no caminho ou se é longe
          let tampa = false;
          other(T).players.forEach(q => { if (!tampa && segDist(p.x, p.y, C.x, C.y, q.x, q.y) < 1.5) tampa = true });
          M.ask = 0; emit({ type: 'askok', team: T.side });
          return passTo(p, C, d > 26 || tampa);
        }
      }
      if (p.role === 'GOL') {
        p.tx = p.x; p.ty = p.y; p.run = 0;
        if (deitado(p)) { p.hold = Math.min(p.hold, .4); return }   // 15.1: agarrou no mergulho: levanta antes de repor
        // 9.2: com a bola nas mãos, espera o time abrir e prefere lançar com a mão para um defensor livre;
        // ninguém livre (ou já segurou demais): chutão para o atacante mais livre
        if (p.gkMao && p.hold > 1.2) {
          let alvo = null, bs = -1e9;
          T.players.forEach(q => {
            if (q === p) return;
            const d = hyp(q.x - p.x, q.y - p.y); if (d < 8 || d > 34) return;
            const op = nearestOpp(q).d; if (op < 5.5) return;
            const sc = Math.min(op, 12) - d * .06 + (q.row === 0 ? 1.2 : 0);
            if (sc > bs) { bs = sc; alvo = q }
          });
          if (alvo && (p.hold < 2.6 || Math.random() < .5)) { passTo(p, alvo, false); pose(p, 'repoe', .4); return }
          if (p.hold > 2.2) {
            let tg = null, to = -1;
            T.players.forEach(q => { if (q.row < 1) return; const o2 = nearestOpp(q).d; if (o2 > to) { to = o2; tg = q } });
            if (tg) passTo(p, tg, true); else kick(p, T.side ? -1 : 1, rnd(-.3, .3), 18, 8);
          }
          return;
        }
        if (p.hold > .9) {
          const bp = bestPass(p, true);
          if (bp && bp.sc > 0) passTo(p, bp.q, bp.lob, bp.tx, bp.ty);
          else {
            // chutão para o atacante mais livre (antes era para um lado aleatório)
            let tg = null, to = -1;
            T.players.forEach(q => { if (q.row < 1) return; const o2 = nearestOpp(q).d; if (o2 > to) { to = o2; tg = q } });
            if (tg) passTo(p, tg, true); else kick(p, T.side ? -1 : 1, rnd(-.4, .4), 17, 7.5);
          }
        }
        return;
      }
      const fg = hyp(gx - p.x, HW - p.y), pr = nearestOpp(p), pressured = pr.d < 2.7;
      // 10.3: recebeu o cruzamento na área: finaliza de primeira quando há ângulo
      if (p.primeira) {
        p.primeira = false;
        if (shotQuality(p) > .05 || fg < 11) return shoot(p, aimFor(p), rnd(.45, .85), fg > 12 && Math.random() < .15);
      }
      // 10.3: perto da linha de fundo ou da lateral a IA decide: cruza, toca para trás ou sai da marcação
      if (p.think <= 0 && jogadaBorda(p, pressured, pr)) return;
      // 10.3: segurou demais sem decidir (marcado, sem chute): toca na melhor opção que tiver
      if (p.hold > 3.2 && p.think <= 0) {
        const bp = bestPass(p, true);
        if (bp && bp.sc > -1.5) return passTo(p, bp.q, bp.lob, bp.tx, bp.ty);
      }
      if (p.think <= 0) {
        p.think = rnd(.15, .27) / p.st.iq * nvDe(T).think;
        const sq = shotQuality(p);
        if (sq > nvDe(T).sqMin && fg < tac.shootR + 3 && Math.random() < (sq * .75 + (pressured && fg < 22 ? .35 : 0)) * nvDe(T).atira) { p.wind = { t: .12, a: aimFor(p), col: fg > 13 && fg < 27 && !pressured && Math.random() < .12 + (p.st.s || 3) * .025 }; pose(p, 'prep', .12); return }   // 15.1: às vezes, colocado
        // de vez em quando, com alguém correndo e espaço nas costas da defesa, enfia a bola
        if (!pressured && fwd(T, p.x) > 38 && Math.random() < .22 * tac.passFwd * nvDe(T).ataque) {
          const tp = thruPass(p, null, null, true);
          if (tp && tp.open > 6 && tp.sc > 4.5) return thruPass(p);
        }
        const bp = bestPass(p, pressured);
        if (bp) {
          const want = pressured ? (bp.open > pr.d + 1 && bp.sc > (pr.d < 1.5 ? -2 : .5)) : (bp.gain > 3 && bp.sc > 3.4 - (fwd(T, p.x) > 70 ? .8 : 0)) || (p.hold > 2.4 && bp.sc > 1);
          if (want && Math.random() < (pressured ? .9 : .45 + .3 * tac.passFwd)) return passTo(p, bp.q, bp.lob, bp.tx, bp.ty);
        }
        [p.dribX, p.dribY] = dribbleDir(p);
      }
      // alvo da condução sempre dentro do campo (antes podia ficar fora e o jogador empurrava a bola contra a linha)
      p.tx = clamp(p.x + (p.dribX || (T.side ? -1 : 1)) * 5, 1.5, L - 1.5); p.ty = clamp(p.y + (p.dribY || 0) * 5, 1.5, W - 1.5); p.run = 1;
    }
    /* 10.3: jogada pela ponta. Perto da linha de fundo (ou da lateral, no ataque) o portador olha os companheiros:
       cruzamento para quem está bem colocado na área, passe para trás (de preferência para quem chega na entrada
       da área) ou, sem opção boa, vira para dentro. Nunca toca para alguém marcado de perto nem fica parado com a bola. */
    function livreEm(T, x, y) { let m = 12; other(T).players.forEach(r => { const d = hyp(r.x - x, r.y - y); if (d < m) m = d }); return m }
    function linhaLivre(p, tx, ty, folga) {
      const d = hyp(tx - p.x, ty - p.y) || 1;
      return !other(p.t).players.some(r => {
        const s2 = clamp(((r.x - p.x) * (tx - p.x) + (r.y - p.y) * (ty - p.y)) / (d * d), 0, 1);
        return s2 > .06 && s2 < .97 && hyp(p.x + (tx - p.x) * s2 - r.x, p.y + (ty - p.y) * s2 - r.y) < (folga || 1) + s2 * d * .05;
      });
    }
    /* 11.0: cruzamento pedido pelo jogador: bola alta para o companheiro mais bem colocado na área adversária
       (livre, mais perto do gol e, se o analógico estiver apontado, na direção dele). Ninguém na área: a bola vai
       para a marca do pênalti, para quem chegar. */
    function cruzar(p, dx, dy) {
      const T = p.t, gx = T.side === 0 ? L : 0;
      let best = null;
      T.players.forEach(q => {
        if (q === p || q.role === 'GOL' || q.stun > 0) return;
        const fq = fwd(T, q.x), lq = Math.abs(q.y - HW), d = hyp(q.x - p.x, q.y - p.y);
        if (fq < 80 || lq > 20 || d < 6 || d > 50) return;
        const tx = clamp(q.x + q.vx * .45 + (gx - q.x) * .05, 2, L - 2), ty = clamp(q.y + q.vy * .45, 4, W - 4);
        let sc = Math.min(livreEm(T, tx, ty), 6) + (fq > 88 ? 1.5 : 0) + (lq < 9 ? 1 : 0) - d * .02;
        if (dx != null) sc += (((tx - p.x) * dx + (ty - p.y) * dy) / (hyp(tx - p.x, ty - p.y) || 1)) * 2.5;
        if (!best || sc > best.sc) best = { q, tx, ty, sc };
      });
      if (best) passTo(p, best.q, true, best.tx, best.ty);
      else {
        const tx = wx(T, 94), ty = HW + (p.y < HW ? 3 : -3), d = hyp(tx - p.x, ty - p.y), vz = clamp(d * .22, 3.2, 8);
        kick(p, tx - p.x, ty - p.y, clamp(d * .82 / (2 * vz / 9.8), 6, 21), vz);
        if (p === M.car) M.cs.passes++;
      }
      M.ball.cruz = true; emit({ type: 'cross', team: T.side, name: p.name });
    }
    function jogadaBorda(p, pressured, pr) {
      const T = p.t, fp = fwd(T, p.x), lat = Math.abs(p.y - HW), gx = T.side === 0 ? L : 0;
      const fundo = fp > 90 && lat > 8.5, lado = (p.y < 6 || p.y > W - 6) && fp > 50;
      if (!fundo && !lado) return false;
      // na lateral, longe do gol e com espaço na frente: segue conduzindo (a condução já evita a linha)
      const ataque = fp > 72;
      if (!fundo && !ataque && !pressured && p.hold < 1.4) return false;
      let cruz = null, tras = null;
      T.players.forEach(q => {
        if (q === p || q.role === 'GOL' || q.stun > 0) return;
        const fq = fwd(T, q.x), lq = Math.abs(q.y - HW), d = hyp(q.x - p.x, q.y - p.y);
        if (d < 4 || d > 40) return;
        if (ataque && fq > 87.5 && lq < 17.5) {
          // cruzamento: na frente do companheiro, puxando para o gol
          const tx = clamp(q.x + q.vx * .45 + (gx - q.x) * .05, 2, L - 2), ty = clamp(q.y + q.vy * .45, 4, W - 4);
          const op = livreEm(T, tx, ty);
          let sc = Math.min(op, 6) * .85 + (lq < 8 ? 1.1 : 0) + (fwd(T, tx) > 93 ? .7 : 0) - d * .02 + rnd(-.9, .9);
          if (op < 1.3) sc -= 2.6;
          if (!cruz || sc > cruz.sc) cruz = { q, tx, ty, sc };
        }
        if (fq < fp - 1.5 || (!fundo && fq < fp + 3 && lq < lat - 6)) {
          // passe para trás ou para dentro: rasteiro, com a linha do passe limpa
          const lead = clamp(d / 24, .15, .7), tx = clamp(q.x + q.vx * lead, 1.5, L - 1.5), ty = clamp(q.y + q.vy * lead, 1.5, W - 1.5);
          if (!linhaLivre(p, tx, ty, 1.1)) return;
          const op = livreEm(T, tx, ty);
          if (op < 1.8) return;
          let sc = Math.min(op, 8) * .55 - d * .035 + rnd(-.8, .8);
          if (fq > 79 && lq < 17) sc += 2;                     // entrada da área
          if (fundo && fq > 84 && lq < 11) sc += 1.2;          // a bola rasteira para trás, na marca do pênalti
          if (!tras || sc > tras.sc) tras = { q, tx, ty, sc };
        }
      });
      const urgente = pressured || p.hold > 1.1 || (fundo && fp > 99);
      // variação: às vezes prefere o toque para trás mesmo com cruzamento possível (e vice-versa)
      const pc = cruz ? cruz.sc + (fundo ? .8 : 0) : -9, pt = tras ? tras.sc + (fundo && fp > 97 ? .6 : 0) : -9;
      if (cruz && pc >= 2.2 && pc >= pt - .5 && (urgente || fundo || Math.random() < .45)) {
        passTo(p, cruz.q, true, cruz.tx, cruz.ty);
        M.ball.cruz = true; emit({ type: 'cross', team: T.side, name: p.name });
        return true;
      }
      if (tras && pt >= 1.2 && (urgente || fundo || Math.random() < .5)) { passTo(p, tras.q, false, tras.tx, tras.ty); return true }
      if (urgente) {
        // ninguém bem colocado: sai da marcação virando para dentro e para trás (não fica parado na linha)
        const ix = (T.side === 0 ? -1 : 1) * (fundo ? .75 : .35), iy = (HW - p.y) / (lat || 1);
        const m = hyp(ix, iy) || 1; p.dribX = ix / m; p.dribY = iy / m; p.think = rnd(.35, .55);
        if (p.hold > 2.4 && cruz && cruz.sc > .5) { passTo(p, cruz.q, true, cruz.tx, cruz.ty); M.ball.cruz = true; emit({ type: 'cross', team: T.side, name: p.name }); return true }
        p.tx = clamp(p.x + p.dribX * 5, 1.5, L - 1.5); p.ty = clamp(p.y + p.dribY * 5, 1.5, W - 1.5); p.run = 1;
        return true;
      }
      return false;
    }
    function oppLine(T) {   // linha do último defensor adversário (em coords do time T)
      let m = 0;
      other(T).players.forEach(q => { if (q.role !== 'GOL') m = Math.max(m, fwd(T, q.x)) });
      return m;
    }
    function teamAI(T, dt) {
      const b = M.ball, tac = tacOf(T), fb = fwd(T, b.x), O = other(T);
      const att = b.owner ? b.owner.t === T : (b.last && b.last.t === T && hyp(b.vx, b.vy) > 4);
      const line = oppLine(T);
      const humanHere = M.human === T.side && M.ctrl && M.ctrl.t === T;
      const free = p => p.role !== 'GOL' && p.stun <= 0 && p !== b.owner && !(humanHere && p === M.ctrl);
      const myGx = T.side === 0 ? 0 : L;
      let chaser = null, cover = null, chT = null, fecha = null;
      const fechaPos = new Map();
      if (!b.owner) {
        // bola solta ou passe: vai quem chega primeiro na trajetória
        let bt = 1e9, bt2 = 1e9;
        T.players.forEach(p => {
          if (!free(p)) return;
          if (b.passTo && b.passTo.t === T && p !== b.passTo) return;
          intercept(p, ic1);
          if (ic1.t < bt) { bt2 = bt; cover = chaser; bt = ic1.t; chaser = p; chT = { x: ic1.x, y: ic1.y } }
          else if (ic1.t < bt2) { bt2 = ic1.t; cover = p }
        });
        if (b.passTo && b.passTo.t === T) cover = null;
        if (humanHere && !M.car && hyp(M.ctrl.x - b.x, M.ctrl.y - b.y) < 9 && !(b.passTo && b.passTo.t === T)) { cover = chaser; chaser = null }
      } else if (!att) {
        // pressão no portador, chegando pelo lado do gol
        const o2 = b.owner;
        let p1 = null, d1 = 1e9, p2 = null, d2 = 1e9;
        T.players.forEach(p => { if (!free(p)) return; const d = hyp(p.x - o2.x, p.y - o2.y); if (d < d1) { p2 = p1; d2 = d1; p1 = p; d1 = d } else if (d < d2) { p2 = p; d2 = d } });
        if (!(humanHere && !M.car && hyp(M.ctrl.x - o2.x, M.ctrl.y - o2.y) < 9)) { chaser = p1; cover = p2 } else cover = p1;
        // 11.0: no máximo dois na bola, e o segundo só no nosso terço defensivo; longe do gol, ele segura a posição
        // (antes o segundo mais perto sempre ia junto, e com o 'fecha' chegavam a ir quatro)
        if (fb > 42 && cover !== p1) cover = null;
        /* 9.1: atacante correndo para o gol -> a defesa fecha os espaços:
           o mais perto pressiona, outro fica na frente dele (entre ele e o gol) e mais dois
           fecham as diagonais; a linha recua e estreita para o lado da bola. */
        const gdx = myGx - o2.x, gdy = HW - o2.y, gdd = hyp(gdx, gdy) || 1, vg = (o2.vx * gdx + o2.vy * gdy) / gdd;
        if (vg > 2.2 && gdd < 52) {
          const ux = gdx / gdd, uy = gdy / gdd, k = Math.min(9, gdd * .35), cx = o2.x + ux * k, cy = o2.y + uy * k;
          fecha = { o2, ux, uy };
          const pts = [[cx - uy * 3.4, cy + ux * 3.4], [cx + uy * 3.4, cy - ux * 3.4]];
          // 11.1: quem fecha as diagonais são os meias; a linha de defesa fica inteira (antes saíam zagueiros dela)
          const livres = T.players.filter(p => free(p) && p !== chaser && p !== cover && (p.row > 0 || T.lastRow === 0));
          pts.forEach(([px, py]) => {
            let mp = null, md = 1e9;
            livres.forEach(p => { if (fechaPos.has(p)) return; const d = hyp(p.x - px, p.y - py); if (d < md && d < 22) { md = d; mp = p } });
            if (mp) fechaPos.set(mp, [clamp(px, 1, L - 1), clamp(py, 1, W - 1)]);
          });
        }
      }
      // marcação individual (time sem a bola): defensores e meias pegam o atacante mais próximo da sua zona
      // marcação e apoio mudam devagar: recalcula a cada 8 passos (ou quando a posse muda) e reaproveita
      const refresh = !T.mark || T.lastAtt !== att || T.lastOwner !== b.owner || (M.sn + T.side * 4) % nvDe(T).refaz === 0;
      T.lastAtt = att; T.lastOwner = b.owner;
      const mark = T.mark || (T.mark = new Map()), sup = T.sup || (T.sup = new Map()), area = T.area || (T.area = new Map()), lane = T.lane || (T.lane = new Map());
      if (refresh) { mark.clear(); sup.clear(); lane.clear() }
      if (!att) area.clear();
      if (!att && refresh) {
        const markers = T.players.filter(p => free(p) && p !== chaser && p !== cover && (p.row < T.lastRow || T.tac === 'def'));
        const targets = O.players.filter(q => q.role !== 'GOL' && q !== b.owner);
        const pairs = [];
        markers.forEach(p => {
          const zx = wx(T, clamp(p.bx + (fb - 45) * .55 + tac.push - 2, 7, 99)), zy = p.by;
          targets.forEach(q => { const d = hyp(q.x - zx, q.y - zy); if (d < 20) pairs.push([d - (fwd(T, q.x) < 35 ? 4 : 0), p, q]) });
        });
        pairs.sort((a, c) => a[0] - c[0]);
        const used = new Set();
        pairs.forEach(([, p, q]) => { if (mark.has(p) || used.has(q)) return; mark.set(p, q); used.add(q) });
        /* 11.0: quem ficou sem marcação fecha a linha de passe do portador para o atacante livre mais perigoso
           (o mais perto do nosso gol), em vez de só voltar para a posição da formação */
        const o2 = b.owner && b.owner.t !== T ? b.owner : null;
        if (o2) {
          const livres = targets.filter(q => !used.has(q)).sort((a, c) => fwd(T, a.x) - fwd(T, c.x));
          markers.filter(p => !mark.has(p)).forEach(p => {
            const q = livres.shift(); if (!q) return;
            lane.set(p, q);
          });
        }
      }
      // apoio ao portador: dois companheiros oferecem linha de passe
      if (att && b.owner && b.owner.role !== 'GOL') {
        const o2 = b.owner, dir = T.side === 0 ? 1 : -1;
        if (refresh) {
        const near = T.players.filter(p => free(p) && p.runT <= 0).map(p => ({ p, d: hyp(p.x - o2.x, p.y - o2.y) })).sort((a, c) => a.d - c.d).slice(0, 2);
        const lat = o2.y < HW ? 1 : -1;
        near.forEach((n, i) => {
          const sx = o2.x + dir * (i === 0 ? 9 : -6), sy = o2.y + lat * (i === 0 ? 9 : -7);
          // 10.3: procura em volta do ponto base o lugar mais livre e com a linha de passe limpa
          let bx = clamp(sx, 3, L - 3), by = clamp(sy, 3, W - 3), bs = -1e9;
          for (let k = 0; k < 7; k++) {
            const a = k * .8976, r = k ? 4 : 0, cx = clamp(sx + Math.cos(a) * r, 3, L - 3), cy = clamp(sy + Math.sin(a) * r, 3, W - 3);
            const sc = Math.min(livreEm(T, cx, cy), 7) + (linhaLivre(o2, cx, cy, 1.2) ? 3 : 0) - hyp(cx - n.p.x, cy - n.p.y) * .08;
            if (sc > bs) { bs = sc; bx = cx; by = cy }
          }
          sup.set(n.p, [bx, by]);
        });
        // 10.3: bola aberta no último terço: dois ou três atacam a área (1º pau, 2º pau e marca do pênalti)
        // e um meia fica na entrada da área esperando o passe para trás
        area.clear();
        if (fwd(T, o2.x) > 68 && Math.abs(o2.y - HW) > 12) {
          const s2 = o2.y < HW ? -1 : 1;
          const pts = [[98.5, HW + s2 * 3], [96.5, HW - s2 * 5], [92.5, HW - s2 * 1], [85.5, HW + s2 * 4.5]];
          const livres = T.players.filter(p => free(p) && !sup.has(p) && p.row > 0);
          pts.forEach((pt, i) => {
            let mp = null, md = 1e9;
            livres.forEach(p => { if (area.has(p)) return; const d = hyp(p.x - wx(T, pt[0]), p.y - pt[1]) - (i < 3 && p.row === T.lastRow ? 8 : 0) - (i === 3 && p.row < T.lastRow ? 6 : 0); if (d < md && d < 40) { md = d; mp = p } });
            if (mp) area.set(mp, [wx(T, pt[0]), clamp(pt[1], 4, W - 4)]);
          });
        }
        }
        // corrida em profundidade
        if (T.runT > 0) T.runT -= dt;
        if (T.runT <= 0 && fwd(T, o2.x) > 35 && Math.random() < dt * .5 * nvDe(T).ataque) {
          const cands = T.players.filter(p => free(p) && p.row >= Math.max(1, T.lastRow - 1) && !sup.has(p));
          const r = cands[Math.random() * cands.length | 0];
          if (r) { r.runT = 1.7; T.runT = rnd(2.5, 4.5) }
        }
      }
      const recv = b.passTo && b.passTo.t === T ? b.passTo : null;
      T.players.forEach(p => {
        if (p.runT > 0) p.runT -= dt;
        if (humanHere && p === M.ctrl) return;
        if (p === b.owner) return carrierAI(p, dt);
        if (p.role === 'GOL') return gkAI(p);
        if (p === recv) {
          // receptor vai ao encontro da bola no ponto onde a alcança
          intercept(p, ic2); p.tx = ic2.x; p.ty = ic2.y; p.run = 1.05; return;
        }
        if (p === chaser) {
          if (chT) { p.tx = chT.x; p.ty = chT.y; p.run = 1; return }
          const o2 = b.owner, d = hyp(p.x - o2.x, p.y - o2.y);
          if (d > 2.6) { const gd = hyp(myGx - o2.x, HW - o2.y) || 1; p.tx = o2.x + (myGx - o2.x) / gd * 1.6 + o2.vx * .25; p.ty = o2.y + (HW - o2.y) / gd * 1.6 + o2.vy * .25 }
          else { p.tx = o2.x; p.ty = o2.y }
          p.run = (fecha ? 1.05 : (d > 6 ? 1 : .92) * tac.press) * nvDe(T).corre; return;
        }
        if (p === cover && b.owner && !att && (b.y < 9 || b.y > W - 9) && fwd(T, b.x) < 70) {
          // portador encurralado na lateral: o segundo fecha por dentro (bola só tem a linha de fundo/lateral)
          const o2 = b.owner, s2 = o2.y < HW ? 1 : -1, gd = hyp(myGx - o2.x, HW - o2.y) || 1;
          p.tx = o2.x + (myGx - o2.x) / gd * 1.6; p.ty = o2.y + s2 * 2.4; p.run = 1.02; return;
        }
        if (p === cover) {
          const gd = hyp(myGx - b.x, HW - b.y) || 1, k = fecha ? 4.5 : 6.5;
          p.tx = b.x + (myGx - b.x) / gd * k; p.ty = b.y + (HW - b.y) / gd * k; p.run = fecha ? 1.05 : .95; return;
        }
        if (fechaPos.has(p)) { const q = fechaPos.get(p); p.tx = q[0]; p.ty = q[1]; p.run = 1.02; return }
        if (p.runT > 0 && att) {
          p.tx = wx(T, clamp(Math.max(line, fwd(T, p.x)) + 9, 0, 101)); p.ty = clamp(p.y * .55 + HW * .45, 4, W - 4); p.run = 1.08; return;
        }
        if (area.has(p) && att) { const s = area.get(p); p.tx = s[0]; p.ty = s[1]; p.run = 1.02 }
        else if (sup.has(p)) { const s = sup.get(p); p.tx = s[0]; p.ty = s[1]; p.run = .9 }
        else {
          let f = p.bx + (fb - 45) * .55 + tac.push + (att ? 12 : -2);
          if (att && p.row === T.lastRow) f += 5;
          if (att && p.row > 0) f = Math.min(f, Math.max(line + .5, fb));
          if (!att && p.row === 0) f = Math.min(f, fb - (fecha ? 6 : 3));
          // 11.0: sem a bola, meio-campo a no máximo 14 m da linha de defesa (time compacto, sem buraco entre as linhas)
          if (!att && p.row > 0) { const fd = clamp(Math.min(15 + (fb - 45) * .55 + tac.push - 2, fb - (fecha ? 6 : 3)), 7, 99); f = Math.min(f, fd + 14 * p.row) }
          f = clamp(f, 7, 99);
          const spread = att ? 1.15 : .95;
          p.tx = wx(T, f);
          p.ty = clamp(HW + (p.by - HW) * spread + (b.y - HW) * (att ? .18 : .32), 2, W - 2);
          if (fecha && p.row <= 1) p.ty = p.ty * .82 + (b.y * .6 + HW * .4) * .18;   // linha um pouco mais estreita (11.1: era 40%, amontoava)
          const q = mark.get(p);
          if (q) {
            // fica entre o atacante e o gol...
            const gd = hyp(myGx - q.x, HW - q.y) || 1;
            let mx = q.x + (myGx - q.x) / gd * 1.9, my = q.y + (HW - q.y) / gd * 1.9;
            // ...e, se o adversário tem a bola, fecha a linha de passe até ele (fica no caminho do passe).
            // Longe do nosso gol pesa mais a linha de passe; perto do gol, ficar na frente do atacante.
            const o2 = b.owner && b.owner.t !== T ? b.owner : null;
            if (o2 && o2 !== q) {
              const dq = hyp(o2.x - q.x, o2.y - q.y) || 1, k = Math.min(3.4, dq * .3);
              const lx = q.x + (o2.x - q.x) / dq * k, ly = q.y + (o2.y - q.y) / dq * k;
              const wl = clamp((fwd(T, q.x) - 20) / 30, .25, .75);
              mx = mx * (1 - wl) + lx * wl; my = my * (1 - wl) + ly * wl;
            }
            // 11.0: quanto mais perto do nosso gol, mais colado no atacante
            // 11.1: zagueiro marca no máximo a 70% (segura a linha); meias podem colar mais
            const mk = clamp(.5 + p.st.tk * .06 + (fwd(T, q.x) < 30 ? .18 : 0) + nvDe(T).marca, .15, p.row === 0 ? .7 : .95); p.tx = p.tx * (1 - mk) + mx * mk; p.ty = p.ty * (1 - mk) + my * mk;
          } else if (lane.has(p) && b.owner && b.owner.t !== T) {
            // 11.0: fecha a linha de passe: fica no caminho entre o portador e o atacante livre, sem sair da linha dele
            const q2 = lane.get(p), o2 = b.owner, k = .55, lx = o2.x + (q2.x - o2.x) * k, ly = o2.y + (q2.y - o2.y) * k;
            const fl = Math.min(fwd(T, lx), fwd(T, p.tx) + 6);
            p.tx = wx(T, clamp(fl, 6, 99)) * .7 + p.tx * .3; p.ty = ly * .7 + p.ty * .3;
          }
          p.run = hyp(p.tx - p.x, p.ty - p.y) > 6 ? .85 : .6;
        }
        // espaçamento: não amontoar perto de companheiros nem do portador
        let rx = 0, ry = 0;
        T.players.forEach(q => {
          if (q === p || q.role === 'GOL') return;
          const dx = p.tx - q.x, dy = p.ty - q.y, d = hyp(dx, dy), lim = q === b.owner ? 6 : q.row === p.row && !att ? 7 : 5;
          if (d < lim && d > .01) { rx += dx / d * (lim - d) * .5; ry += dy / d * (lim - d) * .5 }
        });
        p.tx = clamp(p.tx + rx, 1, L - 1); p.ty = clamp(p.ty + ry, 1, W - 1);
      });
      if (!att) espacaLinhas(T, chaser, cover, fechaPos);
    }
    /* 11.1: sem a bola, cada linha (defesa e meio) mantém uma distância mínima entre vizinhos. Antes, com um atacante
       vindo para o gol, o "fechar espaços", as diagonais e a marcação puxavam todos para o lado da bola: dois zagueiros
       ficavam a menos de 4 m em ~80% do tempo e a linha de 4 encolhia para ~20 m. Agora a ordem da linha é mantida e o
       espaço é aberto a partir do mais perto da bola, sem sair do campo. Quem está na bola (pressão e cobertura) fica de fora. */
    function espacaLinhas(T, chaser, cover, fechaPos) {
      const b = M.ball;
      for (let row = 0; row <= Math.min(1, T.lastRow - 1); row++) {
        const ln = T.players.filter(p => p.row === row && p.role !== 'GOL' && p !== chaser && p !== cover && !fechaPos.has(p) && p.stun <= 0 && p !== b.owner && !(M.human === T.side && p === M.ctrl));
        if (ln.length < 2) continue;
        const G = row === 0 ? Math.min(9, 44 / (ln.length - 1)) : Math.min(7, 40 / (ln.length - 1));
        // os lugares (alvos) em ordem; quem está mais em cima no campo fica com o lugar de cima: ninguém cruza o caminho
        // do vizinho (antes a marcação trocava os lados e dois zagueiros se encontravam no meio da linha)
        const y = ln.map(p => p.ty).sort((a, c) => a - c);
        ln.sort((a, c) => a.y - c.y);
        // abre a partir do jogador mais perto da bola, para os dois lados
        let k = 0, bd = 1e9; y.forEach((v, i) => { const d = Math.abs(v - b.y); if (d < bd) { bd = d; k = i } });
        for (let i = k + 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + G);
        for (let i = k - 1; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - G);
        // não passa das laterais: desliza a linha toda para dentro
        const lo = 3, hi = W - 3;
        if (y[0] < lo) { const d = lo - y[0]; for (let i = 0; i < y.length; i++) y[i] += d }
        if (y[y.length - 1] > hi) { const d = y[y.length - 1] - hi; for (let i = 0; i < y.length; i++) y[i] -= d }
        ln.forEach((p, i) => { p.ty = clamp(y[i], 2, W - 2) });
      }
    }
    /* 9.2: IA do goleiro, por ordem de prioridade:
       1) chute vindo: vai ao ponto decidido (o mergulho é posado em saves());
       2) bola solta, cruzamento ou passe em profundidade: sai e pega se chegar antes de todos
          (dentro da área com qualquer folga; fora dela, como líbero, só com folga boa);
       3) 1 contra 1: atacante entrando sem ninguém entre ele e o gol -> sai fechando o ângulo e,
          bem perto, mergulha nos pés (ver "abafa" nos desarmes);
       4) posição: na bissetriz do ângulo que a bola faz com as DUAS traves (não com o centro do gol),
          mais adiantado quanto mais perto a bola; bola de lado perto do gol -> cola na primeira trave;
          bola lá no ataque do time dele -> adiantado, fora da linha. */
    function gkAI(p) {
      const T = p.t, b = M.ball, gx = T.side === 0 ? 0 : L, fb = fwd(T, b.x), O = other(T);
      const sh = b.shot;
      if (deitado(p) && p.mgS) { p.tx = p.x; p.ty = p.y; p.run = 0; return }   // 15.1: no chão, levanta antes de qualquer coisa
      if (sh && sh.decided && sh.gk === p) {
        // 11.0: o goleiro só reage depois do tempo de reação dele
        if (sh.reac && M.t - sh.t0 < sh.reac) { p.tx = p.x; p.ty = p.y; p.run = .3; return }
        if (sh.dy == null && (!sh.reagiu || (sh.mgEm && M.t >= sh.mgEm))) { sh.reagiu = true; const rr = gkReage(p, sh); if (rr === true) { p.tx = p.x; p.ty = p.y; p.run = 0; return } }
        if (sh.mgEm && M.t < sh.mgEm) { p.tx = p.x; p.ty = p.y + sh.mgLado * .5; p.run = .45; return }   // passinho para o lado do pulo
        p.tx = wx(T, .8); p.ty = sh.dy != null ? sh.dy : sh.save ? sh.cy : p.y + (sh.cy - p.y) * .35; p.run = 1.7; return;
      }
      if (M.treino && M.state === 'pen') { p.tx = wx(T, .3); p.ty = HW; p.run = .5; return }
      if (!b.owner && fb < 30 && Math.abs(b.y - HW) < 26 && !(b.passTo && b.passTo.t === T && b.passTo !== p)) {
        intercept(p, ic1);
        const fx = fwd(T, ic1.x), naArea = fx < 17.2 && Math.abs(ic1.y - HW) < 20.2;
        if ((naArea || (fx < 26 && Math.abs(ic1.y - HW) < 24)) && ic1.t < 2.6) {
          let ot = 1e9;
          O.players.forEach(q => { if (q.stun <= 0) ot = Math.min(ot, intercept(q, ic2).t) });
          if (ic1.t < ot - (naArea ? .06 : .4)) { p.tx = ic1.x; p.ty = ic1.y; p.run = 1.22; return }
        }
      }
      const c = b.owner && b.owner.t !== T ? b.owner : null;
      if (c) {
        const fc = fwd(T, c.x), dc = hyp(c.x - gx, c.y - HW) || 1;
        let livre = true;
        T.players.forEach(q => { if (livre && q !== p && q.stun <= 0 && fwd(T, q.x) < fc - .5 && segDist(c.x, c.y, gx, HW, q.x, q.y) < 1.8) livre = false });
        const vaiGol = ((gx - c.x) * c.vx + (HW - c.y) * c.vy) / dc > 3;
        if ((fc < 21 || (fc < 26 && vaiGol)) && Math.abs(c.y - HW) < 17 && livre) {
          // 15.1: sai fechando o ângulo e, de perto, encurta até a bola (onde ela vai estar daqui a pouco) para abafar
          const px = c.x + c.vx * .25, py = c.y + c.vy * .25, d2 = hyp(px - gx, py - HW) || 1;
          const folga = d2 > 14 ? 3 : d2 > 9 ? 2.2 : 1.2;
          const ux = (px - gx) / d2, uy = (py - HW) / d2, dist = clamp(d2 - folga, 1.2, 11);
          p.tx = gx + ux * dist; p.ty = HW + uy * dist; p.run = 1.3; p.saiu = true; return;
        }
      }
      p.saiu = false;
      const d1 = hyp(b.x - gx, b.y - GY1), d2 = hyp(b.x - gx, b.y - GY2);
      const ay = GY1 + GW * d1 / (d1 + d2);           // bissetriz do ângulo da bola com as traves
      const dx = b.x - gx, dy = b.y - ay, dist = hyp(dx, dy) || 1;
      let r = clamp(.9 + (42 - dist) * .06, .7, 3.1);
      if (fb > 58) r = clamp((fb - 50) * .18, 3, 10);  // time dele atacando: goleiro adiantado (líbero)
      p.tx = gx + dx / dist * r; p.ty = clamp(ay + dy / dist * r, GY1 - 1, GY2 + 1);
      if (fb < 13 && Math.abs(b.y - HW) > 8.5) { p.ty = b.y < HW ? GY1 + .5 : GY2 - .5; p.tx = wx(T, .9) }   // cola na 1ª trave
      p.run = hyp(p.tx - p.x, p.ty - p.y) > 3 ? 1.02 : .8;
      // 11.0: atacante armando o chute perto da área: o goleiro firma os pés (só ajusta, não corre)
      const arma = O.players.find(q => q.wind);
      if (arma && fwd(T, arma.x) < 30 && hyp(p.tx - p.x, p.ty - p.y) < 1.5) { p.tx = p.x + (p.tx - p.x) * .3; p.ty = p.y + (p.ty - p.y) * .3; p.run = .5 }
    }

    /* ---------- controle humano ---------- */
    function nearestOwn(T, x, y, excl) {
      let best = null, bd = 1e9;
      T.players.forEach(p => { if (p.role === 'GOL' || p === excl) return; const d = hyp(p.x - x, p.y - y); if (d < bd) { bd = d; best = p } });
      return best;
    }
    function clearInput(keepHeld) {
      const I = M.input, B = M.buf;
      I.pass = I.shoot = I.shootPress = I.sw = I.thru = I.cross = I.colocado = false;
      B.pass = B.press = B.shot = B.thru = B.cross = 0; B.col = false; M.charge = 0;
      // se o dedo ainda está no CHUTE, a próxima soltura não deve disparar um chute
      B.skipRel = keepHeld ? !!I.shootHeld : false;
    }
    function humanStep(dt) {
      const T = M.teams[0], b = M.ball, I = M.input, B = M.buf;
      if (M.car) {
        M.ctrl = M.car;
        if (I.sw) {
          I.sw = false;
          if (b.owner !== M.car && M.ask <= 0) { M.ask = 2.6; emit({ type: 'ask', team: 0 }) }
        }
      } else {
      // com a bola nos pés, o goleiro também passa para o seu controle
      if (b.owner && b.owner.t === T) M.ctrl = b.owner;
      else if (b.passTo && b.passTo.t === T && b.passTo.role !== 'GOL') M.ctrl = b.passTo;
      if (!M.ctrl || (M.ctrl.role === 'GOL' && b.owner !== M.ctrl)) M.ctrl = nearestOwn(T, b.x, b.y);
      // troca automática de jogador:
      // 1) no momento em que o adversário toma a bola, assume quem está mais perto dela
      // 2) bola longe do controlado e analógico solto: assume o mais próximo (com intervalo para não ficar pulando)
      const ownT = b.owner ? b.owner.t : null;
      if (M.swCd > 0) M.swCd -= dt;
      if (ownT && ownT !== T && M.lastOwnT !== ownT) { const n = nearestOwn(T, b.x, b.y); if (n) M.ctrl = n; M.swCd = .6 }
      M.lastOwnT = ownT || M.lastOwnT;
      if (ownT !== T && !(b.passTo && b.passTo.t === T) && M.swCd <= 0 && hyp(I.x, I.y) < .2) {
        const n = nearestOwn(T, b.x, b.y);
        if (n && n !== M.ctrl && hyp(M.ctrl.x - b.x, M.ctrl.y - b.y) - hyp(n.x - b.x, n.y - b.y) > 8) { M.ctrl = n; M.swCd = .8 }
      }
      }
      const p = M.ctrl, has = b.owner === p;
      // toques viram pedidos com validade curta
      if (I.pass) { I.pass = false; B.pass = .32 }
      if (I.thru) { I.thru = false; B.thru = .32 }
      if (I.cross) { I.cross = false; B.cross = .32 }
      if (I.shootPress) { I.shootPress = false; B.press = .32 }
      if (I.shoot) {
        I.shoot = false;
        if (B.skipRel) B.skipRel = false;
        else { B.shot = .4; B.pw = Math.max(.15, M.charge); B.col = !!I.colocado }   // 15.1: CHUTE arrastado para a esquerda = colocado
        I.colocado = false;
      }
      // bola chegando para o jogador controlado (passe para ele ou bola solta bem perto)
      const incoming = !has && (b.passTo === p || (!b.owner && hyp(b.x - p.x, b.y - p.y) < 3.2));
      const oppHas = !!(b.owner && b.owner.t !== T);
      const decay = dt * (incoming ? .12 : 1);   // enquanto a bola vem, o pedido fica guardado (até ~3 s)
      if (I.sw && !has) { M.ctrl = nearestOwn(T, b.x, b.y, p) || p; I.sw = false; B.pass = 0; return }
      I.sw = false;
      let ix = I.x, iy = I.y; const im = hyp(ix, iy);
      if (im > 1) { ix /= im; iy /= im }
      if (p.slide > 0) { B.pass = B.press = B.shot = 0; return }
      let sp = p.st.spd * (I.sprint ? 1.22 : .95) * (has ? .93 : 1);
      // 11.3: goleiro com a bola nas mãos só caminha; segurou mais de 6 s, ele mesmo repõe (a IA faz a reposição)
      if (has && p.role === 'GOL' && deitado(p)) { p.hvx = p.hvy = 0; B.pass = B.thru = B.cross = B.shot = B.press = 0; return }   // 15.1: no chão com a bola: levanta primeiro
      if (has && p.role === 'GOL') {
        p.hold = (p.hold || 0) + dt;
        if (p.gkMao) { sp *= .4; if (p.hold > 6) { M.ctrl = nearestOwn(T, b.x, b.y) || p; p.hold = 1.3; return } }
      }
      p.hvx = ix * sp; p.hvy = iy * sp;
      // assistência de recepção: o receptor vai ao ponto onde alcança a bola.
      // analógico solto = assistência total; analógico empurrado = mistura (o jogador ainda manda)
      if (!has && b.passTo === p) {
        intercept(p, ic2);
        const dx = ic2.x - p.x, dy = ic2.y - p.y, d = hyp(dx, dy);
        const near = hyp(b.x - p.x, b.y - p.y) < 3.5;
        const w = im < .2 ? 1 : near ? .7 : .45;
        if (d > .25) {
          const k = p.st.spd * clamp(d / 2, .35, 1) * (I.sprint ? 1.15 : 1);
          p.hvx = p.hvx * (1 - w) + dx / d * k * w; p.hvy = p.hvy * (1 - w) + dy / d * k * w;
        } else if (im < .2) { p.hvx = p.hvy = 0 }
      }
      if (has) {
        B.press = 0;
        if (B.cross > 0) {
          // 11.0: cruzamento (botão PASSE arrastado para cima / tecla I / Bolinha no controle)
          B.cross = 0; B.pass = 0; B.thru = 0; B.shot = 0; M.charge = 0;
          if (I.shootHeld) B.skipRel = true;
          cruzar(p, im > .25 ? ix : null, im > .25 ? iy : null);
          return;
        }
        if (B.thru > 0) {
          B.thru = 0; B.pass = 0; B.shot = 0; M.charge = 0;
          if (I.shootHeld) B.skipRel = true;
          if (!thruPass(p, im > .25 ? ix : null, im > .25 ? iy : null)) B.pass = .1;   // ninguém na frente: vira passe normal
          return;
        }
        if (B.pass > 0) {
          B.pass = 0; B.shot = 0; M.charge = 0;
          if (I.shootHeld) B.skipRel = true;
          let dx = im > .25 ? ix : p.fx, dy = im > .25 ? iy : p.fy;
          let best = null, bs = -1e9;
          T.players.forEach(q => {
            if (q === p) return;
            const qx = q.x - p.x, qy = q.y - p.y, d = hyp(qx, qy);
            if (d < 3 || d > 45) return;
            const dot = (qx * dx + qy * dy) / d;
            if (dot < .55) return;
            const sc = dot * 2.2 - d / 35;
            if (sc > bs) { bs = sc; best = q }
          });
          if (best) passTo(p, best, hyp(best.x - p.x, best.y - p.y) > 26);
          else { kick(p, dx, dy, 13, 0); if (p === M.car) M.cs.passes++ }
          return;
        }
        if (I.shootHeld && !B.skipRel) M.charge = Math.min(1, M.charge + dt / .85);
        if (B.shot > 0) {
          const pw = Math.max(.15, B.pw, M.charge); B.shot = 0; M.charge = 0;
          const gx = L, gdx = gx - p.x, gdy = HW - p.y;
          const facingGoal = (p.fx * gdx + p.fy * gdy) / (hyp(gdx, gdy) || 1) > -.1;
          if (facingGoal || fwd(T, p.x) > 60) {
            const aim = B.col && im <= .2 ? null : HW + (im > .2 ? clamp(iy, -1, 1) : rnd(-.8, .8)) * (GW / 2 - .3);
            shoot(p, aim, pw, B.col); B.col = false;
          } else kick(p, p.fx, p.fy, 16 + pw * 12, pw * 5);
        }
      } else {
        // segurar CHUTE enquanto a bola chega já vai carregando a força (chute de primeira)
        if (I.shootHeld && incoming && !B.skipRel) M.charge = Math.min(1, M.charge + dt / .85);
        else if (!I.shootHeld) M.charge = 0;
        // passe sem a bola não troca mais de jogador (para isso existe o TROCAR); fica guardado só se a bola estiver chegando
        if (B.pass > 0 && !incoming) B.pass = 0;
        if (B.thru > 0 && !incoming) B.thru = 0;
        if (B.cross > 0 && !incoming) B.cross = 0;
        if (B.press > 0 && !incoming) {
          B.press = 0;
          // carrinho só quando o adversário está com a bola; sai no toque, não na soltura
          if (oppHas && p.stun <= 0) {
            p.slide = .38; p.slid = false; const m = hyp(p.fx, p.fy) || 1; p.vx = p.fx / m * 10.5; p.vy = p.fy / m * 10.5;
            if (I.shootHeld) B.skipRel = true;
            return;
          }
        }
        if (B.shot > 0 && !incoming) B.shot = 0;
      }
      if (B.pass > 0) B.pass -= decay;
      if (B.thru > 0) B.thru -= decay;
      if (B.cross > 0) B.cross -= decay;
      if (B.press > 0) B.press -= decay;
      if (B.shot > 0) B.shot -= decay;
    }

    /* ---------- passo da física ---------- */
    /* ---------- 10.3: bola parada (lateral, escanteio e tiro de meta) ----------
       Antes o jogo só teleportava o jogador mais perto para o lugar da bola e seguia na hora, com os adversários a
       6 m que já podiam ir em cima. Agora a partida para (estado 'sp'): o cobrador vai até a bola, os dois times se
       arrumam em posições da jogada e os adversários ficam fora da zona proibida até a cobrança:
       lateral 5 m do cobrador, escanteio 9,15 m da bola e tiro de meta fora da área (e a 9,15 m da bola).
       Depois da cobrança tudo volta ao normal. */
    /* 11.1: FALTAS. Parte dos botes da IA (mais por trás) e carrinhos que pegam o jogador em vez da bola são falta.
       Apito, o jogador derrubado cai, "FALTA!" e, depois de ~1 s, a cobrança: dentro da área de quem fez a falta é
       pênalti; perto do gol (até ~30 m, no último terço) é falta perigosa, com barreira a 9,15 m e o goleiro do outro
       lado; longe, uma cobrança como as outras, com o adversário a 9,15 m. */
    const FALTA_BOTE = .3;
    function falta(autor, vitima) {
      if (M.state !== 'play') return;
      const T = vitima.t, b = M.ball, x = clamp(vitima.x, 1, L - 1), y = clamp(vitima.y, 1, W - 1);
      const pen = fwd(autor.t, x) < AREA && Math.abs(y - HW) < AREAW;
      vitima.stun = .9; autor.vx *= .3; autor.vy *= .3; b.owner = null; b.vx *= .2; b.vy *= .2; b.shot = null; b.passTo = null;
      M.state = 'apito'; M.apito = { t: .95, tipo: pen ? 'penalti' : 'falta', T, x, y };
      if (!M.fast) { M.f2 = pen ? 'PÊNALTI!' : 'FALTA!'; M.f2c = pen ? '#fca5a5' : '#fde047'; M.f2T = 1.1 }
      emit({ type: pen ? 'penalti' : 'falta', team: T.side, autor: autor.name, vitima: vitima.name });
    }
    function apitoStep(dt) {
      const A = M.apito, b = M.ball;
      A.t -= dt;
      all().forEach(p => { if (p.stun > 0) p.stun -= dt; p.vx *= .9; p.vy *= .9; p.x += p.vx * dt; p.y += p.vy * dt });
      b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .92; b.vy *= .92;
      if (A.t <= 0) { M.apito = null; M.state = 'play'; bolaParada(A.tipo, A.T, A.x, A.y) }
    }
    const AREA = 16.5, AREAW = 20.16;
    const SP_NOME = { throw: 'LATERAL', corner: 'ESCANTEIO', goalkick: 'TIRO DE META', falta: 'FALTA', penalti: 'PÊNALTI' };
    // ponto base de cada jogador na formação, para a bola em (bx) e o time atacando ou não
    function posBase(p, att, bx, by) {
      const T = p.t, tac = tacOf(T), fb = fwd(T, bx);
      let f = p.bx + (fb - 45) * .55 + tac.push + (att ? 12 : -2);
      if (att && p.row === T.lastRow) f += 5;
      f = clamp(f, 7, 97);
      return [wx(T, f), clamp(HW + (p.by - HW) * (att ? 1.15 : .95) + (by - HW) * (att ? .18 : .32), 3, W - 3)];
    }
    function bolaParada(tipo, T, x, y) {
      const b = M.ball, O = other(T);
      fazTrocas();   // 11.1: substituições pendentes saem aqui, antes da cobrança
      const pode = p => p.role !== 'GOL' && !(p.trote > 0);
      let bx, by, taker;
      if (tipo === 'throw') {
        bx = clamp(x, 1, L - 1); by = y < HW ? 0 : W;
        taker = T.players.filter(pode).sort((a, c) => hyp(a.x - bx, a.y - by) - hyp(c.x - bx, c.y - by))[0];
      } else if (tipo === 'corner') {
        bx = wx(T, L - .5); by = y < HW ? .5 : W - .5;
        // o mais perto da bandeirinha (um meia, se houver um quase tão perto quanto): antes vinha um meia lá do outro lado
        const dd = p => hyp(p.x - bx, p.y - by), c = T.players.filter(pode).sort((a, q) => dd(a) - dd(q));
        const mei = c.find(p => p.row > 0 && p.row < T.lastRow);
        taker = mei && dd(mei) < dd(c[0]) + 7 ? mei : c[0];
      } else if (tipo === 'falta' || tipo === 'penalti') {
        if (tipo === 'penalti') { bx = wx(T, L - 11); by = HW } else { bx = x; by = y }
        // cobrador: no pênalti ou na falta perigosa, o melhor batedor perto; senão, o mais perto
        const dd = p => hyp(p.x - bx, p.y - by), c = T.players.filter(pode);
        const perigo = tipo === 'penalti' || (hyp(wx(T, L) - bx, HW - by) < 30 && fwd(T, bx) > 72);
        // 12.2: batedor escolhido nas Funções do Manager (pênalti sempre; falta só a perigosa)
        const des = c.find(p => p.ref && (tipo === 'penalti' ? p.ref.batPen : perigo && p.ref.batFal));
        taker = des || (perigo ? c.filter(p => dd(p) < 32).sort((a, q) => q.st.s - a.st.s || dd(a) - dd(q))[0] : null) || c.sort((a, q) => dd(a) - dd(q))[0];
      } else {
        bx = wx(T, 5.5); by = HW + (y < HW ? -4.5 : 4.5);
        taker = T.players[0];
      }
      b.owner = null; b.x = bx; b.y = by; b.z = 0; b.vx = b.vy = b.vz = 0; b.passTo = null; b.shot = null; b.pf = null; b.cruz = false; b.tried = new Set(); b.last = taker;
      predSn = -1;
      M.ap.forEach(p => { p.wind = null; p.slide = 0; p.stun = 0; p.runT = 0; p.gkMao = false; p.hold = 0; p.primeira = false; p.cool = 0 });
      if (taker.trote > 0) taker.trote = 0;
      // onde o cobrador fica: atrás da bola, na direção da cobrança
      let sx, sy;
      if (tipo === 'throw') { sx = bx; sy = by ? W + .45 : -.45 }
      else { const tx = wx(T, tipo === 'corner' ? L - 12 : tipo === 'falta' || tipo === 'penalti' ? L : 40), ty = HW, d = hyp(tx - bx, ty - by) || 1; sx = bx - (tx - bx) / d * (tipo === 'penalti' ? 1.6 : .75); sy = by - (ty - by) / d * (tipo === 'penalti' ? 1.6 : .75) }
      const human = T.side === 0 && M.human === 0 && !M.demo && !M.fast && (!M.car || taker === M.car);
      const perigo = tipo === 'falta' && hyp(wx(T, L) - bx, HW - by) < 30 && fwd(T, bx) > 72;
      M.sp = { tipo, T, bx, by, sx, sy, taker, t: 0, human, pronto: 0, perigo };
      // câmera às costas do cobrador (só na partida jogável, com zoom): o gol fica para cima na tela
      if (human && M.zoomed && (perigo || tipo === 'penalti')) {
        const gx = wx(T, L), ux = gx - bx, uy = HW - by, A = -Math.PI / 2 - Math.atan2(uy, ux), base = M.portrait ? -Math.PI / 2 : 0;
        let r = A - base; while (r > Math.PI) r -= 2 * Math.PI; while (r < -Math.PI) r += 2 * Math.PI;
        const m = hyp(ux, uy) || 1;
        M.rotAlvo = r; M.camAlvo = [bx + ux / m * Math.min(9, m * .45), by + uy / m * Math.min(9, m * .45)];
        M.penAim = 0; M.charge = 0; M.linha = null;
      }
      M.state = 'sp';
      if (M.human === 0) { clearInput(true); if (human) M.ctrl = taker; else if (!M.car && T.side === 1) M.ctrl = nearestOwn(M.teams[0], bx, by) || M.ctrl }
      spPosicoes();
      if (!M.fast) { M.f2 = SP_NOME[tipo]; M.f2c = '#e2e8f0'; M.f2T = 1.1 }
      emit({ type: tipo, team: T.side });
    }
    // alvos de todos durante a bola parada
    function spPosicoes() {
      const S = M.sp, T = S.T, O = other(T), { bx, by, tipo } = S;
      const usados = new Set([S.taker]);
      const alvo = (p, x, y, run) => { p.tx = clamp(x, -.4, L + .4); p.ty = clamp(y, -.4, W + .4); p.run = run || .85; usados.add(p) };
      const maisPerto = (lista, x, y) => lista.filter(p => !usados.has(p)).sort((a, c) => hyp(a.x - x, a.y - y) - hyp(c.x - x, c.y - y))[0];
      alvo(S.taker, S.sx, S.sy, 1.2);
      const dirT = T.side === 0 ? 1 : -1, inw = by < HW ? 1 : -1;
      if (tipo === 'throw') {
        // três opções curtas para o cobrador: à frente pela linha, por dentro e atrás
        const ops = [[bx + dirT * 9, by + inw * 5], [bx + dirT * 2, by + inw * 11], [bx - dirT * 8, by + inw * 6]];
        const meus = T.players.filter(p => p.role !== 'GOL');
        const rec = [];
        ops.forEach(([x, y]) => { const q = maisPerto(meus, x, y); if (q) { alvo(q, clamp(x, 3, L - 3), clamp(y, 3, W - 3), .95); rec.push(q) } });
        // marcação: um defensor em cada opção, entre ela e o gol dele
        const deles = O.players.filter(p => p.role !== 'GOL'), gO = O.side === 0 ? 0 : L;
        rec.forEach(q => { const m = maisPerto(deles, q.tx, q.ty); if (m) { const d = hyp(gO - q.tx, HW - q.ty) || 1; alvo(m, q.tx + (gO - q.tx) / d * 1.8, q.ty + (HW - q.ty) / d * 1.8, .95) } });
      } else if (tipo === 'corner') {
        // área: 1º pau, 2º pau, marca do pênalti e pequena área; um na entrada da área e um opção curta
        const pts = [[99, HW - inw * 3], [97, HW + inw * 5], [93.5, HW + inw * 1], [100.5, HW + inw * 1.5], [86.5, HW - inw * 4], [L - 9, by + inw * 11]];
        const meus = T.players.filter(p => p.role !== 'GOL').sort((a, c) => c.row - a.row || (c.st.s - a.st.s));
        const atacantes = [];
        pts.forEach((pt, i) => {
          const cand = meus.filter(p => !usados.has(p) && (i < 4 ? p.row > 0 || meus.filter(q => q.row === 0 && usados.has(q)).length < 2 : true));
          const q = i < 4 ? cand[0] : maisPerto(cand, wx(T, pt[0]), pt[1]);
          if (q) { alvo(q, wx(T, pt[0]), pt[1], .95); if (i < 4) atacantes.push(q) }
        });
        // quem sobrou (defensores) fica atrás, perto do meio de campo, com o goleiro adiantado
        T.players.forEach(p => { if (usados.has(p)) return; if (p.role === 'GOL') alvo(p, wx(T, 16), HW, .7); else alvo(p, wx(T, 52 + (p.i % 3) * 3), clamp(p.by, 12, W - 12), .8) });
        // defesa: goleiro no gol, marcadores colados nos atacantes da área (do lado do gol), um no 1º pau,
        // um na entrada da área; os dois mais avançados ficam no meio para o contra-ataque
        const gk = O.players[0]; alvo(gk, wx(T, L - .8), HW - inw * .8, .8);
        const deles = O.players.filter(p => p.role !== 'GOL').sort((a, c) => a.row - c.row);
        atacantes.forEach(q => { const m = deles.find(p => !usados.has(p)); if (m) alvo(m, q.tx + dirT * 1.1, q.ty - inw * .4, .95) });
        const z = [[L - 1, HW - inw * (3.66 + .4)], [L - 6, HW - inw * 3], [L - 15.5, HW], [L - 20, HW + inw * 8]];
        z.forEach(([fx, y]) => { const m = deles.find(p => !usados.has(p) && p.row < O.lastRow); if (m) alvo(m, wx(T, fx), y, .9) });
        O.players.forEach(p => { if (!usados.has(p)) alvo(p, wx(T, 45 - (p.i % 2) * 6), HW + (p.by - HW) * .6, .8) });
      } else if (tipo === 'penalti') {
        // pênalti: todo mundo fora da área e da meia-lua; goleiro na linha
        const gk = O.players[0]; alvo(gk, wx(T, L - .5), HW, .8);
        [T, O].forEach(X => X.players.forEach((p, k) => {
          if (usados.has(p)) return;
          if (p.role === 'GOL') return alvo(p, wx(T, 40), HW, .7);
          const lado = k % 2 ? 1 : -1; alvo(p, wx(T, L - 19.5 - (k % 3) * 2.3), HW + lado * (6 + (k % 4) * 4), .85);
        }));
      } else if (tipo === 'falta' && S.perigo) {
        // falta perigosa: barreira a 9,15 m na linha da bola para o gol, cobrindo o lado da 1ª trave; goleiro do outro lado
        const gx = wx(T, L), ux0 = gx - bx, uy0 = HW - by, um = hyp(ux0, uy0) || 1, ux = ux0 / um, uy = uy0 / um, vx = -uy, vy = ux;
        const d = um, n = d < 20 ? 4 : d < 25 ? 3 : 2, lado = by < HW ? -1 : 1;   // lado da 1ª trave
        const cx = bx + ux * 9.4, cy = by + uy * 9.4, desl = (vy * lado > 0 ? 1 : -1) * .5;
        const deles = O.players.filter(p => p.role !== 'GOL').sort((a, c) => hyp(a.x - cx, a.y - cy) - hyp(c.x - cx, c.y - cy));
        S.barreira = [];
        for (let k = 0; k < n && k < deles.length; k++) { const o2 = (k - (n - 1) / 2) * .75 + desl, q = deles[k]; alvo(q, cx + vx * o2, cy + vy * o2, .95); S.barreira.push(q) }
        S.wR = 9.4; S.wc = [cx + vx * desl, cy + vy * desl]; S.wl = n * .75 / 2 + .35;
        const gk = O.players[0]; alvo(gk, wx(T, L - .7), clamp(HW - lado * 1.4, GY1 + .7, GY2 - .7), .8);
        // atacantes na área e um para o toque curto; marcadores neles
        const meus = T.players.filter(p => p.role !== 'GOL' && !usados.has(p)).sort((a, c) => c.row - a.row || c.st.s - a.st.s);
        const pts = [[94, HW + 4], [95.5, HW - 4], [90, HW], [null]], atq = [];
        pts.forEach((pt, i) => { const q = meus.find(p => !usados.has(p)); if (!q) return; if (pt[0] == null) alvo(q, bx - ux * 2 + vx * 4, by - uy * 2 + vy * 4, .9); else { alvo(q, wx(T, pt[0]), pt[1], .9); atq.push(q) } });
        const marc = O.players.filter(p => p.role !== 'GOL' && !usados.has(p));
        atq.forEach(q => { const m = marc.find(p => !usados.has(p)); if (m) alvo(m, q.tx + dirT * 1, q.ty, .9) });
      } else if (tipo === 'falta') {
        // falta longe do gol: opções em volta do cobrador (para frente, para os lados e para trás)
        const meus = T.players.filter(p => p.role !== 'GOL');
        const ops = [[bx + dirT * 12, by + (by < HW ? 6 : -6)], [bx + dirT * 2, by + (by < HW ? 11 : -11)], [bx - dirT * 9, by]];
        const rec = [];
        ops.forEach(([x, y]) => { const q = maisPerto(meus, x, y); if (q) { alvo(q, clamp(x, 3, L - 3), clamp(y, 3, W - 3), .95); rec.push(q) } });
        const deles = O.players.filter(p => p.role !== 'GOL'), gO = O.side === 0 ? 0 : L;
        rec.forEach(q => { const m = maisPerto(deles, q.tx, q.ty); if (m) { const d = hyp(gO - q.tx, HW - q.ty) || 1; alvo(m, q.tx + (gO - q.tx) / d * 1.8, q.ty + (HW - q.ty) / d * 1.8, .95) } });
      } else {
        // tiro de meta: zagueiros abertos na área, laterais e meias no campo, atacantes adiantados
        const meus = T.players.filter(p => p.role !== 'GOL').sort((a, c) => a.row - c.row);
        const zag = meus.filter(p => p.row === 0);
        const cb = zag.slice().sort((a, c) => Math.abs(a.by - HW) - Math.abs(c.by - HW)).slice(0, 2);
        cb.forEach((p, i) => alvo(p, wx(T, 11), HW + (p.by < HW || (cb.length === 2 && i === 0) ? -12 : 12), .85));
        meus.forEach(p => { if (usados.has(p)) return; const [x, y] = posBase(p, true, wx(T, 30), HW); alvo(p, x, y, .85) });
        // adversário: pressiona fora da área; o resto na formação dele
        O.players.forEach(p => {
          if (p.role === 'GOL') return alvo(p, wx(O, 9), HW, .7);
          const [x, y] = posBase(p, false, wx(T, 30), HW);
          alvo(p, x, y, .85);
        });
      }
      // goleiros e quem ficou sem tarefa: posição da formação
      [T, O].forEach(X => X.players.forEach(p => {
        if (usados.has(p)) return;
        if (p.role === 'GOL') { alvo(p, wx(X, 3), HW, .7); return }
        const [x, y] = posBase(p, X === T, bx, by); alvo(p, x, y, .85);
      }));
      // ninguém do adversário com alvo dentro da zona proibida (no pênalti, ninguém além do batedor e do goleiro)
      (tipo === 'penalti' ? M.ap : O.players).forEach(p => { if (p === S.taker || (tipo === 'penalti' && p === O.players[0])) return; const q = fora(p.tx, p.ty); p.tx = q[0]; p.ty = q[1] });
    }
    // empurra (x, y) para fora da zona proibida da bola parada atual
    const FQ = [0, 0];
    function fora(x, y) {
      const S = M.sp; FQ[0] = x; FQ[1] = y;
      if (!S) return FQ;
      const cx = S.tipo === 'throw' ? S.sx : S.bx, cy = S.tipo === 'throw' ? S.sy : S.by, R = S.tipo === 'throw' ? 5 : 9.15;
      if (S.tipo === 'penalti') {   // fora da área (do lado de quem defende) e da meia-lua
        const T = S.T, fx = fwd(T, x);
        if (fx > L - AREA - .4 && Math.abs(y - HW) < AREAW + .4) x = wx(T, L - AREA - .5);
        const d = hyp(x - cx, y - cy); if (d < R) { const ux = (x - cx) / (d || 1), uy = (y - cy) / (d || 1); x = cx + ux * R; y = cy + uy * R; if (fwd(T, x) > L - AREA - .4) x = wx(T, L - AREA - .5) }
        FQ[0] = x; FQ[1] = y; return FQ;
      }
      const d = hyp(x - cx, y - cy);
      if (d < R) {
        let ux = (x - cx) / (d || 1), uy = (y - cy) / (d || 1);
        if (d < 1e-3) { ux = 0; uy = cy < HW ? 1 : -1 }
        x = cx + ux * R; y = cy + uy * R;
        // não manda ninguém para fora do campo: escorrega ao longo do círculo para dentro
        if (y < .5 || y > W - .5 || x < .5 || x > L - .5) { const a = Math.atan2(HW - cy, HL - cx); x = cx + Math.cos(a) * R; y = cy + Math.sin(a) * R }
      }
      if (S.tipo === 'goalkick') {
        const T = S.T, fx = fwd(T, x);
        if (fx < AREA + .4 && Math.abs(y - HW) < AREAW + .4) {
          const sx2 = AREA + .4 - fx, sy2 = AREAW + .4 - Math.abs(y - HW);
          if (sx2 <= sy2) x = wx(T, AREA + .4); else y = HW + (y < HW ? -1 : 1) * (AREAW + .4);
        }
      }
      FQ[0] = x; FQ[1] = y; return FQ;
    }
    // escolha da cobrança pela IA (ou pelo jogador, com a direção do analógico)
    function spAlvo(p, dx, dy, cruza) {
      const S = M.sp, T = p.t, tipo = S.tipo;
      let best = null;
      T.players.forEach(q => {
        if (q === p || (q.role === 'GOL' && tipo !== 'goalkick')) return;
        if (q.role === 'GOL') return;
        const d = hyp(q.x - p.x, q.y - p.y);
        if (d < 3.5 || d > (tipo === 'throw' ? 26 : tipo === 'corner' ? 42 : tipo === 'falta' ? 40 : 55)) return;
        // no escanteio vale o ponto para onde ele está correndo (o cruzamento vai para lá)
        const qx = tipo === 'corner' ? q.tx : q.x, qy = tipo === 'corner' ? q.ty : q.y;
        const op = livreEm(T, qx, qy), fq = fwd(T, qx), naArea = fq > 87.5 && Math.abs(qy - HW) < 18;
        let sc = Math.min(op, 8) * .6 - d * .04 + rnd(-.9, .9);
        if (tipo === 'throw' || tipo === 'falta') { sc += (fwd(T, q.x) - fwd(T, p.x)) * .06; if (!linhaLivre(p, q.x, q.y, 1)) sc -= 3 }
        else if (tipo === 'corner') { if (cruza || dx == null) sc += naArea ? 2.4 + (Math.abs(q.y - HW) < 6 ? 1 : 0) : (cruza ? -9 : d < 14 && op > 4 ? .6 : -4) }
        else { const curto = d < 24 && op > 6 && q.row === 0; sc += curto ? 2 : fq > 45 ? 1 + op * .1 : -1; if (curto && !linhaLivre(p, q.x, q.y, 1.4)) sc -= 4 }
        if (dx != null) { const dot = ((q.x - p.x) * dx + (q.y - p.y) * dy) / (d || 1); if (dot < .5) return; sc += dot * 3 }
        if (!best || sc > best.sc) best = { q, sc, d, naArea, qx, qy };
      });
      return best;
    }
    // fim da bola parada: jogo volta, câmera volta ao normal
    function spFim(S) {
      M.state = 'play'; M.sp = null; M.prot = .5; M.linha = null;
      if (M.rotAlvo) { M.rotAlvo = 0; M.camAlvo = null }
      if (S.barreira) S.barreira.forEach(q => { q.barreira = M.t + 1.2; pose(q, 'alto', .45) });   // a barreira pula
      if (M.human === 0) clearInput(true);
    }
    // chute de falta com curva e altura (usado pela IA e pela linha desenhada)
    function chuteFalta(p, ux, uy, v, vz, spin) {
      const b = M.ball, S = M.sp;
      p.x = S.sx; p.y = S.sy; p.vx = p.vy = 0;
      b.x = S.bx; b.y = S.by; b.z = 0;
      spFim(S);
      kick(p, ux, uy, v, vz);
      b.spin = spin; b.shot = { by: p, decided: false, save: false }; b.last = p; p.cool = .4;
      pose(p, 'chute', .5);
      if (p === M.car) M.cs.chutes++;
      emit({ type: 'shot', team: p.t.side, p: p.ref, name: p.name });
    }
    /* IA na falta perigosa: testa combinações de direção, curva e altura com a física de verdade (simula) e escolhe
       uma que passe da barreira e entre no gol, longe do goleiro; depois aplica o erro do batedor. Sem nenhuma boa,
       toca curto ou cruza. */
    function faltaIA(p) {
      const S = M.sp, T = p.t, gx = wx(T, L) + (T.side === 0 ? .4 : -.4), gk = other(T).players[0];
      let best = null;
      [GY1 + .45, GY1 + 1.3, GY2 - 1.3, GY2 - .45].forEach(ty => [-7, -3.5, 0, 3.5, 7].forEach(spin => [[18, 0], [21, 0], [17, 1]].forEach(([v, baixo]) => {
        // mira um pouco para o lado contrário da curva, para ela voltar para o alvo
        const d = hyp(gx - S.bx, ty - S.by), aj = -spin * .045 * d / v, a = Math.atan2(ty - S.by, gx - S.bx) + aj;
        const ux = Math.cos(a), uy = Math.sin(a), tw = S.wR / v;
        const vz = baixo ? 1 : (2.3 + 4.9 * tw * tw) / tw;
        const r = simula(S.bx, S.by, .1, ux * v, uy * v, vz, spin, gx, S.wR);
        if (!r || r.cy < GY1 + .25 || r.cy > GY2 - .25 || r.zl > GH - .15) return;
        // passa pela barreira? por cima (mais de 2,15 m) ou por fora dela (longe do centro da fila)
        if (r.wz != null && r.wz < 2.15 && hyp(r.wx - S.wc[0], r.wy - S.wc[1]) < S.wl) return;
        const sc = Math.abs(r.cy - gk.y) + (r.zl > 1.2 ? .6 : 0) + rnd(0, 1.2);
        if (!best || sc > best.sc) best = { ux, uy, v, vz, spin, sc };
      })));
      if (!best || Math.random() < .12) return false;
      const err = p.st.shotErr * nvDe(T).chute * 1.5, [ex, ey] = rotate(best.ux, best.uy, err * rnd(-1, 1));
      chuteFalta(p, ex, ey, best.v * rnd(.97, 1.03), best.vz * rnd(.94, 1.06), best.spin * rnd(.85, 1.15));
      return true;
    }
    function spCobra(dx, dy, cruza) {
      const S = M.sp, p = S.taker, b = M.ball, tipo = S.tipo;
      if (tipo === 'penalti') { p.x = S.sx; p.y = S.sy; b.x = S.bx; b.y = S.by; spFim(S); return cobraPen(p, rnd(-1, 1) * rnd(.4, 1.05), rnd(.4, .85)) }
      if (tipo === 'falta' && S.perigo && dx == null && !cruza && !S.human && faltaIA(p)) return;
      const al = spAlvo(p, dx, dy, cruza) || spAlvo(p, null, null, false);
      spFim(S);
      p.x = S.sx; p.y = S.sy; p.vx = p.vy = 0;
      if (tipo === 'throw') {
        p.gkMao = false; b.owner = null; b.x = S.bx; b.y = S.by; b.z = 1.6;
        if (al) passTo(p, al.q, al.d > 9, al.q.x + al.q.vx * .3, al.q.y + al.q.vy * .3);
        else { const ix = (S.T.side === 0 ? 1 : -1) * .8, iy = S.by < HW ? .6 : -.6; kick(p, ix, iy, 11, 2.2) }
        b.vz = Math.max(b.vz, 2.2); b.z = 1.6;
        pose(p, 'repoe', .4);
      } else {
        b.x = S.bx; b.y = S.by; b.z = 0;
        if (al) {
          const lob = tipo === 'corner' ? al.naArea || al.d > 16 : al.d > 30 || !linhaLivre(p, al.q.x, al.q.y, 1.4);
          const tx = tipo === 'corner' && al.naArea ? al.qx : al.q.x + al.q.vx * .4, ty = tipo === 'corner' && al.naArea ? al.qy : al.q.y + al.q.vy * .4;
          passTo(p, al.q, lob, tx, ty);
          if (tipo === 'corner' && al.naArea) { b.cruz = true; emit({ type: 'cross', team: S.T.side, name: p.name }) }
        } else kick(p, wx(S.T, 60) - p.x, HW - p.y, 20, 7);
      }
      b.last = p; p.cool = .4;
    }
    /* 11.1: falta desenhada pelo jogador. pts = pontos da linha em pixels do canvas (do começo ao fim do traço).
       Direção = começo do traço; curva = quanto a linha vira do começo ao fim; força = tamanho do traço na tela;
       altura automática: se a linha passa por cima da barreira, a bola sobe o suficiente para passar dela
       (forte demais vai por cima do gol); se passa por fora, vai baixa. */
    function chuteLinha(pts) {
      const S = M.sp; if (!S || S.tipo !== 'falta' || !S.pronto || pts.length < 2) return false;
      const W2 = pts.map(([x, y]) => telaMundo(x, y));
      let comp = 0; for (let i = 1; i < pts.length; i++) comp += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const minDim = Math.min(M.cv.width, M.cv.height);
      if (comp < minDim * .05) return false;   // toque, não traço
      // direção inicial (primeiros 30% do traço) e final (últimos 30%)
      const em = f => { let acc = 0, alvo = comp * f; for (let i = 1; i < pts.length; i++) { const d = hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= alvo) return i; acc += d } return pts.length - 1 };
      const i1 = em(.3), i2 = em(.7), A = W2[0], B = W2[i1], C = W2[i2], D = W2[W2.length - 1];
      const a0 = Math.atan2(B[1] - A[1], B[0] - A[0]), a1 = Math.atan2(D[1] - C[1], D[0] - C[0]);
      let vira = a1 - a0; while (vira > Math.PI) vira -= 2 * Math.PI; while (vira < -Math.PI) vira += 2 * Math.PI;
      const pw = clamp((comp / minDim - .12) / .6, 0, 1), v = 16 + pw * 12;
      const dist = clamp(hyp(D[0] - A[0], D[1] - A[1]) * 1.2, 12, 40), spin = clamp(vira * v * v / dist * .8, -9, 9);
      const ux = Math.cos(a0), uy = Math.sin(a0);
      // passa por cima da barreira? (direção inicial bate nela)
      let vz = 1.1;
      if (S.perigo && S.wc) {
        const px = S.bx + ux * S.wR, py = S.by + uy * S.wR;
        if (hyp(px - S.wc[0], py - S.wc[1]) < S.wl + .9) { const tw = S.wR / v; vz = (2.35 + 4.9 * tw * tw) / tw }
      } else if (pw > .55) vz = 2 + (pw - .55) * 9;   // longe do gol: forte = bola alta (lançamento)
      chuteFalta(S.taker, ux, uy, v, vz, spin);
      return true;
    }
    // pixels do canvas -> metros (inverso de toS, com a rotação da câmera)
    function telaMundo(X, Y) {
      if (M._c == null) eixo();
      const dx = (X - M.cv.width / 2) / M.s, dy = (Y - M.cv.height / 2 - M._off) / (M.s * M._ty);
      return [M.camX + M._c * dx + M._n * dy, M.camY - M._n * dx + M._c * dy];
    }
    function spStep(dt) {
      const S = M.sp, b = M.ball, p = S.taker, I = M.input;
      S.t += dt;
      if ((M.sn++ & 7) === 0) spPosicoes();
      // cobrador chegando: encaixa no lugar e pega a bola (na lateral, com as mãos)
      const dp = hyp(p.x - S.sx, p.y - S.sy);
      if (dp < .45) {
        p.x = S.sx; p.y = S.sy; p.vx = p.vy = 0; p.tx = p.x; p.ty = p.y;
        const fx = S.bx - p.x || (S.T.side === 0 ? 1 : -1), fy = (S.tipo === 'throw' ? (S.by < HW ? 1 : -1) : S.by - p.y), m = hyp(fx, fy) || 1;
        p.fx = S.tipo === 'throw' ? 0 : fx / m; p.fy = S.tipo === 'throw' ? fy / Math.abs(fy) : fy / m;
        if (!S.pronto) S.pronto = S.t;
        if (S.tipo === 'throw') { b.owner = p; p.gkMao = true; p.hold += dt }
      }
      if (b.owner === p && p.gkMao) { b.x = p.x + p.fx * .4; b.y = p.y + p.fy * .4; b.z = 1.05 } else { b.x = S.bx; b.y = S.by; b.z = 0 }
      moverJogadores(dt, true);
      colisoes();
      // zona proibida: adversário nunca entra (nem empurrado); no pênalti vale para todos menos batedor e goleiro
      (S.tipo === 'penalti' ? M.ap : other(S.T).players).forEach(q => { if (q === p || (S.tipo === 'penalti' && q === other(S.T).players[0])) return; const f = fora(q.x, q.y); q.x = f[0]; q.y = f[1] });
      p.x = clamp(p.x, -.6, L + .6); p.y = clamp(p.y, -.6, W + .6);
      if (!S.pronto) { if (S.t > 6) { p.x = S.sx; p.y = S.sy } return }
      const espera = S.t - S.pronto, minE = S.tipo === 'throw' ? .7 : .9;
      if (S.human) {
        if (M.human === 0) { M.ctrl = p; I.sw = false }
        const im = hyp(I.x, I.y), dx = im > .25 ? I.x / im : null, dy = im > .25 ? I.y / im : null;
        if (S.tipo === 'penalti') {
          // mira com o direcional (para os lados da tela) e força segurando CHUTE, como na arena
          const lat = S.T.side === 0 ? I.y : -I.y;
          M.penAim = clamp((M.penAim || 0) + lat * dt * 1.5, -1.3, 1.3);
          if (I.shootHeld) M.charge = Math.min(1, M.charge + dt / 1.1);
          if (espera > .35 && I.shoot && M.charge > .02) { const pw = Math.max(.1, M.charge); M.charge = 0; I.shoot = false; p.x = S.sx; p.y = S.sy; b.x = S.bx; b.y = S.by; spFim(S); return cobraPen(p, M.penAim, pw) }
          I.pass = I.thru = I.cross = I.shoot = I.shootPress = false;
          if (espera > 15) { spFim(S); return cobraPen(p, rnd(-1, 1), .6) }
          return;
        }
        if (S.tipo === 'falta' && M.linhaFim) { const L2 = M.linhaFim; M.linhaFim = null; if (chuteLinha(L2)) return }
        if (espera > .35 && I.cross) { I.cross = false; return spCobra(dx, dy, S.tipo === 'corner') }
        if (espera > .35 && (I.pass || I.thru)) { I.pass = I.thru = false; return spCobra(dx, dy, false) }
        if (espera > .35 && (I.shoot || I.shootPress)) { I.shoot = I.shootPress = false; return spCobra(dx, dy, S.tipo === 'corner') }
        I.pass = I.thru = I.cross = I.shoot = I.shootPress = false;
        if (espera > (S.tipo === 'falta' ? 15 : 9)) return spCobra(null, null, false);
        return;
      }
      // IA: espera o time se arrumar (ou um tempo máximo) e cobra
      let longe = 0; S.T.players.forEach(q => { if (hyp(q.tx - q.x, q.ty - q.y) > 3) longe++ });
      if (entrando() && S.t < 2.5) return;   // 11.1: espera um pouco quem está entrando na substituição
      if (espera > minE && (longe <= 2 || espera > minE + 1.2 || S.t > 5)) spCobra(null, null, false);
    }
    function goal(side) {
      M.score[side]++;
      const b = M.ball, sc = b.last && b.last.t.side === side ? b.last : null;
      const T = M.teams[side];
      // gol contra: credita o defensor que tocou por último (antes aparecia um atacante aleatório)
      const ogp = !sc && b.last ? b.last : null;
      const who = sc || ogp || T.players.filter(p => p.role !== 'GOL')[0];
      const nm = sc ? who.name : who.name + ' (contra)';
      const ast = sc && sc.ast && sc.ast.t === sc.t && M.t - (sc.astT || 0) < 7 ? sc.ast : null;
      if (sc && sc === M.car) M.cs.gols++;
      if (ast && ast === M.car) M.cs.ast++;
      M.scorers.push({ m: minute(), side, name: nm, ref: who.ref, own: !sc, ast: ast ? ast.name : null });
      emit({ type: 'goal', team: side, p: who.ref, name: nm, own: !sc, ast: ast ? ast.name : null, astRef: ast ? ast.ref : null, score: M.score.slice() });
      M.flash = 'GOL!'; M.flashT = 1.6; M.flashD = 1.6; M.state = 'goal';
      M.celeb = side;
      if (!M.fast) { M.shake = .18; M.net = { side: b.x > HL ? 1 : 0, t: 1.1 }; confetti(side) } M.hold = 2.2; M.nextKick = 1 - side;
      b.owner = null;
    }
    /* 9.1: a bola não atravessa mais a rede. Dentro do gol ela bate no fundo (2 m atrás da linha),
       nas laterais e no teto e cai, em vez de seguir reto depois do gol. */
    const FUNDO = 2.0;
    function redeGol(b) {
      const dentro = (b.x < 0 || b.x > L) && b.y > GY1 - .6 && b.y < GY2 + .6;
      if (!dentro) return;
      const lado = b.x < 0 ? -1 : 1, fx = lado < 0 ? -FUNDO + .12 : L + FUNDO - .12;
      if ((lado < 0 && b.x < fx) || (lado > 0 && b.x > fx)) { b.x = fx; b.vx = -b.vx * .12; b.vy *= .5; if (M.net) M.net.t = Math.max(M.net.t, .9) }
      if (b.y < GY1 + .12) { b.y = GY1 + .12; b.vy = Math.abs(b.vy) * .2 }
      if (b.y > GY2 - .12) { b.y = GY2 - .12; b.vy = -Math.abs(b.vy) * .2 }
      if (b.z > GH - .12) { b.z = GH - .12; b.vz = Math.min(0, b.vz) * .3 }
    }
    /* 10.3: movimento e colisão separados do passo para a bola parada usar os mesmos.
       Limites: quem tem a bola fica a 0,8 m das linhas; os outros até 1 m fora (antes 2 m, e um jogador parado
       fora do campo chegava a dominar a bola que já tinha saído antes de a saída ser marcada) */
    function limita(p) {
      const b = M.ball;
      if (b.owner === p && M.state === 'play') {
        p.x = clamp(p.x, .8, L - .8); p.y = clamp(p.y, .8, W - .8);
        // 11.3: goleiro com a bola controlado por você não sai da área (antes dava para atravessar o campo com ele)
        if (p.role === 'GOL' && M.human === p.t.side && p === M.ctrl) {
          const T = p.t; if (fwd(T, p.x) > AREA - .4) { p.x = wx(T, AREA - .4); p.vx = 0 }
          p.y = clamp(p.y, HW - AREAW + .4, HW + AREAW - .4);
        }
      }
      else { p.x = clamp(p.x, -1, L + 1); p.y = clamp(p.y, -1, W + 1) }
    }
    function moverJogadores(dt, parado) {
      const b = M.ball;
      all().forEach(p => {
        if (p.cool > 0) p.cool -= dt;
        if (p.safe > 0) p.safe -= dt;
        if (p.poseT > 0) p.poseT -= dt;
        // 15.1: terminou o mergulho: fica um instante no chão e levanta
        if (p.mgS && p.poseT <= 0) { if (p.mg && p.poseSeq === 'mergulho') { p.mg = null; pose(p, 'levantaMg', .6) } else { p.mgS = 0; p.mg = null; p.voo = 0 } }
        if (p.stun > 0) { p.stun -= dt; p.vx *= .85; p.vy *= .85 }
        else if (deitado(p) && p.mgS) {
          const mg = p.mg;
          if (mg && mg.d > 0) { mg.d -= dt; p.vx *= .6; p.vy *= .6 }
          else if (mg && mg.t > 0) { mg.t -= dt; p.vx = mg.vx; p.vy = mg.vy; p.voo = Math.sin(Math.PI * clamp(1 - mg.t / mg.T, 0, 1)) * mg.alt }
          else { p.vx *= .78; p.vy *= .78; p.voo = 0 }
        }
        else if (p.slide > 0) {
          p.slide -= dt; p.vx *= .97; p.vy *= .97;
          if ((M.sn & 15) === 0) dust(p.x, p.y, 1, .6);
          if (!p.slid && b.owner && b.owner.t !== p.t && !b.owner.gkMao && hyp(b.owner.x - p.x, b.owner.y - p.y) < 1.9) {
            p.slid = true;
            const ch = clamp(.62 + (p.st.tk - b.owner.st.dr) * .06 + p.st.forca - b.owner.st.forca - (b.owner.safe > 0 ? .15 : 0), .25, .9);
            // 11.1: carrinho que erra a bola e pega o jogador é falta; certo, mas por trás, às vezes também
            const o2 = b.owner, tras = ((p.x - o2.x) * o2.fx + (p.y - o2.y) * o2.fy) < -.3;
            if (Math.random() < ch) { if (!M.treino && tras && Math.random() < .35) falta(p, o2); else { o2.stun = .6; take(p); dust(p.x, p.y, 2, 1.2); emit({ type: 'tackle', team: p.t.side }) } }
            else if (!M.treino && Math.random() < .5 + (tras ? .3 : 0)) falta(p, o2);
          }
          if (p.slide <= 0 && !p.slid) p.stun = .45;
        } else {
          let dvx, dvy;
          if (!parado && M.human === 0 && p === M.ctrl) { dvx = p.hvx || 0; dvy = p.hvy || 0 }
          else {
            const dx = p.tx - p.x, dy = p.ty - p.y, d = hyp(dx, dy);
            let sp = p.st.spd * p.run * clamp(d / 2.5, 0, 1);
            // 11.1: quem acabou de entrar vai trotando (passada curta) até chegar perto do lugar dele
            if (p.trote > 0) { p.trote -= dt; if (d < 1.5 || (M.state === 'play' && b.owner && b.owner.t !== p.t && hyp(b.x - p.x, b.y - p.y) < 12)) p.trote = 0; else sp = Math.min(sp, TROTE * clamp(d / 1.5, .3, 1)) }
            dvx = d > .05 ? dx / d * sp : 0; dvy = d > .05 ? dy / d * sp : 0;
          }
          const pl = plantado(p);
          if (pl) { const dv = hyp(dvx, dvy); if (dv > .9) { dvx *= .9 / dv; dvy *= .9 / dv } }
          const k = Math.min(1, dt * (pl ? 14 : 7));
          p.vx += (dvx - p.vx) * k; p.vy += (dvy - p.vy) * k;
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        const v = hyp(p.vx, p.vy);
        if (v > .6 && !(deitado(p) && p.mgS)) { p.fx = p.vx / v; p.fy = p.vy / v }
        /* 15.1: o goleiro fica de frente para a bola enquanto se posiciona (antes virava para onde andava e voltava para o
           gol de costas para ela). Só vira de costas para correr atrás de uma bola que passou por ele. */
        if (p.role === 'GOL' && b.owner !== p && !(deitado(p) && p.mgS)) {
          const dx = b.x - p.x, dy = b.y - p.y, d = hyp(dx, dy);
          // bola na frente dele (não passou por ele): sempre de frente para ela; recuando, anda de costas para o gol (até 5,5 m/s)
          if (d > .4 && (fwd(p.t, b.x) > fwd(p.t, p.x) - .5 || dx * p.vx + dy * p.vy > 0)) {
            p.fx = dx / d; p.fy = dy / d;
            if (dx * p.vx + dy * p.vy < 0 && v > 5.5) { p.vx *= 5.5 / v; p.vy *= 5.5 / v }
          }
        }
        limita(p);
      });
    }
    function colisoes() {
      const b = M.ball;
      // colisão entre jogadores (corpo com ~0,55 m de raio).
      // Antes: um empurrão só de posição, igual para todos -> bonecos tremendo grudados e
      // atravessando quem tinha a bola. Agora: duas passadas, peso diferente (quem tem a bola,
      // quem está no carrinho e os mais fortes empurram mais) e a velocidade que "entra" no
      // outro é cortada, então eles contornam em vez de ficar se empurrando.
      const ps = all(), RC = 1.1;
      const massa = p => (p.slide > 0 ? 2.2 : p === b.owner ? 1.7 : p.stun > 0 ? .55 : 1) * (1 + (p.st.forca || 0)) * (plantado(p) ? 3 : 1);   // 10.2: pé plantado não é arrastado
      for (let it = 0; it < 2; it++) for (let i = 0; i < ps.length; i++) {
        const a = ps[i];
        for (let j = i + 1; j < ps.length; j++) {
          const c = ps[j], dx = c.x - a.x, dy = c.y - a.y;
          if (dx > RC || dx < -RC || dy > RC || dy < -RC) continue;
          const d2 = dx * dx + dy * dy;
          if (d2 >= RC * RC) continue;
          let d = Math.sqrt(d2), nx, ny;
          if (d < 1e-3) { nx = a.t.side ? -1 : 1; ny = (a.i - c.i) * .1; d = 1e-3 } else { nx = dx / d; ny = dy / d }
          const ma = massa(a), mc = massa(c), s = ma + mc, over = RC - d;
          a.x -= nx * over * mc / s; a.y -= ny * over * mc / s; c.x += nx * over * ma / s; c.y += ny * over * ma / s;
          if (it === 0) {
            const vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (vn < 0) { a.vx += nx * vn * mc / s; a.vy += ny * vn * mc / s; c.vx -= nx * vn * ma / s; c.vy -= ny * vn * ma / s }
          }
        }
      }
      ps.forEach(limita);
    }
    /* 11.0: entrada em campo com hino, em três fases:
       'tunel'   os dois times saem do túnel (meio da lateral de baixo), lado a lado, e caminham até a fila;
       'hino'    alinhados em frente à tribuna, parados, durante o hino (o.hino segundos; o som é do jogo.js);
       'posicoes' trotam até as posições da saída de bola, com a bola no meio de campo.
       Depois disso vem a saída de bola normal. Dá para pular a qualquer momento (api.pularEntrada).
       A entrada anda em tempo real mesmo com a partida acelerada (ver frame). */
    /* 11.2: ordem final: 'escudos' (os escudos dos dois times, desenhados pelo jogo.js por cima do campo) -> 'tunel'
       (saem em fila, caminhando devagar) -> 'hino' -> 'posicoes' (trotam até a saída de bola) -> saída de bola.
       Fila: o goleiro sai primeiro e vai até a ponta de fora; cada um que sai depois para um lugar mais perto do
       meio, então ninguém cruza o caminho de ninguém. Antes, o goleiro (número 0 na lista) ficava com o lugar mais
       perto do meio e os dois goleiros paravam colados no centro. */
    const FILA_Y = W - 6.5, ANDA_ENTRADA = 1.9, ESP_FILA = 1.25;
    function entradaInicia() {
      if (M.cv) layout();   // precisa saber se a tela está em pé (retrato) antes de montar a fila
      M.teams.forEach(T => {
        const fila = T.players.slice().sort((a, c) => (a.role === 'GOL' ? -1 : 0) - (c.role === 'GOL' ? -1 : 0) || a.i - c.i), n = fila.length;
        fila.forEach((p, k) => {
          p.ex = p.x; p.ey = p.y;                                   // posição da saída (o kickoff já arrumou)
          const lugar = n - 1 - k;                                   // o primeiro da fila vai para o lugar mais distante
          if (M.portrait) { p.lx = HL + (T.side ? 1.3 : -1.3); p.ly = HW + 10.5 + (lugar - (n - 1) / 2) * 1.35 }
          else { p.lx = HL + (T.side ? 1 : -1) * (1.6 + lugar * ESP_FILA); p.ly = FILA_Y }
          p.x = HL + (T.side ? .8 : -.8); p.y = W + .9; p.vx = p.vy = 0; p.tx = p.x; p.ty = p.y;
          p.entD = k * .42; p.alfa = 0;
        });
      });
      M.state = 'entrada'; M.entF = o.escudos === false ? 'tunel' : 'escudos'; M.entT = 0; M.entFT = 0; M.tunT = 0;
      M.ball.x = HL; M.ball.y = HW; M.ball.z = 0;
    }
    function entradaFim() {
      M.ap.forEach(p => { p.x = p.ex; p.y = p.ey; p.vx = p.vy = 0; p.tx = p.x; p.ty = p.y; p.fx = p.t.side ? -1 : 1; p.fy = 0; p.alfa = null; p.entD = null });
      M.state = 'ko'; M.koT = 0; M.entF = null;
      emit({ type: 'entradaFim' });
    }
    function entradaStep(dt) {
      M.entT += dt; M.entFT += dt;
      const F = M.entF, t = M.entFT;
      if (F === 'escudos') {   // só o campo e a cutscene dos escudos (desenhada pelo jogo.js); ~2,6 s
        if (t > (o.escudosD || 2.6)) { M.entF = 'tunel'; M.entFT = 0 }
        return;
      }
      if (F !== 'escudos') M.tunT += dt;
      let longe = 0;
      M.ap.forEach(p => {
        if (F === 'tunel') {
          if (t < p.entD) { p.tx = p.x; p.ty = p.y; p.vx = p.vy = 0; longe++; return }
          // caminhada lenta e igual para todos (~1,9 m/s, mais devagar que o trote da substituição)
          p.tx = p.lx; p.ty = p.ly; p.run = ANDA_ENTRADA / (p.st.spd || 6);
        } else if (F === 'hino') { p.tx = p.lx; p.ty = p.ly; p.run = .3 }
        if (F !== 'posicoes' && hyp(p.x - p.tx, p.y - p.ty) > .3) longe++;
      });
      if (F === 'posicoes') {
        // transição suave e com duração fixa para todos (trotando; quem está longe, como o goleiro, corre mais)
        const k = clamp(t / 3, 0, 1), e = k * k * (3 - 2 * k);
        M.ap.forEach(p => {
          const nx = p.sx + (p.ex - p.sx) * e, ny = p.sy + (p.ey - p.sy) * e;
          p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt; p.x = nx; p.y = ny;
          const v = hyp(p.vx, p.vy); if (v > .6) { p.fx = p.vx / v; p.fy = p.vy / v }
        });
        if (k >= 1) entradaFim();
        M.ball.x = HL; M.ball.y = HW; M.ball.z = 0;
        return;
      }
      moverJogadores(dt, true);
      if (F === 'hino') M.ap.forEach(p => { p.fx = 0; p.fy = 1 });   // de frente para a tribuna
      M.ball.x = HL; M.ball.y = HW; M.ball.z = 0;
      if (F === 'tunel' && (!longe || t > 11)) {
        M.ap.forEach(p => { p.x = p.lx; p.y = p.ly; p.vx = p.vy = 0 });
        M.entF = 'hino'; M.entFT = 0; emit({ type: 'hino', dur: M.hinoD });
      } else if (F === 'hino' && t > M.hinoD) { M.entF = 'posicoes'; M.entFT = 0; M.ap.forEach(p => { p.sx = p.x; p.sy = p.y }); emit({ type: 'hinoFim' }) }
    }
    /* 11.1: substituição só com a bola parada. O pedido fica na fila (M.subQ) e é feito na próxima parada: no começo
       do lateral, escanteio, tiro de meta, falta ou pênalti (antes da cobrança) e na saída de bola depois de gol ou do
       intervalo. Todas as trocas da fila saem juntas. Quem sai vai ANDANDO até a lateral mais perto e some; quem entra
       aparece na lateral mais perto do lugar dele e vai TROTANDO até lá. A cobrança espera no máximo ~2,5 s por ele;
       se ainda não chegou, o jogo segue e ele termina de chegar com a bola rolando. */
    const TROTE = 3.3, ANDAR = 1.6;
    function aplicaSub(side, i, p) {
      const q = M.teams[side].players[i]; if (!q) return null;
      const velho = { ref: q.ref, name: q.name };
      q.name = p.name; q.ref = p.ref || p; q.st = stOf(p); q.st.spd *= M.rit;
      return { q, velho };
    }
    // faz as trocas da fila agora (só é chamada numa parada). Devolve quantas fez.
    function fazTrocas() {
      if (!M.subQ.length) return 0;
      const lista = M.subQ.splice(0);
      let n = 0;
      lista.forEach(({ side, i, p }) => {
        const r = aplicaSub(side, i, p); if (!r) return;
        n++;
        const q = r.q;
        emit({ type: 'subFeita', team: side, i, name: q.name, sai: r.velho.name });
        if (M.fast || !M.cv) return;   // simulação rápida: só troca
        // quem sai: anda até a lateral mais perto
        const gy = q.y < HW ? -1.6 : W + 1.6;
        (M.subFx || (M.subFx = [])).push({ t: q.t, i: q.i, role: q.role, ref: r.velho.ref, name: r.velho.name, num: q.num, x: q.x, y: q.y, vx: 0, vy: 0, fx: 0, fy: gy < 0 ? -1 : 1, anim: 0, dir: q.dir || 1, poseT: 0, stun: 0, slide: 0, corre: true, amL: 2, gy, alfa: 1 });
        // quem entra: aparece na lateral mais perto do lugar dele e trota até lá
        const ey = q.y < HW ? -.6 : W + .6;
        q.x = clamp(q.x, 3, L - 3); q.y = ey; q.vx = q.vy = 0; q.trote = 6; q.alfa = 0; q.subT0 = M.vt || 0;
        M.subBan = { t0: M.vt || 0, sai: r.velho.name, entra: q.name, cor: q.t.kit.a };
      });
      if (n && !M.fast && M.cv) emit({ type: 'troca', team: lista[0].side });
      return n;
    }
    // quem saiu anda e some; quem entrou aparece aos poucos (chamada em todo passo, em qualquer estado)
    function fantasmas(dt) {
      const F = M.subFx;
      if (F && F.length) for (let k = F.length - 1; k >= 0; k--) {
        const g = F[k], d = g.gy - g.y, st = Math.sign(d) * Math.min(Math.abs(d), ANDAR * dt);
        g.vy = st / dt; g.y += st; g.alfa -= dt / 2.2;
        if (g.alfa <= 0 || Math.abs(d) < .05) F.splice(k, 1);
      }
      M.ap.forEach(p => { if (p.alfa != null && p.trote > 0 && M.state !== 'entrada') { p.alfa = Math.min(1, p.alfa + dt * 3); if (p.alfa >= 1) p.alfa = null } });
    }
    // ainda tem alguém entrando longe do lugar? (a parada espera no máximo ~2,5 s)
    const entrando = () => M.ap.some(p => p.trote > 0 && hyp(p.tx - p.x, p.ty - p.y) > 2);
    function step(dt) {
      const b = M.ball;
      if (M.flashT > 0) M.flashT -= dt;
      if (M.treino && M.state === 'pen') {
        // cobrança: tudo parado; mira e força
        const I = M.input;
        M.penAim = clamp(M.penAim + (I.x || 0) * dt * 1.5, -1.3, 1.3);   // ±1 = colado na trave; além disso, pra fora
        if (I.shootHeld) M.charge = Math.min(1, M.charge + dt / 1.1);
        if (I.shoot) { I.shoot = false; if (M.charge > .02) penKick() }
        I.pass = I.thru = I.cross = I.sw = I.shootPress = false;
        all().forEach(p => { p.vx = p.vy = 0 });
        return;
      }
      if (M.state === 'ko') {
        // todo mundo parado esperando a saída
        M.koT += dt;
        // parados esperando a saída; só quem entrou na substituição trota até o lugar
        all().forEach(p => { if (!(p.trote > 0)) { p.vx = p.vy = 0; p.tx = p.x; p.ty = p.y } });
        if (M.ap.some(p => p.trote > 0)) moverJogadores(dt, true);
        b.x = HL; b.y = HW;
        const voce = M.human === 0 && M.koSide === 0 && !M.demo && !M.fast && (!M.car || M.koK === M.car);
        if (voce) {
          const I = M.input;
          M.ctrl = M.koK;
          // passe ou chute: toca para trás. Sem toque em 10 s, o juiz manda seguir.
          if (I.pass || I.shoot || I.shootPress || M.koT > 10) saida();
          else { I.sw = false }
        } else if (M.koT > .9 && (!entrando() || M.koT > 2.5)) saida();
        return;
      }
      if (M.state === 'sp') { if (M.human === 0 && !M.sp.human) clearInput(true); return spStep(dt) }
      if (M.state === 'entrada') return entradaStep(dt);
      if (M.state === 'apito') { if (M.human === 0) clearInput(true); return apitoStep(dt) }
      fantasmas(dt);
      if (M.state !== 'play') {
        M.hold -= dt;
        // toques durante comemoração/intervalo não podem "vazar" para o reinício
        if (M.human === 0) clearInput(true);
        all().forEach(p => { p.vx *= .9; p.vy *= .9; p.x += p.vx * dt; p.y += p.vy * dt });
        if (!b.owner) {
          b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .96; b.vy *= .96;
          b.z += b.vz * dt; b.vz -= 9.8 * dt; if (b.z <= 0) { b.z = 0; b.vz = b.vz < -1.5 ? -b.vz * .35 : 0 }
          redeGol(b);
        }
        if (M.hold <= 0) {
          if (M.state === 'end') return;
          if (M.treino) return trReset();
          M.celeb = -1;
          kickoff(M.nextKick);
          emit({ type: 'whistle' });
        }
        return;
      }
      M.t += dt; M.sn++;
      if (M.ask > 0) M.ask -= dt;
      if (M.half === 1 && M.t >= M.dur / 2) {
        M.half = 2; M.t = M.dur / 2; M.state = 'half'; M.hold = 1.8; M.nextKick = 1; M.flash = 'INTERVALO'; M.flashT = 1.8; M.flashD = 1.8;
        emit({ type: 'half' }); return;
      }
      if (M.t >= M.dur && !M.demo) {
        M.t = M.dur; M.state = 'end'; M.ended = true; M.flash = 'FIM DE JOGO'; M.flashT = 99; M.flashD = 99;
        emit({ type: 'end', score: M.score.slice() }); return;
      }
      if (M.demo && M.t >= M.dur) M.t = 0;
      if (M.prot > 0) M.prot -= dt;
      M.teams.forEach(T => teamAI(T, dt));
      if (M.human === 0) humanStep(dt);

      moverJogadores(dt, false);
      colisoes();
      // desarmes da IA
      if (b.owner && M.prot <= 0) {
        const o2 = b.owner;
        other(o2.t).players.forEach(q => {
          if (b.owner !== o2 || q.stun > 0 || q.slide > 0 || o2.gkMao) return;
          if (M.human === q.t.side && q === M.ctrl) return;
          if (q.role === 'GOL' && (fwd(q.t, o2.x) > 17 || deitado(q) || q.cool > 0)) return;
          const dq = hyp(q.x - o2.x, q.y - o2.y);
          if (dq > (q.role === 'GOL' ? 2.1 + ((q.st.env || 1.9) - 1.9) : 1.35)) return;
          let rate = clamp(.3 + (q.st.tk - o2.st.dr) * .13, .1, .95) * tacOf(q.t).press * nvDe(q.t).bote;
          // 9.2: bote na hora certa: de frente vale mais que por trás, com um companheiro dobrando a marcação
          // fica mais fácil, e o momento do domínio (bola ainda solta do pé) é o melhor para roubar
          const fr2 = ((q.x - o2.x) * o2.fx + (q.y - o2.y) * o2.fy) / (dq || 1);
          rate *= fr2 > .2 ? 1.4 : fr2 < -.3 ? .8 : 1.1;
          if (other(o2.t).players.some(r => r !== q && r.stun <= 0 && hyp(r.x - o2.x, r.y - o2.y) < 3)) rate *= 1.35;
          if (o2.hold < .5 && !(o2.safe > 0)) rate *= 1.3;
          if (q.role === 'GOL') rate = clamp(2.2 + q.st.gk * 2.4, 2.4, 4.2);   // 15.1: o goleiro decide rápido e vai na bola (o resultado sai em abafa)
          if (M.human === o2.t.side && o2 === M.ctrl) rate *= .7;
          rate *= clamp(1 + q.st.forca - o2.st.forca, .7, 1.3);
          if (o2.safe > 0) rate *= .3;
          // 11.1: chegada atrasada por trás, correndo: às vezes é falta mesmo sem o bote dar certo
          if (!M.treino && q.role !== 'GOL' && dq < 1.05 && fr2 < -.2 && hyp(q.vx, q.vy) > 3 && Math.random() < .5 * dt * nvDe(q.t).press) return falta(q, o2);
          if (Math.random() < rate * dt) {
            if (q.role === 'GOL') return abafa(q, o2, dq);
            // 11.1: parte dos botes vira falta (bem mais quando chega por trás)
            if (!M.treino && Math.random() < FALTA_BOTE + (fr2 < -.3 ? .3 : 0)) return falta(q, o2);
            if (Math.random() < .55) take(q);
            else { const a = rnd(0, 6.283); kick(o2, Math.cos(a), Math.sin(a), 5, 0); o2.cool = .5 }
            o2.stun = .35; emit({ type: 'tackle', team: q.t.side });
          }
        });
      }
      // bola
      if (b.owner) {
        const p = b.owner;
        const off = p.gkMao ? .4 : .7 + Math.min(.3, hyp(p.vx, p.vy) * .03), k = b.fresh ? 1 : .5;
        b.x += (p.x + p.fx * off - b.x) * k; b.y += (p.y + p.fy * off - b.y) * k; b.vx = p.vx; b.vy = p.vy; b.fresh = false;
        // goleiro: a bola sobe do chão até o peito enquanto ele levanta
        if (p.gkMao) { if (p.pega > 0) p.pega -= dt; b.z = 1.05 * (1 - Math.max(0, p.pega || 0) / .5) } else b.z = 0;
      } else {
        b.px = b.x; b.py = b.y;   // 11.0: posição anterior, para medir o trajeto no domínio
        // 11.1: bola com efeito (cobrança de falta) faz curva: aceleração de lado, que vai diminuindo
        if (b.spin) { const v = hyp(b.vx, b.vy) || 1; b.vx += -b.vy / v * b.spin * dt; b.vy += b.vx / v * b.spin * dt; b.spin *= Math.max(0, 1 - (b.z > .05 ? .35 : 2.5) * dt); if (Math.abs(b.spin) < .05) b.spin = 0 }
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 9.8 * dt;
        if (b.z <= 0) { b.z = 0; if (b.vz < -1.6) b.vz = -b.vz * .45; else b.vz = 0 }
        const f = b.z > .05 ? .08 : FR, k = Math.max(0, 1 - f * dt);
        b.vx *= k; b.vy *= k;
        saves();
        // 10.3: a saída de bola é conferida antes de alguém dominar (bola que já saiu não volta para o jogo)
        if (!bounds() && M.state === 'play') pickups();
      }
      if (M.treino && M.state === 'play') {
        // goleiro com a bola, ou a bola parou / ficou longe: encerra a tentativa
        const gk = M.teams[1].players[0];
        if (b.owner === gk) { if (!deitado(gk)) M.trT = (M.trT || 0) + dt; if (M.trT > .6) trFim('defesa') }   // 15.1: espera ele levantar com a bola
        else if (!b.owner && hyp(b.vx, b.vy) < .6 && b.z < .1) { M.trIdle += dt; if (M.trIdle > 1.6) trFim(b.last && b.last.role === 'GOL' ? 'defesa' : 'fora') }
        else if (b.owner && b.owner !== gk && b.x < L - 45) trReset();
        else M.trIdle = 0;
      }
    }
    /* 11.1: simula a trajetória da bola (mesma física do passo: gravidade, atrito no ar e no chão, quique e efeito)
       até cruzar a linha x = lx. Usada pelo goleiro (bola com curva) e pela IA para escolher a cobrança de falta.
       wx0/wR: se dado, devolve também a altura e o desvio lateral da bola ao passar a distância wR do ponto inicial. */
    function simula(x, y, z, vx, vy, vz, spin, lx, wR) {
      const dt = 1 / 60, x0 = x, y0 = y;
      let t = 0, wz = null, wy = null, wxp = null;
      for (let i = 0; i < 240; i++) {
        if (spin) { const v = hyp(vx, vy) || 1; vx += -vy / v * spin * dt; vy += vx / v * spin * dt; spin *= Math.max(0, 1 - (z > .05 ? .35 : 2.5) * dt) }
        const px = x, py = y;
        x += vx * dt; y += vy * dt; z += vz * dt; vz -= 9.8 * dt; t += dt;
        if (z <= 0) { z = 0; vz = vz < -1.6 ? -vz * .45 : 0 }
        const fr = z > .05 ? .08 : FR, k = Math.max(0, 1 - fr * dt); vx *= k; vy *= k;
        if (wR && wz == null && hyp(x - x0, y - y0) >= wR) { wz = z; wy = y; wxp = x }
        if ((px - lx) * (x - lx) <= 0) return { tl: t, cy: y, zl: z, wz, wy, wx: wxp };
        if (hyp(vx, vy) < .5) break;
      }
      return null;
    }
    // 15.1: quanto o corpo do goleiro voa de lado no mergulho (m): qualidade, envergadura e passos antes do pulo
    /* 15.1: o goleiro sai nos pés do atacante. Antes: a 1,8 m a bola era dele cedo ou tarde, e entre 1,8 e 3 m ele só
       esperava, então contornar era fácil. Agora ele chega mais perto e se joga na bola; dá certo conforme a qualidade e
       a envergadura dele, o drible do atacante e a bola estar ou não colada no pé. Errou: fica no chão e o atacante passa. */
    function abafa(q, o2, dq) {
      const b = M.ball, g = q.st.gk, lado = (b.y - q.y) || (o2.y - q.y) || 1, lat = Math.abs(b.y - q.y);
      const solta = hyp(b.x - o2.x, b.y - o2.y) > .85;
      let pc = .48 + g * .7 + ((q.st.env || 1.9) - 1.9) * .8 - (o2.st.dr - 3) * .06 + (solta ? .12 : 0) - (o2.safe > 0 ? .15 : 0) + nvDe(q.t).gkDef * .5;
      if (M.human === o2.t.side && o2 === M.ctrl) pc -= .06;
      pc = clamp(pc, .25, .92);
      const ok = Math.random() < pc, tx = ok ? b.x : o2.x - o2.vx * .15, ty = ok ? b.y : o2.y - o2.vy * .15;
      if (lat > .6 || dq > 1.2) { const mg = mergulha(q, lado, .62, 0, .1, .22); mg.vx = (tx - q.x) / mg.T * .85; mg.vy = (ty - q.y) / mg.T * .85 }
      else pose(q, 'pegaChao', .5);
      if (ok) { take(q); o2.stun = .3; emit({ type: 'save', team: q.t.side, gk: q.name, shooter: o2.name }) }
      else { q.cool = .8; o2.safe = Math.max(o2.safe || 0, .4) }
    }
    function alcVoo(gk, ta) { return .7 + gk.st.gk * 1.5 + ((gk.st.env || 1.9) - 1.9) * 1.2 + gk.st.spd * .5 * clamp(ta - .25, 0, .6) }
    /* 15.1: passado o tempo de reação, o goleiro lê o trajeto (com a curva, se houver) até a linha dele e decide:
       bola perto do corpo -> dá o passo e agarra em pé; bola longe -> mergulha para o lado dela, sempre o lado certo.
       Defesa decidida: o voo leva as mãos até a bola. Gol: o voo fica curto e as luvas passam perto. */
    function gkReage(p, sh) {
      const b = M.ball, r = simula(b.x, b.y, b.z, b.vx, b.vy, b.vz, b.spin || 0, p.x);
      if (!r) return false;
      sh.cyG = r.cy;
      const lat = r.cy - p.y, need = Math.abs(lat), braco = (p.st.env || 1.9) * .8;
      if (need < .8 || r.cy < GY1 - 1.1 || r.cy > GY2 + 1.1) return false;
      if (!sh.voo0) sh.voo0 = alcVoo(p, r.tl);   // alcance do voo medido na primeira leitura (esperar não encurta o pulo)
      // bola ainda longe: firma os pés e espera; o pulo sai explosivo, ~0,4 s antes de a bola chegar (antes ele pulava
      // na hora e voava devagar por quase 1 s)
      if (r.tl > .5) { sh.mgEm = M.t + r.tl - .4; sh.mgLado = Math.sign(lat); return 'espera' }
      sh.mgEm = 0;
      let desloc = clamp(need - braco, 0, Math.max(sh.voo0, alcVoo(p, r.tl)) + (sh.save ? .4 : 0));
      if (!sh.save) desloc = Math.max(0, Math.min(desloc, need - braco - rnd(.4, .75)));
      const tv = Math.max(.14, r.tl);
      mergulha(p, lat, clamp(tv / .5, .42, .95), desloc, clamp(r.zl * .55, .06, 1), tv);
      return true;
    }
    function saves() {
      const b = M.ball, sh = b.shot;
      if (!sh) return;
      const D = other(sh.by.t), gk = D.players[0], lineX = D.side === 0 ? 0 : L;
      if (!sh.decided) {
        if (Math.sign(lineX - b.x) !== Math.sign(b.vx) || Math.abs(b.vx) < 1) { b.shot = null; return }
        let tl = (lineX - b.x) / b.vx, cy = b.y + b.vy * tl, zcur = null;
        if (b.spin) { const r = simula(b.x, b.y, b.z, b.vx, b.vy, b.vz, b.spin, lineX); if (r) { tl = r.tl; cy = r.cy; zcur = r.zl } }
        sh.decided = true; sh.gk = gk; sh.cy = cy;
        // 15.1: o mergulho sai depois do tempo de reação, em gkAI (gkReage), com o trajeto da bola naquele instante
        const zl = zcur != null ? zcur : b.z + b.vz * tl - 4.9 * tl * tl;
        if (cy > GY1 - .3 && cy < GY2 + .3 && zl < GH + .3) {
          /* 11.0: defesa pelo alcance físico. Antes era uma fórmula plana: chute fraco e central entrava 1 vez em 4,
             e o goleiro nem precisava conseguir chegar na bola. Agora: tempo até a bola chegar menos a reação
             (goleiro bom reage mais rápido), quanto ele anda nesse tempo + o mergulho (~2 m) = alcance. Bola fora do
             alcance entra; dentro, a chance cai com a distância que ele precisa cobrir, a força, a altura e o canto. */
          const reach = Math.abs(cy - gk.y), sp = hyp(b.vx, b.vy), g = gk.st.gk;   // g: ~0,41 (1★) a ~0,67 (6★)
          const reac = clamp(.34 - g * .28 + nvDe(D).gkReac, .1, .4), ta = Math.max(0, tl - reac);
          // 15.1: alcance = braços esticados (envergadura) + o voo do corpo (melhor goleiro voa mais) + passos antes do pulo
          const env = gk.st.env || 1.9, corpo = .55, voo = alcVoo(gk, ta);
          const alcance = env * .8 + voo, precisa = Math.max(0, reach - corpo);
          const canto = Math.min(Math.abs(cy - GY1), Math.abs(cy - GY2));   // distância da trave mais perto
          let p;
          if (reach > alcance) p = 0;
          else {
            const fr = precisa / (alcance - corpo || 1);
            p = .995 - .78 * Math.pow(fr, 1.4) - Math.max(0, sp - 18) * .016 - (zl > 1.8 && reach > 1.2 ? .1 : 0) - (canto < .7 ? .12 : 0) - (tl < .3 ? .15 : 0) + (g - .52) * .35 + (gk.saiu ? .04 : 0);
            p += nvDe(D).gkDef;
            // 15.1: chute colocado: a curva tira a bola do goleiro no fim; quem salva é a envergadura e a qualidade dele
            if (sh.col) p += -.16 + (env - 1.9) * 1.1 + (g - .52) * .45 - Math.max(0, Math.abs(b.spin) - 5) * .02;
            if (precisa < .6 && sp < 20 && !sh.col) p = Math.max(p, .96 + g * .04 + Math.min(0, nvDe(D).gkDef) * .3);   // bola no corpo, sem força: defesa quase certa
            p = clamp(p, .04, .985);
          }
          sh.save = Math.random() < p; sh.t0 = M.t; sh.reac = reac;
          // segura ou espalma: chute forte, longe do corpo ou alto demais -> espalma
          sh.pega = Math.random() < clamp(.72 - (sp - 14) * .035 - reach * .14 - (zl > 1.9 ? .15 : 0) + gk.st.gk * .35, .12, .92);
        } else sh.save = false;
        if (!sh.save && (cy < GY1 - .3 || cy > GY2 + .3 || zl > GH + .3)) sh.wide = true;
      }
      /* 15.1: a defesa acontece onde estão as mãos (antes: a bola a 2–2,4 m do corpo já "teletransportava" para ele).
         Rede de segurança: defesa decidida e a bola passando pelo corpo dele sem encostar nas mãos. */
      const mm = sh.save && b.z < GH + .4 ? maosMundo(gk) : null;
      const passou = mm && (b.x - gk.x) * (D.side === 0 ? -1 : 1) > .3 && hyp(b.x - gk.x, b.y - gk.y) < 3.2;
      if (mm && ((hyp(b.x - mm.x, b.y - mm.y) < .85 && Math.abs(b.z - mm.z) < 1.4) || passou)) {
        emit({ type: 'save', team: D.side, gk: gk.name, shooter: sh.by.name });
        dust(gk.x, gk.y, 3, 1.5);
        if (sh.pega) take(gk);
        else {
          // espalma para o lado, longe do meio do gol (antes era para um lado qualquer, às vezes de volta para o atacante)
          const lado = Math.sign(b.y - HW) || (Math.random() < .5 ? -1 : 1), dirOut = D.side === 0 ? 1 : -1, alto = b.z > 1.8;
          b.vx = alto ? -dirOut * rnd(1, 3) : dirOut * rnd(2, 6); b.vy = lado * rnd(5, 10); b.vz = alto ? rnd(3, 5) : rnd(1, 3.5);
          b.last = gk; b.shot = null; b.tried = new Set(); gk.cool = .5; predSn = -1;
          emit({ type: 'parry', team: D.side, gk: gk.name });
        }
      }
    }
    /* 11.0: domínio e interceptação com o trajeto da bola.
       Antes: cada adversário tinha UMA tentativa por passe, sorteada no primeiro quadro em que a bola entrava no raio
       dele (ainda a ~1,1 m); falhou, nunca mais tentava, nem com a bola passando nos pés dele. Agora:
       - a distância é medida no trajeto da bola entre um quadro e outro (não só na posição final);
       - a tentativa é feita no ponto de maior aproximação, e a chance depende de quão perto a bola passa, da
         velocidade dela, do desarme do jogador e de ele estar de frente para a bola;
       - bola que passa praticamente no corpo (menos de 0,45 m) é dominada ou desviada: não atravessa mais. */
    const CORPO = .45;
    function pickups() {
      const b = M.ball;
      if (b.z > 2.2) return;
      const sp = hyp(b.vx, b.vy), px = b.px != null ? b.px : b.x, py = b.py != null ? b.py : b.y;
      let got = null, gd = 1e9;
      const perto = b.perto || (b.perto = new Map());
      all().forEach(p => {
        if (p.cool > 0 || p.stun > 0) return;
        const aim = b.passTo === p;
        const corta = b.last && b.last.t !== p.t && (b.passTo || b.shot) && p.role !== 'GOL';
        const r = p.role === 'GOL' && fwd(p.t, b.x) < 16.5 ? 1.5 : aim ? 1.55 + p.st.s * .07 : corta ? 1.15 + p.st.tk * .07 + (sp < 9 ? .25 : 0) : sp < 6 ? 1.3 : 1.05;
        if (b.z > (p.role === 'GOL' ? 2.4 : aim ? 1.45 : p.barreira > M.t ? 2.05 : 1.1)) return;
        // companheiro que não é o alvo não "rouba" o passe no meio do caminho
        if (b.passTo && !aim && b.passTo.t === p.t && sp > 5 && hyp(b.passTo.x - b.x, b.passTo.y - b.y) < 14) return;
        const d = segDist(px, py, b.x, b.y, p.x, p.y);
        if (p.barreira > M.t && b.z > 2.05) return;   // barreira pula até ~2 m
        // saiu do raio depois de chegar perto: a tentativa vale pela menor distância que teve
        if (d > r) { if (corta && perto.has(p) && resolveCorte(p, perto.get(p), r, sp)) { b.interc = true; if (d < gd) { got = p; gd = d } } return }
        if (b.shot && b.shot.gk === p && b.shot.decided) return;   // 15.1: chute no gol: quem decide é saves() (pelas mãos)
        if (corta) {
          if (b.tried && b.tried.has(p)) return;
          const ant = perto.get(p);
          // ainda chegando mais perto: espera o ponto de maior aproximação (a não ser que já seja no corpo)
          if (d >= CORPO && (ant == null || d < ant - .02)) { perto.set(p, d); return }
          const dm = Math.min(d, ant == null ? d : ant);
          if (!resolveCorte(p, dm, r, sp)) return;
          b.interc = true;
        }
        if (d < gd) { got = p; gd = d }
      });
      if (got) {
        const ic = b.interc && got.t !== (b.last && b.last.t); b.interc = false;
        take(got);
        if (ic) { emit({ type: 'intercept', team: got.t.side, name: got.name }); dust(got.x, got.y, 2, .8); if (got === M.car) M.cs.desarmes++ }
      } else b.interc = false;
    }
    // tentativa de corte de um adversário no ponto de maior aproximação (dm). true = dominou
    function resolveCorte(p, dm, r, sp) {
      const b = M.ball;
      if (!b.tried) b.tried = new Set();
      b.perto.delete(p);
      if (b.tried.has(p)) return false;
      b.tried.add(p);
      // de frente para a bola corta melhor; pego no contrapé, pior
      const vm = sp || 1, frente = -((b.vx / vm) * p.fx + (b.vy / vm) * p.fy);
      const fr = frente > .3 ? 1.12 : frente < -.3 ? .82 : 1;
      const voce = M.human === p.t.side && p === M.ctrl ? 1.12 : 1;
      const vel = sp > 20 ? .5 : sp > 14 ? .66 : sp > 9 ? .8 : .92;
      let ch;
      if (dm < CORPO) ch = clamp((.6 + p.st.tk * .06) * vel * 1.25 * fr * voce, .3, .93);
      else ch = clamp((1 - (dm - CORPO) / Math.max(.2, r - CORPO)) * vel * (.62 + p.st.tk * .09) * fr * voce, 0, .9);
      if (Math.random() < ch * (M.human === p.t.side && p === M.ctrl ? 1 : nvDe(p.t).corte)) return true;
      // não dominou: bola no corpo sempre desvia; perto do pé, às vezes
      if (b.z < .9 && (dm < CORPO || (dm < .9 && Math.random() < .45))) desvia(p, sp);
      return false;
    }
    function desvia(p, sp) {
      const b = M.ball, a = Math.atan2(b.vy, b.vx) + (Math.random() < .5 ? -1 : 1) * rnd(.45, 1.1), v = sp * rnd(.35, .6);
      b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.vz = rnd(.5, 2.5); b.passTo = null; b.pf = null; b.last = p; b.tried = new Set(); b.perto = new Map(); p.cool = .25;
      predSn = -1; dust(p.x, p.y, 1, .6);
      emit({ type: 'deflect', team: p.t.side, name: p.name });
    }
    function bounds() {
      const b = M.ball;
      if (M.treino && (b.x < 0 || b.x > L || b.y < 0 || b.y > W)) {
        const gol = b.x > L && b.y > GY1 && b.y < GY2 && b.z < GH && !(Math.abs(b.y - GY1) < .25 || Math.abs(b.y - GY2) < .25);
        if (!gol && b.x > L && (Math.abs(b.y - GY1) < .25 || Math.abs(b.y - GY2) < .25) && b.z < GH) { b.x = L - .1; b.vx = -b.vx * .55; b.vy += rnd(-3, 3); b.shot = null; emit({ type: 'post' });return false }
        trFim(gol ? 'gol' : b.last && b.last.role === 'GOL' ? 'defesa' : 'fora'); return true;
      }
      if (b.x < 0 || b.x > L) {
        const side = b.x > L ? 0 : 1;
        const nearPost = Math.abs(b.y - GY1) < .25 || Math.abs(b.y - GY2) < .25;
        if (nearPost && b.z < GH) { b.x = b.x > L ? L - .1 : .1; b.vx = -b.vx * .55; b.vy += rnd(-3, 3); b.shot = null; emit({ type: 'post' }); M.f2 = 'NA TRAVE!'; M.f2c = '#fca5a5'; M.f2T = 1.1; M.shake = .15;return false }
        if (b.y > GY1 && b.y < GY2 && b.z < GH) { goal(side); return true }
        const sh = b.shot; if (sh) emit({ type: 'wide', team: sh.by.t.side, name: sh.by.name });
        const def = M.teams[1 - side];
        // 10.3: quem tocou por último define: defensor -> escanteio para o atacante; atacante -> tiro de meta
        if (b.last && b.last.t === def) bolaParada('corner', M.teams[side], b.x, b.y);
        else bolaParada('goalkick', def, b.x, b.y);
        return true;
      } else if (b.y < 0 || b.y > W) {
        const T = b.last ? other(b.last.t) : M.teams[0];
        bolaParada('throw', T, b.x, b.y);
        return true;
      }
      return false;
    }

    /* ---------- desenho ---------- */
    const MX = 4.5, MY = 3;   // margem em volta do campo (m)
    const TILT = .64;         // achatamento vertical da visão panorâmica (celular deitado)
    function layout() {
      const c = M.cv; if (!c) return;
      // getBoundingClientRect força reflow; só mede de novo quando o tamanho muda
      if (!M.ro && global.ResizeObserver) { try { M.ro = new ResizeObserver(() => { M.rect = null; M.needDraw = true }); M.ro.observe(c) } catch (e) { M.ro = 0 } }
      if (!M.rect || !M.ro) { const b = c.getBoundingClientRect(); M.rect = { width: b.width, height: b.height } }
      const r = M.rect;
      // 10.1: resolução pelo tamanho da tela: cada aparelho tem um orçamento de pixels (pela capacidade dele), e a
      // densidade sai da conta orçamento ÷ área da tela. No Automático, a escala dinâmica (M.esc) mexe por cima.
      const px = r.width * r.height, dev = global.devicePixelRatio || 1;
      let dpr = Math.min(M.maxDpr, M.dynDpr, dev, Math.sqrt(M.orc / px));
      if (M.autoQ) dpr *= M.esc;
      dpr = Math.max(Math.min(.75, dev), Math.round(dpr * 20) / 20);
      const w = Math.max(50, Math.round(r.width * dpr)), h = Math.max(50, Math.round(r.height * dpr));
      if (c.width !== w || c.height !== h || !M.pitch) {
        c.width = w; c.height = h; M.ctx = c.getContext('2d', { alpha: false });   // 10.0: não apaga mais os bonecos guardados (o gráfico automático trocava a resolução e tudo era redesenhado)
        M.portrait = h > w * 1.05;
        M.ty = M.portrait ? 1 : TILT;
        // 11.1: sem zoom (partida assistida, fundo da tela inicial) a visão abre um pouco para mostrar a arquibancada
        const exX = o.zoom ? 0 : 3, exY = o.zoom ? 0 : 4.5;
        const ML = L + 2 * (MX + exX), MW = W + 2 * (MY + exY), lg = M.portrait ? h : w;
        const fit = M.portrait ? Math.min(w / MW, h / ML) : Math.min(w / ML, h / (MW * TILT + 2.6));
        M.s = o.zoom ? Math.max(fit, lg / o.zoom) : fit;
        // 10.1: em tela muito comprida (21:9), garante pelo menos 26 m de campo na vertical
        if (o.zoom && !M.portrait) M.s = Math.max(fit, Math.min(M.s, h / (26 * TILT)));
        M.zoomed = M.s > fit * 1.02;
        M.dpr = dpr;
        if (M.camX == null) { M.camX = HL; M.camY = HW }
        drawPitch();
      }
    }
    function camera(snap) {
      if (!M.zoomed) { M.camX = HL; M.camY = HW; return }
      const b = M.ball, w = M.cv.width, h = M.cv.height, s = M.s;
      const hx = (M.portrait ? h : w) / 2 / s, hy = (M.portrait ? w / 2 / s : h / 2 / (s * M.ty));
      const lead = M.ctrl && M.human === 0 ? 6 : 3;
      let tx = b.x + (b.owner ? b.owner.fx * lead : b.vx * .25), ty = b.y + (b.owner ? b.owner.fy * lead * .5 : b.vy * .2);
      // 11.0: na entrada a câmera segue os jogadores (fila em frente à tribuna) e, na transição, volta para a bola
      if (M.state === 'entrada' && M.entF !== 'posicoes') { tx = HL; ty = M.portrait ? HW + 10.5 : M.entF === 'hino' ? FILA_Y - 3 : (FILA_Y + W) / 2 - 2 }

      // carreira com câmera no jogador: segue o seu boneco, olhando um pouco para onde ele corre
      if (M.camJog && M.car && M.human === 0 && M.state !== 'ko') {
        const p = M.car;
        if (b.owner === p || b.passTo === p) { tx = p.x + p.vx * .35 + p.fx * 2; ty = p.y + p.vy * .2 }
        else {
          // 9.1: sem a bola, a câmera acompanha a bola, mas sem deixar o seu jogador sair da tela
          tx = b.x * .7 + p.x * .3; ty = b.y * .7 + p.y * .3;
          const mx = hx * .75, my = hy * .7;
          tx = clamp(tx, p.x - mx, p.x + mx); ty = clamp(ty, p.y - my, p.y + my);
        }
      }
      const cl = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi);
      // arena: o gol fica mais para o meio da tela (sai de baixo dos botões)
      if (M.treino) { tx = Math.max(tx, L - hx * .55); tx = Math.min(tx, L + MX + 9 - hx) }
      else tx = cl(tx, -MX + hx, L + MX - hx);
      // 10.3: no lateral a câmera passa um pouco da linha para o cobrador não ficar escondido na borda da tela
      // (embaixo do radar ou dos botões); o resto do tempo, o limite de sempre
      const ex = M.state === 'sp' && M.sp && M.sp.tipo === 'throw' ? Math.min(hy * .45, 9) : 0;
      // 11.0: em paisagem o desenho do campo desce 0,9 m na tela (toS/drawBg); o limite desconta isso para a
      // câmera não mostrar uma faixa acima da margem de cima
      const oy = M.portrait ? 0 : .9 / M.ty;
      const ar = 4;   // 11.1: até 4 m além da margem, para ver as placas e o começo da arquibancada
      if (ex) ty = M.sp.by ? W + MY - hy + ex + oy : -MY + hy - ex + oy;
      else ty = cl(ty, -MY - ar + hy + oy, W + MY + ar - hy + oy);
      if (M.rot || M.rotAlvo) { tx = M.camAlvo ? M.camAlvo[0] : tx; ty = M.camAlvo ? M.camAlvo[1] : ty }
      const k = snap ? 1 : .08;
      M.camX += (tx - M.camX) * k; M.camY += (ty - M.camY) * k;
    }
    const TS = [0, 0];
    /* 11.1: mundo -> tela com rotação. Ângulo = base (0 em paisagem, -90° em retrato) + M.rot (giro extra da câmera,
       usado na cobrança de falta para ficar "às costas" do cobrador; só com zoom). Com M.rot = 0 o resultado é
       idêntico ao de antes nos dois modos. */
    function eixo() {
      const A = (M.portrait ? -Math.PI / 2 : 0) + (M.rot || 0);
      M._c = Math.cos(A); M._n = Math.sin(A); M._ty = M.portrait ? 1 : M.ty; M._off = M.portrait ? 0 : M.s * .9;
      if (Math.abs(M._c) < 1e-9) M._c = 0; if (Math.abs(M._n) < 1e-9) M._n = 0;
    }
    // matriz do canvas para desenhar em coordenadas do mundo (escala k: 1 = metros)
    function mundo(g) {
      const s = M.s, c = M._c, n = M._n, t = M._ty, a = s * c, b = s * t * n, cc = -s * n, d = s * t * c;
      g.setTransform(a, b, cc, d, M.cv.width / 2 - (a * M.camX + cc * M.camY), M.cv.height / 2 + M._off - (b * M.camX + d * M.camY));
    }
    const toS = (x, y) => { if (M.rot) { const dx = x - M.camX, dy = y - M.camY; TS[0] = M.cv.width / 2 + (M._c * dx - M._n * dy) * M.s; TS[1] = M.cv.height / 2 + (M._n * dx + M._c * dy) * M.s * M._ty + M._off; return TS } if (M.portrait) { TS[0] = M.cv.width / 2 + (y - M.camY) * M.s; TS[1] = M.cv.height / 2 - (x - M.camX) * M.s } else { TS[0] = M.cv.width / 2 + (x - M.camX) * M.s; TS[1] = M.cv.height / 2 + (y - M.camY) * M.s * M.ty + M.s * .9 } return TS };
    M.dirFromScreen = (jx, jy) => { if (M._c == null) eixo(); return [M._c * jx + M._n * jy, -M._n * jx + M._c * jy] };
    // textura fixa de grama (posições sorteadas uma vez; antes eram refeitas a cada redimensionamento)
    const TEX = new Float32Array(1800); for (let i = 0; i < 1800; i += 2) { TEX[i] = Math.random() * L; TEX[i + 1] = Math.random() * W }
    // desenha o campo em coordenadas de mundo (o transform já deve estar aplicado em g)
    function paintPitch(g, s, tex) {
      g.fillStyle = '#1a7a3e'; g.fillRect(-MX, -MY, L + 2 * MX, W + 2 * MY);
      // 11.1: a grama vai até as placas do estádio (atrás dos gols e nas laterais)
      g.fillRect(-4.6, -3.7, L + 9.2, W + 7.4);
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#2b9a52' : '#31a75a'; g.fillRect(i * L / 14, 0, L / 14 + .02, W) }
      if (tex) {
        g.globalAlpha = .06; g.fillStyle = '#000'; g.beginPath();
        for (let i = 0; i < 1800; i += 2) g.rect(TEX[i], TEX[i + 1], .5, .12);
        g.fill(); g.globalAlpha = 1;
      }
      const lw = Math.max(.14, 1.6 / s);
      g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = lw;
      g.beginPath();
      g.rect(0, 0, L, W);
      g.moveTo(HL, 0); g.lineTo(HL, W);
      g.moveTo(HL + 9.15, HW); g.arc(HL, HW, 9.15, 0, 6.2832);
      [0, 1].forEach(sd => {
        const X = sd ? L : 0, dir = sd ? -1 : 1;
        g.rect(sd ? L - 16.5 : 0, HW - 20.16, 16.5, 40.32);
        g.rect(sd ? L - 5.5 : 0, HW - 9.16, 5.5, 18.32);
        const a0 = sd ? Math.PI - .93 : -.93;
        g.moveTo(X + dir * 11 + Math.cos(a0) * 9.15, HW + Math.sin(a0) * 9.15);
        g.arc(X + dir * 11, HW, 9.15, a0, sd ? Math.PI + .93 : .93);
      });
      [[0, 0], [L, 0], [0, W], [L, W]].forEach(([x, y]) => { g.moveTo(x + 1, y); g.arc(x, y, 1, 0, 6.2832) });
      g.stroke();
      g.fillStyle = '#fff'; g.beginPath();
      [[HL, HW], [11, HW], [L - 11, HW]].forEach(([x, y]) => { g.moveTo(x + .3, y); g.arc(x, y, .3, 0, 6.2832) });
      g.fill();
      [0, 1].forEach(sd => {
        // gol e rede
        const gx = sd ? L : -2.2;
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(gx, GY1, 2.2, GW);
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .06; g.beginPath();
        for (let k = 0; k <= 8; k++) { g.moveTo(gx, GY1 + k * GW / 8); g.lineTo(gx + 2.2, GY1 + k * GW / 8) }
        for (let k = 0; k <= 3; k++) { g.moveTo(gx + k * .73, GY1); g.lineTo(gx + k * .73, GY2) }
        g.stroke();
        g.lineWidth = .3; g.strokeStyle = '#fff'; g.strokeRect(gx, GY1, 2.2, GW);
      });
    }
    function drawPitch() {
      // com zoom (modo jogável) o campo ficaria numa imagem enorme (~10 milhões de pixels, ~40 MB);
      // nesse caso ele é desenhado em vetor a cada quadro, que é bem mais leve
      if (M.zoomed) { M.pitch = true; return }
      const s = M.s, t = M.ty || 1, pw = Math.ceil((L + 2 * MX) * s), ph = Math.ceil((W + 2 * MY) * s * t);
      const pc = document.createElement('canvas'); pc.width = pw; pc.height = ph;
      const g = pc.getContext('2d');
      g.setTransform(s, 0, 0, s * t, MX * s, MY * s * t);
      paintPitch(g, s, true);
      g.setTransform(1, 0, 0, 1, 0, 0);
      M.pitch = pc;
    }
    /* 11.1: ESTÁDIOS. Três modelos, escolhidos pelo time da casa (o mesmo time joga sempre no mesmo estádio):
       Clássico (concreto, dois anéis), Arena (cadeiras azuis e sombra da cobertura) e Alçapão (pequeno, colado ao campo).
       Placas de publicidade na beira do campo e arquibancada em volta com torcida em pontinhos: a maior parte nas
       cores do time da casa e um setor do visitante. Leve: a torcida é uma imagem pequena feita uma vez por partida,
       repetida como padrão; por quadro são só alguns retângulos. A torcida balança de leve (mais forte no gol). */
    const ESTADIOS = [
      { nome: 'Clássico', fora: '#2a2d33', piso: '#4b5058', degrau: '#5d636c', placa: 4.0, fundo: 30, aneis: 2, assento: ['#6b7280', '#7b8290'] },
      { nome: 'Arena', fora: '#0f172a', piso: '#1e293b', degrau: '#24324a', placa: 4.6, fundo: 34, aneis: 1, assento: ['#1d4ed8', '#2563eb'], teto: true },
      { nome: 'Alçapão', fora: '#3a2a22', piso: '#5b4033', degrau: '#6b4c3c', placa: 3.8, fundo: 18, aneis: 1, assento: ['#9a3412', '#b45309'] }
    ];
    function estadio() {
      if (M.est) return M.est;
      const nm = String((M.teams[0] && M.teams[0].name) || ''), i = o.estadio != null ? o.estadio : [...nm].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % ESTADIOS.length;
      const E = Object.assign({}, ESTADIOS[i % ESTADIOS.length]);
      // torcida: duas imagens (casa e visitante), 32 px por metro, 8 m x 4 m
      const tile = cores => {
        const c = document.createElement('canvas'); c.width = 256; c.height = 128;
        const q = c.getContext('2d');
        q.fillStyle = E.piso; q.fillRect(0, 0, 256, 128);
        for (let r = 0; r < 5; r++) {   // fileiras a cada 0,8 m
          const y0 = r * 25.6;
          q.fillStyle = E.degrau; q.fillRect(0, y0 + 17, 256, 6);
          q.fillStyle = E.assento[r % 2]; q.fillRect(0, y0 + 12, 256, 5);
          for (let k = 0; k < 20; k++) {   // torcedores
            const x = k * 12.8 + ((r * 7 + k * 13) % 5) - 2, h = (k * 7 + r * 3) % 11;
            if (h === 3) continue;   // cadeira vazia
            const cor = cores[(k * 3 + r * 5 + h) % cores.length];
            q.fillStyle = cor; q.fillRect(x + 3, y0 + 8, 7, 7);                       // camisa
            q.fillStyle = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#5c3a21'][(k + r * 2) % 5];
            q.beginPath(); q.arc(x + 6.5, y0 + 5.5, 3.2, 0, 6.2832); q.fill();         // cabeça
            if (h === 6) { q.fillStyle = cores[0]; q.fillRect(x + 1, y0 - 1, 11, 4) }  // bandeira/cachecol
          }
        }
        return c;
      };
      const A = M.teams[0].kit, B = M.teams[1].kit;
      E.casa = tile([A.a, A.a, A.b, A.a, '#e5e7eb', A.b]); E.vis = tile([B.a, B.b, B.a, '#e5e7eb']);
      M.est = E; return E;
    }
    function desenhaEstadio(g, E) {
      // placas a P m das laterais e P + 1 m das linhas de fundo (o gol e a rede ficam dentro)
      const P = E.placa, F = E.fundo, X0 = -P - 1, X1 = L + P + 1, Y0 = -P, Y1 = W + P;
      // chão em volta (concreto/pista)
      g.fillStyle = E.piso; g.fillRect(-P - F - 40, -P - F - 40, L + 2 * (P + F + 40), W + 2 * (P + F + 40));
      // torcida: 4 lados; o visitante fica num setor atrás do gol da esquerda
      const pula = Math.sin((M.vt || 0) * 2.3) * (M.celeb >= 0 && M.state === 'goal' ? .35 : .06);
      const bloco = (img, x, y, w2, h2) => {
        g.save(); g.beginPath(); g.rect(x, y, w2, h2); g.clip();
        g.translate(x, y + pula); g.scale(1 / 32, 1 / 32);
        g.fillStyle = img._pat || (img._pat = g.createPattern(img, 'repeat')); g.fillRect(-64, -64, w2 * 32 + 128, h2 * 32 + 128);
        g.restore();
      };
      const anel = E.aneis === 2 ? F * .45 : F;
      bloco(E.casa, X0, Y0 - anel, X1 - X0, anel);            // atrás da lateral de cima
      bloco(E.casa, X0, Y1, X1 - X0, anel);                   // lateral de baixo
      bloco(E.casa, X1, Y0 - anel, anel, Y1 - Y0 + 2 * anel); // atrás do gol da direita
      bloco(E.vis, X0 - anel, Y0 - anel, anel, Y1 - Y0 + 2 * anel);   // visitante: atrás do gol da esquerda
      if (E.aneis === 2) {   // segundo anel, depois de um corredor
        const c = 1.5, a2 = F - anel - c;
        g.fillStyle = E.degrau;
        g.fillRect(X0 - anel - c, Y0 - anel - c, X1 - X0 + 2 * (anel + c), c); g.fillRect(X0 - anel - c, Y1 + anel, X1 - X0 + 2 * (anel + c), c);
        bloco(E.casa, X0 - anel - c, Y0 - F, X1 - X0 + 2 * (anel + c), a2);
        bloco(E.casa, X0 - anel - c, Y1 + anel + c, X1 - X0 + 2 * (anel + c), a2);
      }
      if (E.teto) {   // sombra da cobertura sobre as fileiras de trás
        g.fillStyle = 'rgba(0,0,0,.28)';
        g.fillRect(X0 - F, Y0 - F, X1 - X0 + 2 * F, F * .5); g.fillRect(X0 - F, Y1 + F * .5, X1 - X0 + 2 * F, F * .5);
      }
      // placas de publicidade na beira do campo
      const pl = ['#dc2626', '#f8fafc', '#1d4ed8', '#facc15', '#16a34a', '#f8fafc'];
      for (let k = 0; k * 7 < L + 2 * P; k++) {
        g.fillStyle = pl[k % pl.length];
        g.fillRect(X0 + k * 7 + .2, Y0 - .9, 6.6, .9); g.fillRect(X0 + k * 7 + .2, Y1, 6.6, .9);
      }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X0, Y0 - .15, X1 - X0, .15); g.fillRect(X0, Y1, X1 - X0, .15);
    }
    function drawBg(g) {
      const w = M.cv.width, h = M.cv.height, s = M.s;
      g.setTransform(1, 0, 0, 1, 0, 0);
      /* 11.0: a tela inteira é pintada em todo quadro. O canvas é opaco (alpha: false) e, com zoom (modo jogável),
         o fundo só era pintado no retângulo do campo + 3 m de margem. O que ficava fora (faixa de cima, porque o
         desenho desce 0,9 m e o limite da câmera não descontava isso, e as bordas no lateral) nunca era apagado:
         cabeças e cabelos dos jogadores se acumulavam ali de um quadro para o outro, como um rastro. */
      eixo();
      const E = estadio();
      g.fillStyle = E.fora; g.fillRect(0, 0, w, h);
      mundo(g); desenhaEstadio(g, E);
      if (M.pitch === true) {
        mundo(g);
        paintPitch(g, s, false);
      } else {
        if (M.portrait) g.setTransform(0, -1, 1, 0, w / 2 - (M.camY + MY) * s, h / 2 + (M.camX + MX) * s);
        else g.setTransform(1, 0, 0, 1, w / 2 - (M.camX + MX) * s, h / 2 - (M.camY + MY) * s * M.ty + s * .9);
        g.drawImage(M.pitch, 0, 0);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (!M.vigOn) return;
      if (!M.vig || M.vig.w !== w || M.vig.h !== h) {
        const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.32)');
        M.vig = { w, h, g: vg };
      }
      g.fillStyle = M.vig.g; g.fillRect(0, 0, w, h);
    }
    // radar: embaixo, no centro (como nos jogos de console)
    function drawMini(g) {
      const w = M.cv.width, h = M.cv.height, d = M.dpr;
      const long = Math.min(M.portrait ? h * .24 : w * .19, 180 * d), short = long * W / L;
      const mw = M.portrait ? short : long, mh = M.portrait ? long : short;
      const x0 = Math.round((w - mw) / 2), y0 = Math.round(h - mh - 8 * d);
      g.fillStyle = 'rgba(12,40,22,.62)'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = d;
      g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, mw, mh, 3 * d); else g.rect(x0, y0, mw, mh); g.fill(); g.stroke();
      const mp = (x, y) => M.portrait ? [x0 + y / W * mw, y0 + mh - x / L * mh] : [x0 + x / L * mw, y0 + y / W * mh];
      g.strokeStyle = 'rgba(255,255,255,.3)';
      g.beginPath(); const [a1, b1] = mp(HL, 0), [a2, b2] = mp(HL, W); g.moveTo(a1, b1); g.lineTo(a2, b2);
      const [cx, cy] = mp(HL, HW); g.moveTo(cx + 9.15 / L * long, cy); g.arc(cx, cy, 9.15 / L * long, 0, 6.2832);
      [[0, 1], [L, -1]].forEach(([gx, s]) => { const [p1x, p1y] = mp(gx, HW - 20.15), [p2x, p2y] = mp(gx + s * 16.5, HW + 20.15); g.rect(Math.min(p1x, p2x), Math.min(p1y, p2y), Math.abs(p2x - p1x), Math.abs(p2y - p1y)) });
      g.stroke();
      M.teams.forEach(T => { g.fillStyle = T.kit.a; g.beginPath(); T.players.forEach(p => { if (p === M.ctrl) return; const [x, y] = mp(p.x, p.y); g.moveTo(x + 2.3 * d, y); g.arc(x, y, 2.3 * d, 0, 6.2832) }); g.fill() });
      if (M.ctrl && M.human === 0) { const [x, y] = mp(M.ctrl.x, M.ctrl.y); g.fillStyle = '#fde047'; g.beginPath(); g.arc(x, y, 3.2 * d, 0, 6.2832); g.fill() }
      const [bx, by] = mp(M.ball.x, M.ball.y); g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 2.2 * d, 0, 7); g.fill();
    }
    // chuva: riscos finos caindo na tela (posição calculada, sem guardar partículas)
    function chuva(g, dt) {
      const w = M.cv.width, h = M.cv.height, d = M.dpr || 1, t = M.vt || 0, n = 70;
      g.save(); g.fillStyle = 'rgba(20,30,45,.16)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(210,225,245,.42)'; g.lineWidth = Math.max(1, d * .9); g.beginPath();
      for (let i = 0; i < n; i++) {
        const sx = ((i * 97.13) % 1) * w + ((i * 7919) % w), sp = .9 + (i % 7) * .08;
        const y = ((t * h * 1.6 * sp + i * h / n * 3.7) % (h + 40 * d)) - 20 * d, x = (sx + y * .18) % w;
        g.moveTo(x, y); g.lineTo(x + 4 * d, y + 18 * d);
      }
      g.stroke(); g.restore();
    }
    // pênalti: setinha da mira saindo da bola até o gol + barra de força com as faixas de altura
    function desenhaPen(g) {
      const b = M.ball, w = M.cv.width, h = M.cv.height, d = M.dpr || 1;
      const ty = HW + M.penAim * (GW / 2 - .3);
      const [x1, y1] = toS(b.x, b.y), a = toS(L, ty), x2 = a[0], y2 = a[1];
      const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1), cor = Math.abs(ty - HW) > GW / 2 ? '#f87171' : '#fde047';
      g.save(); g.translate(x1, y1); g.rotate(ang);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillStyle = cor; g.globalAlpha = .92;
      const t = Math.max(3, 6 * d), hd = 14 * d;
      g.beginPath(); g.moveTo(8 * d, -t / 2); g.lineTo(len - hd, -t / 2); g.lineTo(len - hd, -t * 1.6); g.lineTo(len, 0); g.lineTo(len - hd, t * 1.6); g.lineTo(len - hd, t / 2); g.lineTo(8 * d, t / 2); g.closePath(); g.fill();
      g.restore();
      // barra de força (à esquerda): rasteira / meia altura / alta / por cima
      const bw = 16 * d, bh = Math.min(h * .45, 200 * d), bx = 18 * d, by = (h - bh) / 2;
      g.fillStyle = 'rgba(10,12,14,.7)'; g.fillRect(bx - 4 * d, by - 4 * d, bw + 8 * d, bh + 8 * d);
      [[0, .3, '#22c55e'], [.3, .65, '#a3e635'], [.65, .97, '#facc15'], [.97, 1, '#ef4444']].forEach(([i0, i1, c]) => { g.fillStyle = c; g.globalAlpha = .35; g.fillRect(bx, by + bh * (1 - i1), bw, bh * (i1 - i0)) });
      g.globalAlpha = 1; const cg = M.charge; g.fillStyle = cg < .3 ? '#22c55e' : cg < .65 ? '#a3e635' : cg < .97 ? '#facc15' : '#ef4444';
      g.fillRect(bx, by + bh * (1 - cg), bw, bh * cg);
      g.font = `700 ${Math.round(10 * d)}px "Inter",system-ui,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      [['por cima', .985], ['alta', .81], ['meia', .47], ['rasteira', .15]].forEach(([tx, v]) => g.fillText(tx, bx + bw + 8 * d, by + bh * (1 - v)));
      const fs = Math.round(Math.min(w, h) * .032);
      g.font = `800 italic ${fs}px "Montserrat",system-ui,sans-serif`; g.textAlign = 'center';
      g.fillStyle = 'rgba(10,12,14,.75)'; const tt = '◀ ▶ MIRA  ·  SEGURE CHUTE: FORÇA (ALTURA)', tw = g.measureText(tt).width + fs * 2;
      g.fillRect(w / 2 - tw / 2, h * .12 - fs, tw, fs * 2); g.fillStyle = '#fde047'; g.fillText(tt, w / 2, h * .12 + d);
    }
    // dica da saída de bola
    function avisoSaida(g, txt, yRel) {
      const w = M.cv.width, h = M.cv.height, d = M.dpr || 1, fs = Math.round(Math.min(w, h) * .036), t = txt || 'TOQUE PASSE PARA DAR A SAÍDA';
      g.save(); g.font = `800 italic ${fs}px "Montserrat",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const tw = g.measureText(t).width + fs * 2, y = h * (yRel || .63);
      g.globalAlpha = .65 + .35 * Math.abs(Math.sin((M.vt || 0) * 3));
      g.fillStyle = 'rgba(10,12,14,.78)'; g.beginPath(); g.moveTo(w / 2 - tw / 2 + fs * .4, y - fs); g.lineTo(w / 2 + tw / 2 + fs * .4, y - fs); g.lineTo(w / 2 + tw / 2 - fs * .4, y + fs); g.lineTo(w / 2 - tw / 2 - fs * .4, y + fs); g.fill();
      g.fillStyle = '#fde047'; g.fillText(t, w / 2, y + d); g.restore();
    }
    /* ---------- efeitos (partículas, tremida, rede) ---------- */
    const FX = [];   // {k:'dust'|'conf', x,y (mundo ou tela), vx,vy, t, max, c, a}
    function dust(x, y, n, spread) {
      if (!M.cv || M.fast || M.demo || FX.length > 260) return;
      for (let i = 0; i < n; i++) FX.push({ k: 'dust', x: x + rnd(-.3, .3), y: y + rnd(-.3, .3), vx: rnd(-1, 1) * spread, vy: rnd(-1, 1) * spread, t: 0, max: rnd(.35, .6), c: 0 });
    }
    function confetti(side) {
      if (!M.cv || M.fast || M.demo) return;
      const w = M.cv.width, T = M.teams[side], cols = [T.kit.a, T.kit.b, '#fde047', '#ffffff'], d = M.dpr || 1;
      for (let i = 0; i < 40; i++) {
        const fromL = i % 2 === 0;
        FX.push({ k: 'conf', x: fromL ? 0 : w, y: M.cv.height * rnd(.35, .8), vx: (fromL ? 1 : -1) * rnd(250, 700) * d, vy: -rnd(300, 800) * d, t: 0, max: rnd(1.6, 2.6), c: cols[i % 4], a: rnd(0, 6), va: rnd(-12, 12), sz: rnd(4, 8) * d });
      }
    }
    function drawFx(g, dt, under) {
      if (!FX.length) return;
      const d = M.dpr || 1;
      g.fillStyle = 'rgba(235,225,200,.55)'; g.beginPath();
      for (let i = FX.length - 1; i >= 0; i--) {
        const f = FX[i]; f.t += dt;
        if (f.t >= f.max) { FX.splice(i, 1); continue }
        if (f.k !== 'dust') continue;
        f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .92; f.vy *= .92;
        const [x, y] = toS(f.x, f.y), rr = M.s * (.25 + f.t * .9) * (1 - f.t / f.max);
        g.moveTo(x + rr, y); g.arc(x, y, Math.max(.5, rr), 0, 6.2832);
      }
      g.fill();
      if (under) return;   // embaixo dos jogadores só a poeira
      g.globalAlpha = 1;
      let hasConf = false;
      FX.forEach(f => {
        if (f.k !== 'conf') return;
        hasConf = true;
        f.vy += 900 * d * dt; f.vx *= .985; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
        const c = Math.cos(f.a), sn = Math.sin(f.a);
        g.globalAlpha = Math.min(1, (f.max - f.t) * 2); g.setTransform(c, sn, -sn, c, f.x, f.y);
        g.fillStyle = f.c; g.fillRect(-f.sz / 2, -f.sz / 4, f.sz, f.sz / 2);
      });
      if (hasConf) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 }
    }
    // rede do gol balançando depois do gol
    function drawNet(g) {
      const n = M.net; if (!n || n.t <= 0) return;
      const amp = Math.sin(n.t * 22) * n.t * 1.1, gx = n.side ? L : 0, dir = n.side ? 1 : -1;
      g.strokeStyle = `rgba(255,255,255,${.25 + n.t * .5})`; g.lineWidth = Math.max(1, M.s * .08); g.beginPath();
      for (let k = 0; k <= 4; k++) {
        const y0 = GY1 + k * GW / 4, bulge = amp * Math.sin(k / 4 * Math.PI);
        const [x1, y1] = toS(gx, y0), [x2, y2] = toS(gx + dir * (2.2 + bulge), y0 + .01), [x3, y3] = toS(gx + dir * (2.2 + bulge * .6), (y0 + HW) / 2);
        g.moveTo(x1, y1); g.quadraticCurveTo(x3, y3, x2, y2);
      }
      g.stroke();
    }
    /* quadro do boneco. 10.2: pose de perna parada (preparar o chute, passe, volta da perna depois do chute) só
       com o jogador quase parado; correndo acima de 1,5 m/s ele usa a corrida, para o pé não deslizar */
    function quadroDe(p, festa, fph) {
      const b = M.ball, v = hyp(p.vx, p.vy), correndo = v > 1.5;
      if (p.slide > 0) return 'carrinho';
      if (p.stun > 0) return 'caido';
      // golpe plantado aparece sempre; fora do trecho plantado (passe, preparação, volta da perna), só se ele estiver quase parado
      if (p.poseT > 0 && ACAO[p.poseSeq] && (p.poseSeq === 'mergulho' || p.poseSeq === 'levantaMg' || plantado(p) || !correndo)) { const S = ACAO[p.poseSeq].S, q = Math.min(S, Math.round((1 - p.poseT / p.poseD) * S)); return 'A' + p.poseSeq + '@' + (q - q % M.passo) }
      if (festa) return 'f' + Math.round(fph * NF);
      if (b.owner === p && p.gkMao && !correndo) return p.hold > .85 ? 'Aarma@' + Math.min(18, Math.round((p.hold - .85) / .3 * 18)) : 'peito';
      if (b.owner === p && p === M.ctrl && M.charge > 0 && !correndo) return 'Aprep@' + Math.min(8, Math.round((.3 + M.charge * 3) * 8));
      if (p.corre || correndo) { const n = NRA[p.amL | 0], q = ((p.anim / 6.2832 * n) % n + n) % n | 0; return 'r' + (p.amL | 0) + ':' + (q - q % M.passo) }
      // 11.2: fora do jogo (entrada, hino) o goleiro fica parado como os outros; a pose de "goleiro pronto" (agachado,
      // pernas abertas, braços à frente) é só para quando ele está no gol. Era ela que aparecia na fila do hino.
      return (p.role === 'GOL' && M.state !== 'entrada' ? 'g' : 'i') + (((((M.vt || M.t) * .6 + p.i * .13) % 1) * NI) | 0);
    }
    // 10.0: imagens guardadas com fila por uso; no máximo 8 novas por quadro (senão repete o quadro anterior do jogador)
    function sprite(key, mk) {
      let c = M.spr.get(key);
      if (c) { M.spr.delete(key); M.spr.set(key, c); return c }
      M.sprNovos++;
      if (M.spr.size >= (M.sprCap || 300)) { let n = 0; for (const k of M.spr.keys()) { M.spr.delete(k); if (++n >= 40) break } }
      const t0 = agora(); c = mk(); M.figMs = (M.figMs || 0) + agora() - t0; M.figN = (M.figN || 0) + 1; M.spr.set(key, c); return c;
    }
    /* 11.2 / 14.3: pré-desenho das poses. Com 60 poses por segundo há muitos desenhos de boneco; se eles só fossem
       feitos na hora em que aparecem, os primeiros segundos perderiam FPS (e, com o orçamento acabando, as pernas
       travavam). A fila vai do grosso para o fino: primeiro 1 pose a cada 12 de cada passada para TODOS os uniformes
       (logo cada passada já tem um ciclo de 3 a 5 poses), depois 1 a cada 6, 3, 2 e todas. Também os
       quadros de passe, chute e preparação. Para antes de lotar a memória de imagens, para não ficar jogando fora o que
       acabou de fazer. Roda em todo estado: entrada, espera da saída, jogo e no fundo da tela inicial. */
    function aquecer(lim) {
      if (!M.Rfix || M.fast || lim <= 0) return;
      const R = M.Rfix, R4 = R * 4 | 0;
      const corpos = [], vistos = new Set();
      M.ap.forEach(p => { if (p._key && !vistos.has(p._key)) { vistos.add(p._key); corpos.push(p) } });
      const assin = R4 + '#' + M.passo + '#' + [...vistos].join(',');
      if (!M.fila || M.filaA !== assin) {
        /* 14.3: se as poses de todos os uniformes em campo não cabem na memória de imagens (celular com 4 GB e muitas
           cores de pele: ~2.400 poses para ~1.500 vagas), o cache ficava jogando fora e redesenhando sem parar. Nesse caso
           usa uma pose sim, outra não (28/18/23 poses por passada: a 60 FPS a diferença não aparece). */
        const porCorpo = (NRA[0] + NRA[1] + NRA[2] + NI + 30) / M.passo;
        if (M.passo === 1 && M.animModo !== 'suave' && corpos.length * porCorpo > (M.sprCap || 300) * .8) { M.passo = 2; M.passoMin = 2; return }
        M.filaA = assin; M.fila = []; M.filaI = 0;
        const add = (fr) => corpos.forEach(p => M.fila.push([p, fr]));
        const feitos = new Set();
        for (const st of [12, 6, 3, 2, 1]) {
          if (st < M.passo) break;
          for (const aL of [0, 2, 1]) for (let q = 0; q < NRA[aL]; q += st) { if (q % M.passo) continue; const fr = 'r' + aL + ':' + q; if (!feitos.has(fr)) { feitos.add(fr); add(fr) } }
          if (st <= 6) for (let q = 0; q < NI; q += st * 2) { if (q % M.passo) continue; for (const c of ['i', 'g']) { const fr = c + q; if (!feitos.has(fr)) { feitos.add(fr); M.fila.push(...corpos.filter(p => (p.role === 'GOL') === (c === 'g')).map(p => [p, fr])) } } }
          if (st === 3) for (const sq of ['passe', 'chute', 'prep']) for (let q = 0; q <= ACAO[sq].S; q += 3) { const fr = 'A' + sq + '@' + (q - q % M.passo); if (!feitos.has(fr)) { feitos.add(fr); add(fr) } }
        }
        // cabeças de todos antes de tudo (são 2 por jogador)
        M.filaCab = M.ap.slice();
      }
      const t0 = agora(), cap = (M.sprCap || 300) * .85;
      while (M.filaCab && M.filaCab.length) {
        const p = M.filaCab.shift(); if (!p._keyH) continue;
        const lk = lookOf(p), T = p.t, gk = p.role === 'GOL';
        sprite(p._keyH + '|' + R4 + '|t', () => figura(lk, T.kit, gk, T.gkColor, 'parado', R, null, 'cabTras'));
        sprite(p._keyH + '|' + R4 + '|f', () => figura(lk, T.kit, gk, T.gkColor, 'parado', R, null, 'cabFrente'));
        if (agora() - t0 > lim) return;
      }
      while (M.filaI < M.fila.length && M.spr.size < cap) {
        const [p, fr] = M.fila[M.filaI++], T = p.t, gk = p.role === 'GOL', kC = p._key + '|' + R4 + '|' + fr;
        if (!M.spr.has(kC)) { const lk = lookOf(p), t1 = agora(); M.spr.set(kC, figura(lk, T.kit, gk, T.gkColor, fr, R, null, 'corpo')); M.figMs = (M.figMs || 0) + agora() - t1; M.figN = (M.figN || 0) + 1 }   // sem mexer na ordem do cache
        if (agora() - t0 > lim) break;
      }
    }
    /* 14.3: orçamento de desenhos de boneco por quadro, em tempo. Pelo menos um por quadro; depois, até M.sprOrc ms
       (mais nas cutscenes, onde a bola não rola). */
    const agora = () => global.performance ? performance.now() : Date.now();
    function podeDesenhar() { return M.sprNovos < 1 || agora() - (M.sprT0 || 0) < (M.sprOrc || 3) }
    function passouDoLimite() { return agora() - (M.sprT0 || 0) > (M.sprOrc || 3) + 9 }
    // pose pronta mais próxima no ciclo (corrida, respiração, ação); na corrida, também a mesma fase de outra passada
    function vizinha(base, fr) {
      const has = f => M.spr.has(base + f);
      let m = /^r(\d):(\d+)$/.exec(fr);
      if (m) {
        const L = +m[1], q = +m[2], n = NRA[L];
        for (let d = 1; d <= n >> 1; d++) { const a = (q + d) % n, b = (q - d + n) % n; M.vizD = d; if (has('r' + L + ':' + b)) return 'r' + L + ':' + b; if (has('r' + L + ':' + a)) return 'r' + L + ':' + a }
        M.vizD = 99;
        for (const L2 of [0, 2, 1]) if (L2 !== L) { const n2 = NRA[L2], q2 = Math.round(q / n * n2) % n2; for (let d = 0; d <= 6; d++) for (const s of [q2 - d, q2 + d]) { const k = 'r' + L2 + ':' + ((s + n2) % n2); if (has(k)) return k } }
        return null;
      }
      m = /^(A\w+@|[igf])(\d+)$/.exec(fr);
      if (m) {
        const q = +m[2], ciclo = m[1].length === 1 && m[1] !== 'f' ? NI : 0;
        for (let d = 1; d <= 40; d++) for (const s of [q - d, q + d]) { M.vizD = d; const k = ciclo ? (s % ciclo + ciclo) % ciclo : s; if (k >= 0 && has(m[1] + k)) return m[1] + k }
      }
      return null;
    }
    /* 15.1: giro do corpo no mergulho, pela direção do pulo NA TELA. Antes o giro usava o lado no mundo: no celular em
       pé o goleiro de cima caía para o lado contrário ao da bola, e deitado (paisagem) ele "caía para trás". Agora a
       cabeça aponta para onde ele pula; pulo para a câmera ou para o fundo (paisagem): deita para a frente ou sobe. */
    /* 15.1: giro do corpo no mergulho = direção do pulo NA TELA (a cabeça aponta para onde ele pula). Antes o giro usava o
       lado do campo: no celular em pé o goleiro de cima caía para o lado contrário ao da bola. 15.1 (2ª): na tela deitada o
       pulo era limitado e saía na diagonal ("transversal"); agora é o lado exato: para cima, sobe esticado e deita para
       cima; para baixo, mergulha com a cabeça para baixo (é assim que um mergulho lateral aparece visto da arquibancada). */
    function giroMg(p) {
      const a = toS(p.x, p.y), ax = a[0], ay = a[1], c = toS(p.x, p.y + p.mgS), dx = c[0] - ax, dy = c[1] - ay;
      p._mgUp = Math.max(0, -dy / (hyp(dx, dy) || 1));   // quanto o pulo vai "para o fundo" da tela (sobe mais)
      let th = Math.atan2(dy, dx) + Math.PI / 2;
      th = Math.atan2(Math.sin(th), Math.cos(th));
      if (Math.abs(th) > 3.1) th = 3.1 * (p.dir || 1);
      return th;
    }
    function drawJogador(g, p, x, y, r, fr) {
      const lk = lookOf(p), T = p.t, gk = p.role === 'GOL';
      // 10.0: tamanho em degraus (2 px nos pequenos, 4 px nos grandes): quando o gráfico automático muda a resolução, os bonecos já desenhados continuam servindo
      const r0 = Math.min(r, 32), Rq = r0 < 18 ? Math.max(6, Math.round(r0 / 2) * 2) : Math.round(r0 / 4) * 4;
      // guarda no maior tamanho visto e reduz na hora de desenhar: se a resolução cai, nada é redesenhado
      // 10.1: só cresce. A resolução dinâmica sobe e desce o tempo todo; com o tamanho fixo, nada é redesenhado
      if (!M.Rfix || Rq > M.Rfix) M.Rfix = Rq;
      const R = M.Rfix, sc = r / R, R4 = R * 4 | 0, u = R / 10;
      // 11.2: memória das imagens dos bonecos pela memória do aparelho (antes 40 MB fixos, ~700 imagens). Com 60 poses
      // por segundo as animações têm mais desenhos; com pouca memória o jogo ficava redesenhando bonecos e perdia FPS.
      M.sprCap = clamp(Math.floor(M.sprMB * 1e6 / (figW(R) * figH(R) * 4)), 400, 4000);
      if (!p._key) {
        // corpo e braço: só o que muda o desenho deles (uniforme, pele, chuteira, acessórios, manga, peso).
        // Jogadores do mesmo time com a mesma pele usam as mesmas imagens. A cabeça é de cada um.
        const kt = T.side + (gk ? 'G' + T.gkColor : '') + T.kit.a + T.kit.b + (T.kit.pattern || '') + '|' + lk.sk + (lk.munh || '') + (lk.luva || '') + (lk.manga ? 'M' : '');
        p._key = 'C|' + kt + (lk.chut || '') + (lk.imc > 25 ? 'b' + Math.round(lk.imc) : '');
        p._keyH = 'H|' + lk.sk + lk.hc + lk.hs + '.' + (lk.hv | 0) + (lk.bd ? 1 : 0) + (lk.ec || '') + (lk.faixa || '');
      }
      /* 14.3: escolha da imagem do corpo. Antes havia um limite de 2 desenhos novos por quadro: com o cache ainda vazio
         (começo da partida, fundo da tela inicial, troca de resolução) quem ficava sem desenho repetia a imagem anterior,
         às vezes a pose "parado", e deslizava pelo campo com as pernas duras por mais de um segundo.
         Agora: (1) a cabeça (2 imagens por jogador) é feita na hora; (2) o corpo exato é desenhado enquanto houver tempo no
         quadro (orçamento em ms, não em quantidade); (3) sem tempo, usa a pose pronta mais próxima no ciclo da mesma
         passada/ação (as pernas continuam mexendo, fora de fase por 1 ou 2 poses); (4) sem nenhuma vizinha pronta,
         desenha mesmo assim: nunca mais aparece uma pose de outra coisa no lugar da corrida. */
      const base = p._key + '|' + R4 + '|', kT = p._keyH + '|' + R4 + '|t', kF = p._keyH + '|' + R4 + '|f';
      const mkT = () => figura(lk, T.kit, gk, T.gkColor, fr, R, null, 'cabTras'), mkF = () => figura(lk, T.kit, gk, T.gkColor, fr, R, null, 'cabFrente');
      let fUse = fr;
      if (!M.spr.has(base + fr)) {
        // vizinha a 1–2 poses: igual a olho nu, não gasta o orçamento (que fica para o pré-desenho cobrir o ciclo todo)
        const v2 = vizinha(base, fr), perto = v2 && M.vizD <= 2;
        if (perto || (v2 && !podeDesenhar())) fUse = v2;
        else if (!v2 && !podeDesenhar() && passouDoLimite() && p._lay && p._lay.R === R4) fUse = null;
      }
      let L0, P;
      if (fUse === null) { L0 = p._lay; P = L0.P; M.repete = (M.repete || 0) + 1 }   // só num quadro muito sobrecarregado
      else {
        if (fUse !== fr) M.vizinhas = (M.vizinhas || 0) + 1;
        P = poseDe(fUse);
        L0 = p._lay = { R: R4, P, fr: fUse, c: sprite(base + fUse, () => figura(lk, T.kit, gk, T.gkColor, fUse, R, null, 'corpo')), t: sprite(kT, mkT), f: sprite(kF, mkF) };
      }
      const c = L0.c, w = c.width * sc, h = c.height * sc, foot = h - figPe(R) * sc;
      // 15.1: voo do mergulho (o corpo sai do chão; a sombra fica) e giro para o lado certo NA TELA
      let giro = P.rot ? P.rot * p.dir : p.lean ? p.dir * p.lean : 0, sy = 1;   // carrinho e queda; corrida
      if (deitado(p) && p.mgS) {
        /* mergulho: de lado na tela (celular em pé) o corpo gira para o lado do pulo. Pulo para a câmera (tela deitada):
           o corpo "cai para frente da tela": achata e vira de cabeça para baixo, sem passar pela diagonal. Pulo para o
           fundo: sobe esticado e, deitado, fica mais curto (longe da câmera). */
        const th = giroMg(p), k = clamp(Math.abs(P.rot) / 1.08, 0, 1);
        if (Math.abs(th) > 2.4) { giro = 0; sy = Math.cos(k * Math.PI); if (Math.abs(sy) < .06) sy = sy < 0 ? -.06 : .06 }
        else if (Math.abs(th) < .7) { giro = th * k; sy = 1 - .5 * k }
        else giro = th * k;
        p._mgTh = th; p._mgK = k;
      } else p._mgTh = null;
      const vo = p.voo > 0 ? p.voo * M.s * .9 * (1 + 3.2 * (p._mgUp || 0)) : 0, yb = y - vo;
      g.save(); g.translate(x, yb);
      if (giro) g.rotate(giro);
      if (sy !== 1) g.scale(1, sy);
      // 15.1: onde ficam as mãos nesta pose (na tela), para a bola ficar nelas de verdade
      if ((M.ball.owner === p && p.gkMao) || (gk && deitado(p))) {
        const ux = u * sc * (p.dir < 0 ? -1 : 1) * (lk.wm || 1), uy = u * sc * (lk.hm || 1) * sy, gc = Math.cos(giro), gs = Math.sin(giro);
        const hip = quadrilY(P), cl = Math.cos(P.lean), sl = Math.sin(P.lean);
        const mao = k => {
          const [a, cot] = P.a[k], sx = k ? .3 : -.3, ex = sx + Math.sin(a) * BR1, ey = -OMB + Math.cos(a) * BR1, hx = ex + Math.sin(a + cot) * BR2, hy = ey + Math.cos(a + cot) * BR2;
          const qx = (hx * cl - hy * sl) * ux, qy = (hip + hx * sl + hy * cl) * uy;
          return [x + qx * gc - qy * gs, yb + qx * gs + qy * gc];
        };
        const m0 = mao(0), m1 = mao(1);
        p._mao = [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2]; p._mao0 = m0; p._maoR = u * sc * 1.8; p._maoF = M.fid;
      }
      const alfa = (p.stun > 0 ? .8 : 1) * (p.alfa == null ? 1 : p.alfa);
      if (alfa < 1) g.globalAlpha = alfa;
      if (p.dir < 0) g.scale(-1, 1);
      if (lk.hm) g.scale(lk.wm || 1, lk.hm);       // altura e peso do jogador da carreira
      // cabeça no referencial do tronco (quadril + inclinação)
      const hipY = quadrilY(P) * u * sc;
      const cab = img => { g.save(); g.translate(0, hipY); g.rotate(P.lean); g.drawImage(img, (u * .7 - cabX(R)) * sc, (-u * 16.2 - cabY(R)) * sc, img.width * sc, img.height * sc); g.restore() };
      cab(L0.t);
      g.drawImage(c, -w / 2, -foot, w, h);
      cab(L0.f);
      // número nas costas, desenhado por cima e sem espelhar (senão "17" viraria "71" correndo para a esquerda)
      const num = (p.ref && p.ref.num) || p.num;
      if (num && R >= 16 && !P.rot) {
        const np = numPos(P);
        const cor = gk ? '#111' : (T.kit.b === T.kit.a ? '#fff' : T.kit.b), nk = 'n|' + num + cor + (R | 0);
        let ni = M.spr.get(nk);
        if (!ni) {
          ni = document.createElement('canvas'); ni.width = Math.ceil(u * 9); ni.height = Math.ceil(u * 8);
          const q = ni.getContext('2d');
          q.font = `900 ${Math.round(u * 5.6)}px "Montserrat",system-ui,sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle';
          q.lineWidth = Math.max(1, u * .7); q.strokeStyle = 'rgba(0,0,0,.4)'; q.strokeText(num, ni.width / 2, ni.height / 2);
          q.fillStyle = cor; q.fillText(num, ni.width / 2, ni.height / 2);
          M.spr.set(nk, ni);
        }
        g.translate(np[0] * u * sc, np[1] * u * sc);
        if (p.dir < 0) g.scale(-1, 1);
        g.drawImage(ni, -ni.width * sc / 2, -ni.height * sc / 2, ni.width * sc, ni.height * sc);
      }
      g.restore();
    }
    // traves e rede em pé (a parte de trás fica atrás dos jogadores)
    function drawGols(g, frente) {
      if (frente) return;
      const s = M.s, up = s * .9 * GH;
      [0, 1].forEach(sd => {
        const gx = sd ? L : 0, bx = sd ? L + 2.2 : -2.2;
        const [ax, ay] = toS(gx, GY1), [cx, cy] = toS(gx, GY2), [abx, aby] = toS(bx, GY1), [cbx, cby] = toS(bx, GY2);
        if (Math.max(ax, abx) < -s * 4 || Math.min(ax, abx) > M.cv.width + s * 4) return;
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(1, s * .05); g.beginPath();
        for (let k = 0; k <= 6; k++) { const t = k / 6, x1 = ax + (cx - ax) * t, y1 = ay + (cy - ay) * t, x2 = abx + (cbx - abx) * t, y2 = aby + (cby - aby) * t; g.moveTo(x1, y1 - up); g.lineTo(x2, y2 - up * .55); g.lineTo(x2, y2) }
        for (let k = 1; k <= 4; k++) { const t = k / 5; g.moveTo(ax + (abx - ax) * t, ay - up + (up * .45) * t); g.lineTo(cx + (cbx - cx) * t, cy - up + (up * .45) * t) }
        g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, s * .2); g.lineCap = 'round'; g.beginPath();
        g.moveTo(ax, ay); g.lineTo(ax, ay - up); g.lineTo(cx, cy - up); g.lineTo(cx, cy);
        g.stroke(); g.lineCap = 'butt';
      });
    }
    function drawBola(g, dt) {
      const s = M.s, b = M.ball;
      // bola: rastro quando vai forte, giro proporcional à velocidade
      let [bx, by] = toS(b.x, b.y), lift = b.z * s * .9;
      const br = Math.max(3.5, s * .55), bv = hyp(b.vx, b.vy);
      /* 15.1: bola nas mãos de verdade. Antes ela ficava na altura da cintura, na frente do corpo, sem as mãos nela, e
         aparecia ali de uma vez. Agora o centro dela fica entre as luvas da pose do momento (agachando, no peito, no
         alto, deitado no mergulho, armando a reposição); ao agarrar, ela viaja até as luvas em 0,1 s; ao soltar, sai delas. */
      const dono = b.owner && b.owner.gkMao && b.owner._mao && b.owner._maoF === M.fid ? b.owner : null;
      if (dono) {
        let mx = dono._mao[0], my = dono._mao[1];
        if (b.maoDe && b.maoT != null) {
          const k = clamp((M.t - b.maoT) / .1, 0, 1), e = k * k * (3 - 2 * k);
          if (k < 1) { mx = b.maoDe[0] + (mx - b.maoDe[0]) * e; my = b.maoDe[1] + (my - b.maoDe[1]) * e } else b.maoDe = null;
        }
        const g0 = toS(dono.x, dono.y);
        M.maoUlt = { o: dono, dx: mx - bx, dy: (my) - (by - lift), t: M.t };
        bx = mx; by = g0[1]; lift = by - my;
      } else if (M.maoUlt && !b.owner && b.last === M.maoUlt.o && M.t - M.maoUlt.t < .25) {
        const k = 1 - (M.t - M.maoUlt.t) / .25, U = M.maoUlt;   // acabou de soltar: sai das mãos, sem pulo
        bx += U.dx * k; lift -= U.dy * k;
      } else if (b.owner) M.maoUlt = null;
      if (!b.owner) M.bolaTela = [bx, by - lift];
      const tr = M.trail || (M.trail = []);
      if (!b.owner && b.shot && bv > 15) { tr.push(bx, by - lift); if (tr.length > 10) tr.splice(0, 2) } else if (tr.length) tr.splice(0, 2);
      const tc = b.shot ? '253,224,71' : '255,255,255';
      for (let i = 0; i < tr.length; i += 2) { const k = (i + 2) / tr.length; g.fillStyle = `rgba(${tc},${k * .3})`; g.beginPath(); g.arc(tr[i], tr[i + 1], br * (.4 + k * .6), 0, 6.2832); g.fill() }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(bx + 1, by + 1, br * (1 + b.z * .05), br * .6, 0, 0, 7); g.fill();
      const bR = br * (1 + b.z * .04), byl = by - lift;
      /* 9.1: giro de verdade. A bola é uma esfera com 12 gomos escuros (pontas de um icosaedro).
         No chão ela rola: gira em torno do eixo deitado, perpendicular ao movimento, na medida
         da distância percorrida. No ar mantém o giro do chute, que vai diminuindo. Só os gomos
         virados para a câmera aparecem, achatados na borda. */
      const Q = M.bq || (M.bq = [1, 0, 0, 0, 1, 0, 0, 0, 1]);
      const vx = b.owner ? b.owner.vx : b.vx, vy = b.owner ? b.owner.vy : b.vy, vv = hyp(vx, vy);
      if (b.z < .08 && vv > .05) { M.bw = [-vy / vv, vx / vv, 0]; M.bwr = vv / (bR / s) }   // 10.0: rola na medida do tamanho desenhado: acompanha quem corre
      else M.bwr = (M.bwr || 0) * Math.max(0, 1 - dt * .6);                          // no ar
      const ang = Math.min(.62, (M.bwr || 0) * dt);   // limite por quadro (só chute forte chega nele) evita o efeito "roda de carroça"
      if (ang > 1e-4 && M.bw) {
        const [ax, ay, az] = M.bw, c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
        const R = [t * ax * ax + c, t * ax * ay - s * az, t * ax * az + s * ay, t * ax * ay + s * az, t * ay * ay + c, t * ay * az - s * ax, t * ax * az - s * ay, t * ay * az + s * ax, t * az * az + c];
        const n = new Array(9);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) n[i * 3 + j] = R[i * 3] * Q[j] + R[i * 3 + 1] * Q[3 + j] + R[i * 3 + 2] * Q[6 + j];
        for (let i = 0; i < 9; i++) Q[i] = n[i];
        // de tempos em tempos reortonormaliza (erros de arredondamento deformariam a bola)
        if (((M.bqn = (M.bqn || 0) + 1) & 127) === 0) {
          const c0 = [Q[0], Q[3], Q[6]], c1 = [Q[1], Q[4], Q[7]], n0 = Math.hypot(...c0) || 1; for (let i = 0; i < 3; i++) c0[i] /= n0;
          const dp = c0[0] * c1[0] + c0[1] * c1[1] + c0[2] * c1[2]; for (let i = 0; i < 3; i++) c1[i] -= dp * c0[i];
          const n1 = Math.hypot(...c1) || 1; for (let i = 0; i < 3; i++) c1[i] /= n1;
          const c2 = [c0[1] * c1[2] - c0[2] * c1[1], c0[2] * c1[0] - c0[0] * c1[2], c0[0] * c1[1] - c0[1] * c1[0]];
          for (let i = 0; i < 3; i++) { Q[i * 3] = c0[i]; Q[i * 3 + 1] = c1[i]; Q[i * 3 + 2] = c2[i] }
        }
      }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, byl, bR, 0, 7); g.fill();
      g.fillStyle = '#16181c';
      const cz = .64, cy2 = .77;   // direção da câmera (de cima e da frente)
      for (let k = 0; k < 12; k++) {
        const v = ICO[k], wx2 = Q[0] * v[0] + Q[1] * v[1] + Q[2] * v[2], wy = Q[3] * v[0] + Q[4] * v[1] + Q[5] * v[2], wz = Q[6] * v[0] + Q[7] * v[1] + Q[8] * v[2];
        const face = wy * cy2 + wz * cz;
        if (face < .05) continue;
        const sx = bx + wx2 * bR * .78, sy = byl + (wy * cz - wz * cy2) * bR * .78, rr = bR * .27;
        g.beginPath(); g.ellipse(sx, sy, rr * (.3 + .7 * face), rr * .95, Math.atan2(sy - byl, sx - bx), 0, 6.2832); g.fill();
      }
      g.strokeStyle = '#111'; g.lineWidth = Math.max(1, br * .2); g.beginPath(); g.arc(bx, byl, bR, 0, 7); g.stroke();
      // 15.1: a luva da frente por cima da bola (a de trás fica atrás dela): as mãos envolvem a bola
      if (dono && dono.role === 'GOL' && dono._mao0 && !b.maoDe) {
        const m = dono._mao0, rr = Math.min(dono._maoR, bR * .62);
        g.fillStyle = '#f8fafc'; g.strokeStyle = 'rgba(24,18,16,.55)'; g.lineWidth = Math.max(1, rr * .35);
        g.beginPath(); g.arc(m[0], m[1], rr, 0, 6.2832); g.fill(); g.stroke();
      }
    }
    // etiqueta de nome acima do jogador (fundo escuro, texto colorido)
    function tagNome(g, x, y, r, txt, cor, alfa) {
      g.save(); g.globalAlpha = clamp(alfa == null ? 1 : alfa * 1.6, 0, 1);
      g.font = `700 ${Math.round(Math.max(10, r * .9))}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const tw = g.measureText(txt).width, bh = Math.max(14, r * 1.2);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - tw / 2 - 4, y - bh, tw + 8, bh);
      g.fillStyle = cor; g.fillText(txt, x, y - bh / 2); g.restore();
    }
    // 10.3: quem saiu (caminhando para a lateral e sumindo) e a placa da substituição
    function desenhaSubs(g, dt, r) {
      const F = M.subFx, vt = M.vt || 0;
      if (F && F.length) {
        for (let i = F.length - 1; i >= 0; i--) {
          const q = F[i], a = vt - q.t0;
          // 11.1: quem sai vai andando (passada de caminhada)
          q.anim += dt * Math.max(1, Math.abs(q.vy)) / (PASSADA[2] * r / 10 / M.s) * 6.2832;
          const [x, y] = toS(q.x, q.y);
          drawJogador(g, q, x, y, r, 'r2:' + ((((q.anim / 6.2832 * NRA[2]) % NRA[2]) + NRA[2]) % NRA[2] | 0));
          tagNome(g, x, y - r * 4.1, r, '▼ ' + q.name.split(' ')[0], '#f87171', q.alfa);
        }
        M.needDraw = true;
      }
      const B = M.subBan;
      if (B) {
        const a = vt - B.t0, D = 2.3;
        if (a > D) { M.subBan = null; return }
        const w = M.cv.width, h = M.cv.height, fs = Math.round(Math.min(w, h) * .036);
        const ent = a < .3 ? easeBack(a / .3) : a > D - .3 ? (D - a) / .3 : 1;
        const t1 = '▲ ' + B.entra, t2 = '▼ ' + B.sai;
        g.save(); g.font = `800 ${fs}px "Montserrat",system-ui,sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left';
        const w1 = g.measureText(t1).width, w2 = g.measureText(t2).width, ic = fs * 1.6, pad = fs * .8, tw = ic + w1 + w2 + pad * 4;
        const x0 = w / 2 - tw / 2, y0 = -fs * 2.6 + (fs * 2.6 + h * .03) * clamp(ent, 0, 1.2), hh = fs * 2.1;
        g.globalAlpha = clamp(ent, 0, 1);
        g.fillStyle = 'rgba(10,12,14,.86)'; g.fillRect(x0, y0, tw, hh);
        g.fillStyle = B.cor; g.fillRect(x0, y0, fs * .35, hh);
        g.fillStyle = '#fde047'; g.textAlign = 'center'; g.fillText('⇄', x0 + pad + ic / 2, y0 + hh / 2);
        g.textAlign = 'left';
        g.fillStyle = '#4ade80'; g.fillText(t1, x0 + pad * 2 + ic, y0 + hh / 2);
        g.fillStyle = '#f87171'; g.fillText(t2, x0 + pad * 3 + ic + w1, y0 + hh / 2);
        g.restore();
        M.needDraw = true;
      }
    }
    // 11.0: faixas da entrada: nomes dos times (túnel), "♪ HINO" (cerimônia); entram com mola e somem na transição
    function faixaEntrada(g) {
      const F = M.entF, t = M.entFT || 0, w = M.cv.width, h = M.cv.height, fs = Math.round(Math.min(w, h) * .045);
      const ent = F === 'posicoes' ? Math.max(0, 1 - t / .4) : t < .35 ? easeBack(t / .35) : 1;
      if (ent <= 0) return;
      const A = M.teams[0], B = M.teams[1], t0 = A.name || 'Casa', t1 = B.name || 'Visitante';
      g.save(); g.font = `900 italic ${fs}px "Montserrat",system-ui,sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center';
      const wa = g.measureText(t0).width, wb = g.measureText(t1).width, vs = fs * 2.2, tw = wa + wb + vs + fs * 2, hh = fs * 1.9;
      const x0 = w / 2 - tw / 2, y0 = h * .14 - hh / 2;
      g.globalAlpha = clamp(ent, 0, 1); g.translate(w / 2, y0 + hh / 2); g.scale(clamp(ent, .01, 1.2), 1); g.translate(-w / 2, -(y0 + hh / 2));
      g.fillStyle = 'rgba(10,12,14,.82)'; g.fillRect(x0, y0, tw, hh);
      g.fillStyle = A.kit.a; g.fillRect(x0, y0, fs * .3, hh); g.fillStyle = B.kit.a; g.fillRect(x0 + tw - fs * .3, y0, fs * .3, hh);
      g.fillStyle = '#fff'; g.fillText(t0, x0 + fs + wa / 2, y0 + hh / 2); g.fillText(t1, x0 + tw - fs - wb / 2, y0 + hh / 2);
      g.fillStyle = '#fde047'; g.fillText('x', x0 + fs + wa + vs / 2, y0 + hh / 2);
      if (F !== 'tunel') {
        // faixa do hino logo abaixo, com notas subindo devagar
        const f2 = Math.round(fs * .8), txt = '♪  HINO  ♪', tw2 = g.measureText(txt).width * .8 + f2 * 3, y2 = y0 + hh + f2 * .5;
        g.font = `800 ${f2}px "Montserrat",system-ui,sans-serif`;
        g.fillStyle = 'rgba(10,12,14,.75)'; g.fillRect(w / 2 - tw2 / 2, y2, tw2, f2 * 1.7);
        g.fillStyle = '#fde047'; g.fillText(txt, w / 2, y2 + f2 * .85);
      }
      g.restore();
    }
    const easeBack = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2) };
    function draw(dt) {
      if (!M.cv) return;
      dt = dt || 0;
      layout();
      const g = M.ctx, s = M.s, b = M.ball;
      // 11.1: giro suave da câmera para a cobrança de falta/pênalti e de volta
      if (M.rotAlvo != null && M.zoomed) {
        let d = M.rotAlvo - (M.rot || 0); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        M.rot = Math.abs(d) < .003 ? M.rotAlvo : (M.rot || 0) + d * Math.min(1, dt * 3.2);
        if (!M.rotAlvo && !M.rot) M.rotAlvo = null;
        M.needDraw = true;
      } else if (!M.zoomed) M.rot = 0;
      camera(false);
      // tremida da câmera no gol
      const cx0 = M.camX, cy0 = M.camY;
      if (M.shake > 0) { M.shake -= dt; const a = Math.max(0, M.shake) * 1.6; M.camX += rnd(-a, a); M.camY += rnd(-a, a) }
      if (M.net && M.net.t > 0) M.net.t -= dt;
      drawBg(g);
      drawNet(g);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const r = Math.max(4.5 * (M.dpr || 1), s * (M.zoomed ? 1 : 1.3));
      const ps = M.sorted || (M.sorted = all().slice());
      ps.sort((a, c) => (M._n * a.x + M._c * a.y) - (M._n * c.x + M._c * c.y));   // de trás para a frente na tela
      const W0 = M.cv.width, H0 = M.cv.height, vis = p => { const [x, y] = toS(p.x, p.y); return x > -r * 3 && x < W0 + r * 3 && y > -r * 2 && y < H0 + r * 5 };
      drawGols(g, 0);
      // sombras no chão (um único desenho)
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath();
      ps.forEach(p => {
        const [x, y] = toS(p.x, p.y);
        g.moveTo(x + r * .8, y); g.ellipse(x, y, r * .8, r * .3, 0, 0, 6.2832);
        // 15.1: goleiro no mergulho: sombra comprida no chão, na direção do corpo (mostra que ele está deitado no ar/no chão)
        if (p._mgTh != null && deitado(p) && p._mgK > .2) {
          const Lc = r * 2.6 * p._mgK, ux = Math.sin(p._mgTh), uy = -Math.cos(p._mgTh) * M._ty, cx = x + ux * Lc / 2, cy = y + uy * Lc / 2, rl = hyp(ux * Lc, uy * Lc) / 2;
          g.moveTo(cx + rl, cy); g.ellipse(cx, cy, rl + r * .3, r * .32, Math.atan2(uy, ux), 0, 6.2832);
        }
      });
      g.fill();
      drawFx(g, 0, true);   // poeira fica embaixo dos jogadores (só desenha; atualiza no fim)
      const ctrl = M.human === 0 && M.state !== 'entrada' ? M.ctrl : null;   // 11.0: sem anel/nome na cerimônia
      if (ctrl) {
        // jogador controlado: anel no chão e seta apontando para onde ele corre
        // 10.0: a seta segue o analógico na hora (antes seguia para onde o corpo já estava virado)
        const I = M.input, im = hyp(I.x, I.y), cv2 = hyp(ctrl.vx, ctrl.vy);
        const dxw = im > .12 ? I.x / im : cv2 > .6 ? ctrl.vx / cv2 : ctrl.fx, dyw = im > .12 ? I.y / im : cv2 > .6 ? ctrl.vy / cv2 : ctrl.fy;
        const [x, y] = toS(ctrl.x, ctrl.y), ax = M._c * dxw - M._n * dyw, ay = (M._n * dxw + M._c * dyw) * M._ty, pulse = 1 + Math.sin((M.vt || 0) * 7) * .06;
        const sl = 1 + (I.sprint && im > .12 ? .25 : 0) + Math.min(im, 1) * .1;
        g.strokeStyle = '#fde047'; g.lineWidth = Math.max(2, r * .2);
        g.beginPath(); g.ellipse(x, y, r * 1.25 * pulse, r * .5 * pulse, 0, 0, 6.2832); g.stroke();
        const m = hyp(ax, ay) || 1, ux = ax / m, uy = ay / m;
        g.fillStyle = '#fde047'; g.beginPath();
        g.moveTo(x + ux * r * 2.1 * sl, y + uy * r * 1.2 * sl); g.lineTo(x + ux * r * 1.45 - uy * r * .45, y + uy * r * .8 + ux * r * .3); g.lineTo(x + ux * r * 1.45 + uy * r * .45, y + uy * r * .8 - ux * r * .3); g.fill();
      }
      // jogadores em pé (de trás para a frente); a bola entra na ordem certa de profundidade
      M.sprNovos = 0; M.sprT0 = agora(); M.fid = (M.fid || 0) + 1;
      /* 14.3: ms por quadro para desenhar bonecos novos = o tempo que sobra do quadro (meta de FPS menos o custo
         medido do resto do desenho). Usa 60% da folga: celular rápido até 6 ms (o cache enche em poucos segundos); lento, pelo menos 1,2. */
      { const per = 1000 / (M.cap || 60), livre = per * .8 - (M.baseW || 8), cut = M.state === 'entrada' || M.state === 'ko';
        // nos primeiros ~2,5 s (cache vazio: fundo da tela inicial abrindo, partida que pulou a entrada) pelo menos 2,5 ms
        const ini = (M.qDes = (M.qDes || 0) + 1) < 150;
        M.sprOrc = M.paused ? 2 : M.demo ? clamp(livre * .5, .8, 4) : cut ? clamp(livre * .8 + 2, 3, 10) : clamp(livre * .6, ini ? 2.5 : 1.2, 6); M.figQ0 = M.figMs || 0 }   // 15.0: fundo da tela inicial e cutscenes sem engasgar em celular lento
      const by0 = toS(b.x, b.y)[1];
      let bolaFeita = false;
      ps.forEach(p => {
        const v = hyp(p.vx, p.vy);
        // 13.2: passada a partir de 0,35 m/s (antes 0,9): quem se reposicionava devagar deslizava parado, "andando duro"
        p.corre = p.corre ? v > .18 : v > .35;
        // 10.0: a amplitude da passada cresce com a velocidade (trote → sprint) e a cadência sai do
        // comprimento da passada, para o pé de apoio andar junto com o chão (sem patinar)
        const ampAlvo = clamp(.3 + v * .09, .38, 1);   // 11.1: até ~2 m/s é caminhada
        p.amp = p.amp == null ? ampAlvo : p.amp + (ampAlvo - p.amp) * Math.min(1, dt * 5);
        // dois tipos de passada, com folga para não ficar trocando (cada troca usa outro jogo de quadros)
        // três passadas (caminhada < trote < sprint), com folga para não ficar trocando
        const aL = p.amL === 1 ? (p.amp < .76 ? 0 : 1) : p.amL === 2 ? (p.amp > .6 ? 0 : 2) : (p.amp > .9 ? 1 : p.amp < .52 ? 2 : 0);
        p.amL = aL;
        // 15.1: andando de costas (goleiro recuando de frente para a bola) as pernas giram ao contrário
        if (p.corre) p.anim += dt * v / (PASSADA[aL] * r / 10 / s * ((lookOf(p).hm) || 1)) * 6.2832 * (p.vx * p.fx + p.vy * p.fy < -.3 * v ? -1 : 1);
        const lv = p.corre && !(p.slide > 0) && !(p.stun > 0) ? Math.min(1, v / 8) * .14 : 0;
        p.lean = (p.lean || 0) + (lv - (p.lean || 0)) * Math.min(1, dt * 8);
        const [x, y0] = toS(p.x, p.y);
        const naMao = b.owner && b.owner.gkMao;   // 15.1: bola nas mãos: é desenhada logo depois de quem a segura (por cima do corpo)
        if (!bolaFeita && !naMao && !M.portrait && !M.rot && y0 > by0 + .5) { drawBola(g, dt); bolaFeita = true }
        if (!vis(p)) return;
        const festa = M.state === 'goal' && M.celeb === p.t.side, fph = festa ? Math.max(0, Math.sin(((M.vt || 0) * 1.5 + p.i * .37) * 6.2832)) : 0;
        const celebra = fph * r * .6;
        const fx = M._c * p.fx - M._n * p.fy;   // lado para onde ele olha na tela
        if (Math.abs(fx) > .2) p.dir = fx > 0 ? 1 : -1; else if (!p.dir) p.dir = p.t.side ? -1 : 1;
        // 9.3: quadro = pose. Ações (chute, passe, goleiro) são poses-chave interpoladas a cada quadro
        const fr = quadroDe(p, festa, fph);
        if (M.state === 'entrada' && p.entD != null) p.alfa = M.entF === 'escudos' ? 0 : clamp(((M.tunT || 0) - p.entD) / .35, 0, 1);
        const sEnt = p.subT0 != null ? (M.vt || 0) - p.subT0 : 9;
        if (sEnt < 1.8) {
          // anel verde pulsando no chão e o boneco dá um "pulinho" de entrada
          const k2 = 1 - sEnt / 1.8, pulse = 1 + Math.sin(sEnt * 9) * .08;
          g.strokeStyle = `rgba(74,222,128,${.85 * k2})`; g.lineWidth = Math.max(2, r * .22);
          g.beginPath(); g.ellipse(x, y0, r * 1.5 * pulse, r * .6 * pulse, 0, 0, 6.2832); g.stroke();
          const pop = sEnt < .45 ? 1 + Math.sin(sEnt / .45 * Math.PI) * .22 : 1;
          g.save(); g.translate(x, y0); g.scale(pop, pop); g.translate(-x, -y0);
          drawJogador(g, p, x, y0 - celebra, r, fr);
          g.restore();
          if (sEnt > .5) tagNome(g, x, y0 - r * 4.1, r, '▲ ' + p.name.split(' ')[0], '#4ade80', k2);   // depois que quem sai já se afastou
        } else { if (p.subT0 != null) p.subT0 = null; drawJogador(g, p, x, y0 - celebra, r, fr) }
        if (!bolaFeita && b.owner === p && p.gkMao && !M.portrait && !M.rot) { drawBola(g, dt); bolaFeita = true }
        if (M.state !== 'entrada' && (p === ctrl || (b.owner === p && r >= 7 && !(ctrl && hyp(ctrl.x - p.x, ctrl.y - p.y) < 4)))) {
          g.font = `700 ${Math.round(Math.max(10, r * .9))}px system-ui,sans-serif`;
          const nm = (p === ctrl && M.ask > 0 ? '✋ ' : '') + p.name.split(' ')[0], tw = g.measureText(nm).width, bh = Math.max(14, r * 1.2), ty = y0 - celebra - r * 4.1 - bh;
          g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x - tw / 2 - 4, ty, tw + 8, bh);
          g.fillStyle = p === ctrl ? '#fde047' : '#fff'; g.fillText(nm, x, ty + bh / 2);
        }
      });
      if (!bolaFeita) drawBola(g, dt);
      // nas cutscenes e na espera da saída de bola: até 3 ms por quadro (com a bola rolando, não: custaria FPS)
      // 14.3: pré-desenho em todo quadro (também no fundo da tela inicial e com a bola rolando), com o tempo que sobrou
      // do orçamento: nas cutscenes e na espera da saída até 8 ms, com a bola rolando no máximo ~1,5 ms
      aquecer((M.sprOrc || 3) - (agora() - M.sprT0));
      desenhaSubs(g, dt, r);
      drawGols(g, 1);
      // barra de força do chute
      if (ctrl && M.charge > 0) {
        const [cx, cy] = toS(ctrl.x, ctrl.y), bw = r * 3.4;
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx - bw / 2, cy + r * .9, bw, r * .55);
        g.fillStyle = M.charge > .9 ? '#ef4444' : M.charge > .6 ? '#facc15' : '#4ade80';
        g.fillRect(cx - bw / 2, cy + r * .9, bw * M.charge, r * .55);
      }
      M.camX = cx0; M.camY = cy0;
      if (M.clima === 'chuva' && !M.demo) chuva(g, dt);
      if (M.radar && (M.zoomed || M.human === 0) && !(M.state === 'sp' && M.sp && (M.sp.tipo === 'throw' || (M.sp.human && (M.sp.tipo === 'falta' || M.sp.tipo === 'penalti')))) && M.state !== 'entrada' && !M.rot) drawMini(g);
      if (M.treino && M.state === 'pen') desenhaPen(g);
      if (M.state === 'ko' && M.human === 0 && M.koSide === 0 && !M.demo && (!M.car || M.koK === M.car)) avisoSaida(g);
      if (M.state === 'entrada' && M.entF !== 'escudos') faixaEntrada(g);
      if (M.state === 'sp' && M.sp && M.sp.human && M.sp.pronto && M.sp.tipo === 'penalti') desenhaPen(g);
      if (M.linha && M.linha.length > 1) {
        // traço da falta: linha amarela com brilho e ponta de seta
        const P = M.linha, d = M.dpr || 1;
        g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 9 * d; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
        g.strokeStyle = '#fde047'; g.lineWidth = 5 * d; g.stroke();
        const [x1, y1] = P[P.length - 1], [x0, y0] = P[Math.max(0, P.length - 4)], a = Math.atan2(y1 - y0, x1 - x0);
        g.fillStyle = '#fde047'; g.beginPath(); g.moveTo(x1 + Math.cos(a) * 12 * d, y1 + Math.sin(a) * 12 * d); g.lineTo(x1 + Math.cos(a + 2.4) * 11 * d, y1 + Math.sin(a + 2.4) * 11 * d); g.lineTo(x1 + Math.cos(a - 2.4) * 11 * d, y1 + Math.sin(a - 2.4) * 11 * d); g.fill();
        g.restore();
      }
      if (M.state === 'sp' && M.sp && M.sp.human && M.sp.pronto && M.sp.tipo !== 'penalti') avisoSaida(g, M.sp.tipo === 'corner' ? 'PASSE: TOQUE CURTO · CHUTE: CRUZAR' : M.sp.tipo === 'falta' ? (M.linha ? 'SOLTE PARA CHUTAR' : 'DESENHE O CHUTE COM O DEDO · PASSE: TOQUE CURTO') : 'TOQUE PASSE PARA COBRAR O ' + (M.sp.tipo === 'throw' ? 'LATERAL' : 'TIRO DE META'), .2);
      drawFx(g, dt);
      const w = M.cv.width, h = M.cv.height;
      if (M.flashT > 0 && M.flash && !M.demo) {
        const big = M.flash === 'GOL!', age = (M.flashD || 2) - M.flashT;
        const sc = age < .3 ? Math.max(.01, easeBack(age / .3)) : 1;
        const fs = Math.min(w, h) * (big ? .13 : .09);
        g.save(); g.globalAlpha = Math.min(1, M.flashT * 2); g.translate(w / 2, h / 2); g.scale(sc, sc);
        g.font = `900 ${fs}px "Arial Black",Impact,system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = fs * .08; g.strokeStyle = '#000a'; g.strokeText(M.flash, 0, 0);
        const lg = g.createLinearGradient(0, -fs / 2, 0, fs / 2); lg.addColorStop(0, '#fff7a8'); lg.addColorStop(1, '#f59e0b');
        g.fillStyle = lg; g.fillText(M.flash, 0, 0); g.restore();
      }
      // aviso pequeno (defesa, trave)
      if (M.f2T > 0 && !M.demo) {
        M.f2T -= dt;
        const age = 1.1 - M.f2T, sc = age < .3 ? Math.max(.01, easeBack(age / .3)) : 1, fs = Math.min(w, h) * .075;
        g.save(); g.globalAlpha = Math.min(1, M.f2T * 3); g.translate(w / 2, h * .3 - age * fs * .4); g.scale(sc, sc);
        g.font = `900 ${fs}px "Arial Black",Impact,system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = fs * .1; g.strokeStyle = '#000b'; g.strokeText(M.f2, 0, 0); g.fillStyle = M.f2c || '#7dd3fc'; g.fillText(M.f2, 0, 0); g.restore();
      }
    }

    /* ---------- laço ---------- */
    let last = 0, acc = 0, endFired = false;
    function frame(ts) {
      if (M.dead) return;
      const dtR = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
      if (!M.paused) {
        acc += dtR * (M.state === 'entrada' ? 1 : M.speed); let n = 0;   // 11.0: entrada e substituição em tempo real
        while (acc >= DT && n < 60) { step(DT); acc -= DT; n++; if (M.ended) break }
        if (n >= 60) acc = 0;
      }
      M.vt = (M.vt || 0) + dtR;
      /* 10.1: resolução dinâmica. Mede o intervalo real entre quadros (ema) e o tempo de trabalho de cada quadro
         (work), descobre a taxa da tela (60, 90, 120 Hz) e mira nela, até 90 FPS. Se não alcança, a escala cai
         uns 14%; com folga por 3 s, sobe 8%. Acima de 55 FPS a escala não desce de 0,8 (não borra para buscar 120). */
      /* 11.2: animação adaptável (modo automático): mede o intervalo real entre quadros; abaixo de ~50 FPS por 2 s,
         passa a usar uma pose sim, outra não (~30 por segundo, mesmas imagens já guardadas, nada é redesenhado);
         com folga (acima de ~57 FPS) por 6 s, volta para 60. Assim as animações suaves nunca custam FPS. */
      if (M.animModo === 'auto' && !M.paused && dtR > 0 && M.state !== 'entrada') {
        M.emaA = (M.emaA || 1 / 60) + (dtR - (M.emaA || 1 / 60)) * .05;
        if (M.passo === 1 && M.emaA > 1 / 50) { if ((M.animT += dtR) > 2) { M.passo = 2; M.animT = 0 } }
        else if (M.passo === 2 && M.passoMin === 1 && M.emaA < 1 / 57) { if ((M.animT += dtR) > 6) { M.passo = 1; M.animT = 0 } }
        else M.animT = 0;
      }
      /* 12.2: meta fixa de 60 FPS. Em telas de 90/120 Hz o jogo desenha 60 quadros por segundo (a física já era
         a 60 Hz; desenhar mais só gastava bateria e derrubava a resolução). A escala dinâmica agora mira 60:
         abaixo de ~56 FPS por 1 s a resolução cai 12%; com folga por 3 s, sobe 6%. Se mesmo na menor resolução
         ainda não dá 60, desliga a vinheta (o escurecido das bordas), que é o desenho mais caro da tela. */
      if (M.amostras.length < 30 && dtR > 0) M.amostras.push(dtR);
      if (M.amostras.length >= 30) { const a = M.amostras.sort((x, y) => x - y); M.per = Math.max(1 / 144, Math.min(M.per, a[15])); M.amostras = [] }
      const per = 1 / M.cap;
      // pausado: desenha só quando algo mudou (economiza bateria no menu de pausa)
      let capOk = true;
      if (M.cap && M.per < per * .9) { M.dAcc += dtR; capOk = M.dAcc >= per - M.per * .5; if (capOk) M.dAcc = Math.min(per, M.dAcc - per) }
      if ((!M.paused && capOk) || M.needDraw) {
        M.needDraw = false; const w0 = global.performance ? performance.now() : 0;
        const dD = M.lastDraw ? Math.min(.1, (ts - M.lastDraw) / 1000) : dtR;
        draw(M.paused ? 0 : dD); M.lastDraw = ts;
        if (w0) { const dw = performance.now() - w0; M.work += (dw / 1000 - M.work) * .06; const sb = dw - ((M.figMs || 0) - (M.figQ0 || 0)); M.baseW = M.baseW == null ? sb : M.baseW + (sb - M.baseW) * .1 }   // 14.3: custo do quadro sem os bonecos novos
        /* 13.2: se a memória de imagens dos bonecos lota e eles começam a travar (repetir a pose), passa a usar
           uma pose sim, outra não: metade das imagens, e as pernas continuam mexendo. */
        if (!M.demo && M.state !== 'entrada') {
          M.memQ = (M.memQ || 0) + 1;
          if (M.memQ >= 120) {
            const taxa = ((M.repete || 0) - (M.repAnt || 0)) / M.memQ; M.repAnt = M.repete || 0; M.memQ = 0;
            if (taxa > .25 && M.passo === 1 && M.spr.size >= (M.sprCap || 300) * .9) { M.passo = 2; M.passoMin = 2; M.fila = null }
          }
        }
        if (M.autoQ && !M.paused && dD > 0 && M.state !== 'entrada') {
          M.emaD += (dD - M.emaD) * .06; M.ema = M.emaD; M.qT += dD;
          if (M.qT > 1) {
            M.qT = 0;
            const alvo = Math.max(per, M.per), minE = .55;
            if (M.emaD > alvo * 1.07 && M.esc > minE) { M.esc = Math.max(minE, M.esc * .88); M.pitch = null; M.vig = null; M.goodT = 0; M.lentoT = 0 }
            else if (M.emaD > alvo * 1.07 && M.vigOn) { if (++M.lentoT >= 2) { M.vigOn = false; M.vig = null } }
            else if (M.emaD < alvo * 1.02 && M.work < alvo * .5 && M.esc < 1) { if (++M.goodT >= 3) { M.esc = Math.min(1, M.esc * 1.06); M.pitch = null; M.vig = null; M.goodT = 0 } }
            else M.goodT = 0;
          }
        }
      }
      if (M.ended && !endFired) { endFired = true; if (o.onEnd) o.onEnd(result()) }
      M.raf = global.requestAnimationFrame(frame);
    }
    function result() { return { gm: M.score[0], go: M.score[1], scorers: M.scorers.slice(), cs: M.car ? Object.assign({}, M.cs) : null } }

    const api = {
      // 11.1: muda o nível da IA no meio da partida (vale dali em diante); nivelMin guarda o menor usado no jogo
      setNivel(n) { n = +n; if (!NIVEIS[n]) return; M.nivel = n; M.nivelMin = Math.min(M.nivelMin, n); M.teams[1].nv = NIVEIS[n] },
      nivel: () => M.nivel, nivelMin: () => M.nivelMin,
      // 11.1: linha da cobrança de falta (pixels do canvas): prévia enquanto arrasta e o traço final ao soltar
      linhaPrevia(pts) { M.linha = pts && pts.length ? pts : null; M.needDraw = true },
      linhaChute(pts) { M.linha = null; M.linhaFim = pts },
      desenhaFalta: () => !!(M.state === 'sp' && M.sp && M.sp.human && M.sp.tipo === 'falta' && M.sp.pronto),
      // depuração/testes: força uma falta do jogador i do lado a sobre o jogador j do outro lado, em (x, y)
      _falta(a, i, j, x, y) { const A = M.teams[a].players[i], V = M.teams[1 - a].players[j]; if (!A || !V) return; M.state = 'play'; V.x = x; V.y = y; falta(A, V) },
      pularEntrada() { if (M.state === 'entrada') { entradaFim(); M.needDraw = true } },
      emEntrada: () => M.state === 'entrada',
      faseEntrada: () => M.state === 'entrada' ? M.entF : null,
      M, start() { kickoff(0); if (M.cv && !M.demo && !M.treino && o.entrada !== false) entradaInicia(); emit({ type: 'start' }); if (M.cv) M.raf = global.requestAnimationFrame(frame); return api },
      setSpeed(k) { M.speed = k },
      setRadar(v) { M.radar = !!v; M.needDraw = true },
      setAnim(v) { M.animModo = v || 'auto'; M.passo = v === 'leve' ? 2 : v === 'suave' ? 1 : M.passoMin; M.animT = 0 },
      animPasso: () => M.passo,
      setCamera(v) { M.camJog = v === 'jogador' },
      setRitmo(k) { k = k || 1; const r = k / M.rit; all().forEach(p => { p.st.spd *= r }); M.rit = k },
      kickoffWaiting: () => M.state === 'ko', pause(v) { M.paused = v; M.needDraw = true; if (v && M.human === 0) clearInput(false) }, isPaused: () => M.paused,
      setMaxDpr(v, auto, orc) { M.maxDpr = v || 2; M.autoQ = !!auto; M.dynDpr = 9; M.esc = 1; if (orc) M.orc = orc; M.pitch = null; M.vig = null; M.needDraw = true },
      // 10.1: pausa o laço inteiro (partida de fundo da tela inicial fora de vista) e retoma de onde parou
      dormir(v) { if (v) { if (!M.dorme) { M.dorme = true; global.cancelAnimationFrame(M.raf) } } else if (M.dorme && !M.dead) { M.dorme = false; last = 0; M.needDraw = true; M.raf = global.requestAnimationFrame(frame) } },
      resolucao: () => ({ dpr: M.dpr, esc: M.esc, orc: M.orc, hz: Math.round(1 / M.per), ema: M.ema, work: M.work }),
      quality: () => Math.min(M.maxDpr, M.dynDpr, global.devicePixelRatio || 1),
      setTactic(side, t, extra) { if (TAC[t]) M.teams[side].tac = t; M.teams[side].tacX = extra || M.teams[side].tacX || null },
      quadroDe: p => quadroDe(p, false, 0),
      // 11.1: a troca entra na fila e é feita na próxima parada (ver fazTrocas); pedir de novo a mesma posição substitui o pedido
      sub(side, i, p) { if (!M.teams[side].players[i]) return; M.subQ = M.subQ.filter(x => !(x.side === side && x.i === i)); M.subQ.push({ side, i, p }); M.needDraw = true },
      cancelaSub(side, i) { const n = M.subQ.length; M.subQ = M.subQ.filter(x => !(x.side === side && x.i === i)); return M.subQ.length < n },
      subPendentes: side => M.subQ.filter(x => side == null || x.side === side).map(x => ({ i: x.i, entra: x.p.name, sai: M.teams[x.side].players[x.i].name })),
      pular() { if (M.state === 'entrada') entradaFim(); M.needDraw = true },
      emTroca: () => false,
      setHuman(v) { M.human = v ? 0 : -1; if (!v) M.ctrl = null },
      input: M.input, dir: (jx, jy) => M.dirFromScreen(jx, jy),
      score: () => M.score.slice(), treino: () => M.tr ? Object.assign({}, M.tr) : null, carStats: () => M.car ? Object.assign({}, M.cs) : null, asking: () => M.ask > 0, clock() { const s = Math.round(M.t / M.dur * 5400); return String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') },
      minute, ended: () => M.ended,
      step: () => step(DT),
      // simula o restante em pedaços de ~12 ms, devolvendo a tela entre eles (antes travava o celular por segundos)
      skipAsync(done, prog) {
        if (M.skipping) return;
        M.skipping = true; M.fast = true; M.paused = true; M.f2T = 0; FX.length = 0;
        const now = () => (global.performance ? global.performance.now() : Date.now());
        const tick = () => {
          if (M.dead) return;
          const t0 = now(); let n = 0;
          while (!M.ended && n < 200000) { step(DT); n++; if ((n & 31) === 0 && now() - t0 > 16) break }
          if (prog) try { prog(Math.min(1, M.t / M.dur)) } catch (e) { }
          if (M.ended) { M.fast = false; M.skipping = false; FX.length = 0; M.needDraw = true; if (ch) ch.port1.onmessage = null; if (done) done() }
          else next();
        };
        // canal de mensagens devolve a vez ao navegador sem a espera mínima de 4 ms do setTimeout
        const ch = global.MessageChannel ? new global.MessageChannel() : null;
        let k = 0;
        const next = () => { if (ch && (++k % 3)) ch.port2.postMessage(0); else setTimeout(tick, 0) };
        if (ch) ch.port1.onmessage = tick;
        tick();
      },
      skipping: () => !!M.skipping,
      skip() {   // simula o restante sem desenhar
        M.fast = true; let n = 0; while (!M.ended && n++ < 200000) step(DT); M.fast = false; FX.length = 0;
        if (M.cv) draw();
      },
      destroy() { M.dead = true; global.cancelAnimationFrame(M.raf); if (M.ro) try { M.ro.disconnect() } catch (e) { } M.spr.clear() },
      resize() { M.pitch = null; M.vig = null; M.rect = null; M.needDraw = true }
    };
    return api;
  }
  global.Campo = { NIVEIS, create, orcPadrao, TAC, NR, NRA, PASSADA, ACAO, figura: (lk, kit, fr, R) => figura(lk, kit, false, null, fr, R, lk.num), pose: poseDe };
})(typeof window !== 'undefined' ? window : globalThis);
