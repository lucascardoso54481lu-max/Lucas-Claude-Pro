'use strict';
/* =====================================================================
 * dados.js — tabelas do jogo (mexa aqui para balancear):
 * raridades, limites em campo, animes, traits (Máquina de Traits),
 * comidas, poções, summon, inimigos, ondas, fases, Legend Stage,
 * missões e loja.
 * ===================================================================== */
(function (AWL) {
  // ordem = força. mult = multiplicador dos atributos base. limite = cópias em campo.
  // chance = chance no Summon (Secreto NÃO sai no Summon: só no Legend Stage).
  AWL.RARIDADES = {
    comum:    { nome: 'Comum',    cor: '#9aa0a6', ordem: 0, limite: 5, xpFuse: 300,   chance: 50 },
    raro:     { nome: 'Raro',     cor: '#3d8bff', ordem: 1, limite: 5, xpFuse: 1000,  chance: 30 },
    epico:    { nome: 'Épico',    cor: '#b45cff', ordem: 2, limite: 4, xpFuse: 3000,  chance: 15 },
    lendario: { nome: 'Lendário', cor: '#ffc93c', ordem: 3, limite: 3, xpFuse: 9000,  chance: 4 },
    mitico:   { nome: 'Mítico',   cor: 'arco',    ordem: 4, limite: 3, xpFuse: 25000, chance: 1 },
    secreto:  { nome: 'Secreto',  cor: '#000000', ordem: 5, limite: 1, xpFuse: 60000, chance: 0 },
    // WARLORD: acima de tudo (hoje só o Sung Jin-Woo evoluído pela Orbe do Monarca)
    warlord:  { nome: 'Warlord',  cor: '#5b3df0', ordem: 6, limite: 1, xpFuse: 150000, chance: 0 },
  };
  AWL.ORDEM_RARIDADE = ['comum', 'raro', 'epico', 'lendario', 'mitico', 'secreto', 'warlord'];
  AWL.corRaridade = (r, t = performance.now()) =>
    r === 'mitico' ? `hsl(${(t / 6) % 360},100%,62%)` : r === 'secreto' ? '#c03cff'
      : r === 'warlord' ? `hsl(${255 + Math.sin(t / 300) * 12},90%,${62 + Math.sin(t / 180) * 8}%)` : AWL.RARIDADES[r].cor;

  AWL.ANIMES = {
    naruto:   { nome: 'Naruto',        cor: '#ff8a1f' },
    onepiece: { nome: 'One Piece',     cor: '#e8332a' },
    bleach:   { nome: 'Bleach',        cor: '#9e9e9e' },
    dbz:      { nome: 'Dragon Ball Z', cor: '#ff9f1a' },
    sololeveling: { nome: 'Solo Leveling', cor: '#7c4dff' },
    jojo:     { nome: "JoJo's Bizarre Adventure", cor: '#d0408a' },
    hxh:      { nome: 'Hunter x Hunter', cor: '#2e9e4a' },
    nanatsu:  { nome: 'Nanatsu no Taizai', cor: '#c62838' },
    rezero:   { nome: 'Re:Zero', cor: '#7e57c2' },
    tempo:    { nome: 'Linhas do Tempo', cor: '#ff3df0' }, // a Sombra
  };

  AWL.AOE = {
    circulo: { nome: 'Círculo', icone: '◯', desc: 'acerta todos num raio' },
    cone:    { nome: 'Cone',    icone: '◥', desc: 'leque à frente' },
    reta:    { nome: 'Reta',    icone: '━', desc: 'linha que atravessa' },
    full:    { nome: 'Full AoE', icone: '✸', desc: 'o mapa inteiro' },
  };

  /* tipos de unidade:
   *  terrestre: fica no chão (fora do caminho e dos obstáculos) e só acerta inimigos do chão (costuma ter dano alto e SPA alto)
   *  aereo:     fica nas COLINAS e acerta voadores e inimigos do chão
   *  hibrido:   fica no chão como o terrestre e acerta tudo
   * inimigos voadores só morrem para aéreos e híbridos. */
  AWL.TIPOS_UNIDADE = {
    terrestre: { nome: 'Terrestre', icone: '▲', desc: 'fica no chão (fora de obstáculos) • só acerta inimigos do chão' },
    aereo:     { nome: 'Aéreo',     icone: '✈', desc: 'pode ficar sobre obstáculos e água • acerta voadores e chão' },
    hibrido:   { nome: 'Híbrido',   icone: '◆', desc: 'fica no chão (fora de obstáculos) • acerta voadores e chão' },
  };
  AWL.acertaAr = (tipo) => tipo === 'aereo' || tipo === 'hibrido';

  /* ---------------- títulos (perfil) ----------------
   * caem nas vitórias do Legend Stage (um por mundo); só um fica equipado.
   * efeito: renda (farms), custo (desconto de TODAS as unidades, farms também), dano, alcance, vel, especial */
  AWL.TITULOS = {
    rei_piratas: { nome: 'Rei dos Piratas',     fase: 'onepiece', desc: 'Farms +30% de ¥ • todas as unidades custam 20% menos', efeito: { renda: 0.30, custo: 0.20 } },
    hokage:      { nome: 'Hokage',              fase: 'naruto',   desc: '+15% de dano em todas as unidades',                   efeito: { dano: 0.15 } },
    capitao:     { nome: 'Capitão do Gotei 13', fase: 'bleach',   desc: '+10% de alcance • especiais recarregam 20% mais rápido', efeito: { alcance: 0.10, especial: 0.20 } },
    saiyajin:    { nome: 'Saiyajin Lendário',   fase: 'dbz',      desc: '+15% de velocidade de ataque • +5% de dano',          efeito: { vel: 0.15, dano: 0.05 } },
    cacador_s:   { nome: 'Caçador Rank S',      fase: 'sololeveling', desc: '+10% de dano • +10% de alcance',                 efeito: { dano: 0.10, alcance: 0.10 } },
    portador:    { nome: 'Portador da Flecha',  fase: 'jojo',     desc: '+12% de dano • especiais recarregam 10% mais rápido', efeito: { dano: 0.12, especial: 0.10 } },
    estrela_tripla: { nome: 'Hunter Estrela Tripla', fase: 'hxh', desc: '+10% de dano • +10% de velocidade de ataque • farms +10% de ¥', efeito: { dano: 0.10, vel: 0.10, renda: 0.10 } },
    pecado_capital: { nome: 'Pecado Capital', fase: 'nanatsu', desc: '+12% de dano • +8% de alcance • especiais recarregam 10% mais rápido', efeito: { dano: 0.12, alcance: 0.08, especial: 0.10 } },
    cavaleiro_real: { nome: 'Cavaleiro da Seleção Real', fase: 'rezero', desc: '+12% de dano • +8% de velocidade de ataque • especiais recarregam 8% mais rápido', efeito: { dano: 0.12, vel: 0.08, especial: 0.08 } },
  };
  // SECRETOS do Legend Stage: cada mapa dropa o seu (não saem no Summon). Atos 1–4: 1% • Ato 5: 3%
  AWL.SECRETOS_LEGEND = { naruto: 'kaguya', onepiece: 'kaido', bleach: 'yamamoto', dbz: 'janemba', sololeveling: 'thomas_andre', jojo: 'kira', hxh: 'meruem', nanatsu: 'zeldris', rezero: 'petelgeuse' };
  AWL.LEGEND_ATOS = 3;                          // Legend Stage: 3 atos por mapa
  AWL.LEGEND_ONDAS = [15, 20, 25];               // waves de cada ato do Legend
  AWL.CHANCE_SECRETO_LEGEND = [0.01, 0.01, 0.03]; // Atos 1 e 2: 1% • Ato 3 (chefe): 3%
  AWL.REI = { porAbate: 0.004, max: 150 }; // FORÇA DO REI (Meruem): +0,4% de dano por abate (chefe vale 10), até +60%
  AWL.PITY_LEGEND = 60; // Secreto do mapa garantido na 60ª vitória no Legend daquele mapa sem ele (conta do zero desde a 2.8)
  /** waves de uma partida: Legend atos 1–4 têm 20, o Ato 5 do Legend tem 30 */
  AWL.ondasDe = (legend, ai, raid) => (legend ? AWL.LEGEND_ONDAS[ai] || AWL.PARTIDA.ondasLegend : raid ? AWL.PARTIDA.ondas : AWL.PARTIDA.ondasHistoria); // História/Challenge: 15 • Raid normal: 20 (a Raid usa legend no ato 4: 30 waves)
  AWL.atoFinal = (legend, ai, raid) => (legend && !raid ? ai === AWL.LEGEND_ATOS - 1 : ai === 4);
  /** mapa de um ato: mundos com 2 mapas = [atos 1-3, atos 4-5] (Legend: atos 1-2, ato 3);
   *  mundos com 3 mapas = [atos 1-2, atos 3-4, ato 5] (Legend: um mapa por ato) */
  AWL.mapaDe = (f, ai, legend) => { const m = f.mapas; if (m.length >= 3) return legend ? m[Math.min(2, ai)] : m[ai < 2 ? 0 : ai < 4 ? 1 : 2]; return m[(legend ? ai >= AWL.LEGEND_ATOS - 1 : ai >= 3) ? 1 : 0]; };
  AWL.CHANCE_TITULO = 0.3;   // por vitória no Legend Stage daquele mundo, se ainda não tiver

  // Nível
  AWL.NIVEL_MAX = 60;
  AWL.xpParaSubir = (nv) => Math.round(120 + nv * nv * 9);
  AWL.bonusNivel = (nv) => 1 + (nv - 1) * 0.035;        // dano: LV60 ≈ ×3,07

  /* ---------------- traits (Máquina de Traits) ----------------
   * efeito: dano, alcance, vel (velocidade de ataque), renda (farms), custo (desconto), especial (recarga). */
  AWL.TRAITS = {
    treinado:    { nome: 'Treinado',    raridade: 'comum',    chance: 33,  desc: '+5% de dano',                         efeito: { dano: 0.05 } },
    forca_bruta: { nome: 'Força Bruta', raridade: 'raro',     chance: 14,  desc: '+10% de dano',                        efeito: { dano: 0.10 } },
    alcance:     { nome: 'Alcance',     raridade: 'raro',     chance: 13,  desc: '+15% de alcance',                     efeito: { alcance: 0.15 } },
    relampago:   { nome: 'Relâmpago',   raridade: 'epico',    chance: 11,  desc: '+15% de velocidade de ataque',        efeito: { vel: 0.15 } },
    investidor:  { nome: 'Investidor',  raridade: 'epico',    chance: 9,   desc: 'Farm: +25% de ¥ • Unidade: custa 12% menos', efeito: { renda: 0.25, custo: 0.12 } },
    ki_infinito: { nome: 'Ki Infinito', raridade: 'lendario', chance: 8.5, desc: 'Especial recarrega 35% mais rápido',  efeito: { especial: 0.35 } },
    olho_aguia:  { nome: 'Olho de Águia', raridade: 'lendario', chance: 4, desc: '+35% de alcance e +10% de dano',      efeito: { alcance: 0.35, dano: 0.10 } },
    berserker:   { nome: 'Berserker',   raridade: 'lendario', chance: 4,   desc: '+25% de dano e +10% de velocidade',   efeito: { dano: 0.25, vel: 0.10 } },
    lenda_viva:  { nome: 'Lenda Viva',  raridade: 'mitico',   chance: 1.5, desc: '+15% em tudo (dano, alcance, velocidade, especial)', efeito: { dano: 0.15, alcance: 0.15, vel: 0.15, especial: 0.15, renda: 0.15 } },
    imperador:   { nome: 'Imperador',   raridade: 'mitico',   chance: 0.8, desc: '+40% de dano e +20% de alcance',      efeito: { dano: 0.40, alcance: 0.20 } },
    tempestade:  { nome: 'Tempestade',  raridade: 'mitico',   chance: 0.8, desc: '+35% de velocidade, especial 25% mais rápido e +15% de dano', efeito: { vel: 0.35, especial: 0.25, dano: 0.15 } },
    midas:       { nome: 'Toque de Midas', raridade: 'mitico', chance: 0.7, desc: 'Farm: +60% de ¥ • Unidade: custa 20% menos e +10% de dano', efeito: { renda: 0.60, custo: 0.20, dano: 0.10 } },
    // SECRETA: +100% de dano, metade do tempo entre ataques (SPA) e o dobro do alcance (gradiente arco-íris como os míticos)
    heroi_tempo: { nome: 'Herói do Tempo', raridade: 'secreto', classe: 't-secreto t-heroi', chance: 0.1, desc: '+100% de dano, SPA pela metade, alcance x2 • só 1 em campo', efeito: { dano: 1.0, vel: 1.0, alcance: 1.0 } },
  };

  AWL.clsTrait = (t) => (t && (t.classe || 't-' + t.raridade)) || '';

  /* ---------------- AURAS NATURAIS ----------------
   * só personagens que emanam aura no anime. desde = nível de upgrade na partida em que ela acende
   * (a forma ascendida ★ sempre tem, mais forte); soEvo = só na forma ★. tipo: chama, raio, fogo, vapor, escura. */
  AWL.AURAS = {
    broly:   { cores: ['#39ff6a', '#b6ff9e', '#0ac24a'], tipo: 'chama', desde: 0 },
    vegetto: { cores: ['#40c4ff', '#b3ecff', '#1e88e5'], tipo: 'chama', desde: 0 },
    goku:    { cores: ['#ffd54f', '#fff5b0', '#ffb300'], tipo: 'chama', desde: 2 },
    vegeta:  { cores: ['#ffd54f', '#fff5b0', '#ffb300'], tipo: 'chama', desde: 2 },
    trunks:  { cores: ['#ffd54f', '#fff5b0', '#ffb300'], tipo: 'chama', desde: 2 },
    gohan:   { cores: ['#ffd54f', '#fff5b0', '#80d8ff'], tipo: 'raio', desde: 2 },
    naruto:  { cores: ['#ff9100', '#ffd180', '#ff3d00'], tipo: 'chama', desde: 3 },
    sasuke:  { cores: ['#9c4dff', '#d1b3ff', '#4a148c'], tipo: 'chama', desde: 3 },
    madara:  { cores: ['#5c6bff', '#b3baff', '#9c4dff'], tipo: 'chama', desde: 3 },
    ichigo:  { cores: ['#1a0a10', '#ff1744', '#3a0a14'], tipo: 'escura', desde: 2 },
    aizen:   { cores: ['#9c4dff', '#e1bee7', '#5e35b1'], tipo: 'chama', desde: 0, soEvo: true },
    yamamoto:{ cores: ['#ff6d00', '#ffd180', '#ff1744'], tipo: 'fogo', desde: 0 },
    ace:     { cores: ['#ff6d00', '#ffd180', '#ff1744'], tipo: 'fogo', desde: 2 },
    luffy:   { cores: ['#ffffff', '#ffcdd2', '#ff8a80'], tipo: 'vapor', desde: 2 },
    killua:  { cores: ['#40c4ff', '#e0f7ff', '#2979ff'], tipo: 'raio', desde: 2 },
    meruem:  { cores: ['#9c4dff', '#c6ff00', '#4a148c'], tipo: 'chama', desde: 0, soEvo: true },
    meliodas:{ cores: ['#1a0a10', '#5a1a2a', '#000000'], tipo: 'escura', desde: 0, soEvo: true },  // Modo Assalto: trevas
    escanor: { cores: ['#ffb300', '#fff3b0', '#ff6d00'], tipo: 'fogo', desde: 3 },                  // o orgulho do sol
    zeldris: { cores: ['#1a0a10', '#b71c1c', '#3a0a14'], tipo: 'escura', desde: 2 },
    estarossa:{ cores: ['#2a1a4a', '#d1b3ff', '#120a2a'], tipo: 'escura', desde: 2 },
    gilthunder:{ cores: ['#7c9bff', '#e8eeff', '#3d5afe'], tipo: 'raio', desde: 3 },
    emilia:  { cores: ['#b3e5fc', '#ffffff', '#4fc3f7'], tipo: 'vapor', desde: 2 },                 // o frio do espírito
    rem:     { cores: ['#80d8ff', '#ffffff', '#1e88e5'], tipo: 'raio', desde: 0, soEvo: true },     // o chifre de oni
    reinhard:{ cores: ['#ffd54f', '#ffffff', '#ff8a65'], tipo: 'fogo', desde: 2 },                  // proteção da fênix
    petelgeuse:{ cores: ['#2a1a3a', '#9c27b0', '#120a1a'], tipo: 'escura', desde: 0 },
  };

  /* ---------------- estrelas (moeda de evolução) + Máquina de Craft ----------------
   * amarela é a básica (vira qualquer outra); azul, vermelha e rosa são as raras. */
  AWL.ESTRELAS = {
    amarela:  { nome: 'Estrela Amarela',  cor: '#ffd54f', escura: '#c49000' },
    azul:     { nome: 'Estrela Azul',     cor: '#4dd0ff', escura: '#0288d1' },
    vermelha: { nome: 'Estrela Vermelha', cor: '#ff5252', escura: '#b71c1c' },
    rosa:     { nome: 'Estrela Rosa',     cor: '#ff8fd0', escura: '#c2185b' },
  };
  AWL.CORES_ESTRELA = ['azul', 'vermelha', 'rosa'];
  /* ---------- CHALLENGE ----------
   * comum: a cada 15 min (fase aleatória já concluída, 1 modificador)
   * diário: ato 5 + 1 modificador • semanal: ato 5 + 2 modificadores. 1 vitória por reset. */
  AWL.MODIFICADORES = {
    blindados: { nome: 'Blindados', ic: '🛡️', desc: 'Inimigos com +20% de vida', mods: { vida: 1.2 } },
    velozes:   { nome: 'Velozes',   ic: '💨', desc: 'Inimigos 12% mais rápidos', mods: { vel: 1.12 } },
    pobreza:   { nome: 'Pobreza',   ic: '💸', desc: '-20% de ¥ por inimigo derrotado', mods: { yen: 0.8 } },
    miopia:    { nome: 'Miopia',    ic: '👓', desc: 'Unidades com -10% de alcance', mods: { alcance: 0.9 } },
    cansaco:   { nome: 'Cansaço',   ic: '😮‍💨', desc: 'Especiais recarregam 30% mais devagar', mods: { espRecarga: 1.3 } },
  };
  AWL.DESAFIOS = {
    comum:   { nome: 'Challenge',          cor: '#ffd54f', mods: 1, ato: null, estrelas: { amarela: 6, coloridas: 2, minCada: 0 } },
    diario:  { nome: 'Challenge Diário',   cor: '#4dd0ff', mods: 1, ato: 4,    estrelas: { amarela: 30, coloridas: 6, minCada: 2 } },
    semanal: { nome: 'Challenge Semanal',  cor: '#ff6fd8', mods: 2, ato: 4,    estrelas: { amarela: 100, coloridas: 20, minCada: 5 } },
  };
  /* ---------- RAID: GATE DO MONARCA ----------
   * libera ao concluir o Gate de Jeju. Chefe final: Sung Jin-Woo. Única fonte do Sung (quanto mais difícil, maior a chance). */
  AWL.RAID = {
    nome: 'Gate do Monarca', fase: 'sololeveling', drop: 'sung_jinwoo',
    chefes: ['igris', 'tank', 'baran', 'beru', 'tusk'], final: 'sung_jinwoo',
    atos: [
      { nome: 'Portal Vermelho',   mapa: 'gate_a', legend: false, mods: { vida: 1.15 },            chance: 0.01, ouro: 3000,  gemas: 80,  estrelas: { amarela: 8,  coloridas: 2, minCada: 0 } },
      { nome: 'Castelo do Demônio', mapa: 'gate_b', legend: false, mods: { vida: 1.6, vel: 1.1 },   chance: 0.05, ouro: 6000,  gemas: 150, estrelas: { amarela: 15, coloridas: 4, minCada: 1 } },
      { nome: 'Trono do Monarca',  mapa: 'gate_b', legend: true,  mods: {},                         chance: 0.15, ouro: 12000, gemas: 300, estrelas: { amarela: 25, coloridas: 8, minCada: 2 } },
    ],
  };
  /* ---------- PORTAIS (modo permanente) ----------
   * itens que caem nas vitórias (mais no Reino de Britannia). Cada portal sai com um MAPA aleatório (de qualquer mundo),
   * MALDIÇÕES (os modificadores do Challenge) e uma BÊNÇÃO. Abrir gasta o portal. Os chefes são os Mandamentos e o último
   * é o Estarossa, que pode se juntar a você (garantido na pity). Vencer pode dar um portal do tipo de cima. */
  AWL.PORTAIS = {
    nome: 'Portais', fase: 'nanatsu', chefes: ['galand', 'fraudrin', 'derieri', 'zeldris'], final: 'estarossa', drop: 'estarossa',
    max: 40, pity: 60, loja: 250, ordem: ['comum', 'raro', 'lendario'],
    tiers: {
      comum:    { nome: 'Portal Comum',    cor: '#7ec8ff', maldicoes: 1, ai: 2, legend: false, gemas: 70,  ouro: 3000,  tokens: 3,  estrelas: { amarela: 5,  coloridas: 1, minCada: 0 }, sobe: 0.22, chance: 0 },
      raro:     { nome: 'Portal Raro',     cor: '#b45cff', maldicoes: 2, ai: 4, legend: false, gemas: 150, ouro: 6000,  tokens: 6,  estrelas: { amarela: 10, coloridas: 3, minCada: 0 }, sobe: 0.15, chance: 0.02 },
      lendario: { nome: 'Portal Lendário', cor: '#ffb300', maldicoes: 3, ai: 2, legend: true,  gemas: 320, ouro: 12000, tokens: 12, estrelas: { amarela: 20, coloridas: 6, minCada: 1 }, sobe: 0, chance: 0.06 },
    },
    bencaos: {
      riqueza:  { nome: 'Riqueza',  ic: '💰', desc: '+30% de ¥ por inimigo',               mods: { yen: 1.3 } },
      visao:    { nome: 'Visão',    ic: '🔭', desc: 'Unidades com +10% de alcance',         mods: { alcance: 1.1 } },
      foco:     { nome: 'Foco',     ic: '⚡', desc: 'Especiais recarregam 20% mais rápido', mods: { espRecarga: 0.8 } },
      fraqueza: { nome: 'Fraqueza', ic: '🩸', desc: 'Inimigos com -15% de vida',            mods: { vida: 0.85 } },
    },
    // chance de cair um portal numa vitória: no Reino de Britannia (história / Legend) e em qualquer outro mundo
    queda: { historia: 0.35, legend: 0.6, legendRaro: 0.15, outros: 0.08 },
    primeira: { comum: 3, raro: 1 }, // presente ao concluir o Reino de Britannia pela 1ª vez
  };
  /* ---------- ORBE DO MONARCA ----------
   * aparece ao conseguir o Sung. Sacrifique as 4 sombras EVOLUÍDAS → Adagas do Monarca.
   * Adagas no Sung (Mítico) → Sung Jin-Woo (Monarca), Warlord. */
  AWL.ORBE = { sombras: ['igris', 'tank', 'beru', 'tusk'], sung: 'sung_jinwoo', warlord: 'sung_jinwoo_warlord',
    recusa: 'Esta sombra ainda não despertou seu verdadeiro poder.' };
  /* ---------- SOMBRAS DO SUNG (WARLORD) ----------
   * ao colocar o Sung Jin-Woo (Monarca) as 4 sombras surgem junto ("ARISE!"). Não custam ¥, não ocupam
   * slot, não contam no limite, não evoluem nem são vendidas. Dano fixo pelo nível do Sung (≈ Lendário bem
   * evoluído, sempre abaixo do Sung). No Domínio do Monarca atacam juntas e as passivas dobram. */
  AWL.SOMBRAS_SUNG = {
    igris: { nome: 'Igris', dano: 190, alcance: 3.6, recarga: 1.0, tipo: 'hibrido', aoe: { tipo: 'cone', angulo: 80 }, escala: 0.86,
      passiva: 'Sung causa +10% de dano enquanto Igris estiver em campo' },
    tank: { nome: 'Tank', dano: 215, alcance: 3.0, recarga: 1.35, tipo: 'terrestre', aoe: { tipo: 'circulo', raio: 1.4 }, escala: 1.0,
      passiva: 'Inimigos atingidos ficam 15% mais lentos por 2s' },
    beru: { nome: 'Beru', dano: 150, alcance: 3.8, recarga: 0.85, tipo: 'aereo', aoe: { tipo: 'reta', largura: 12 }, escala: 0.86,
      passiva: '+2% vel. de ataque por abate (máx. +30%), zera a cada wave' },
    tusk: { nome: 'Tusk', dano: 160, alcance: 4.0, recarga: 1.15, tipo: 'aereo', aoe: { tipo: 'circulo', raio: 1.8 }, escala: 0.95,
      passiva: 'Unidades perto dele ganham +10% de alcance' },
  };
  AWL.ORDEM_SOMBRAS = ['igris', 'tank', 'tusk', 'beru'];                   // upgrade 1, 2, 3 e 4 do Sung invocam nessa ordem
  AWL.SOMBRA_PCT = { igris: 0.40, tank: 0.30, tusk: 0.35, beru: 0.45 };    // dano = % do dano atual do Sung
  AWL.SOMBRA_POR_UPGRADE = 0.03;                                            // +3% alcance e vel. por upgrade do Sung
  /* passiva do Sung (Mítico e Warlord): EXÉRCITO DAS SOMBRAS — inimigo que ele derrota volta como sombra */
  AWL.EXERCITO = { vida: 0.5, dano: 0.25, max: 10, cd: 0.8, revide: 0.1 };
  AWL.SUNGS = ['sung_jinwoo', 'sung_jinwoo_warlord'];
  AWL.SOMBRA_P = { igris: 0.10, tank: 0.15, tankSeg: 2, beru: 0.02, beruMax: 0.30, tusk: 0.10, tuskRaio: 2.2 };
  AWL.CONVERSAO = { amarelaPorColorida: 5, amarelasDeColorida: 3 }; // 5 amarelas → 1 colorida • 1 colorida → 3 amarelas

  /* ---------------- evolução dos Míticos (uma vez por personagem) ----------------
   * Balanceamento: força medida no LV60 com as 4 evoluções da partida (personagens.poder):
   *   Beru 4361 • Madara 4221 • Barba Branca 4220 • Aizen 4071 • Vegetto 4071 • Tank 3983 • Igris 3933 • Tusk 3242
   *   (Kaioshin é buffer: ataca pouco de propósito; Broly é Secreto e já está acima de todos)
   * dano = multiplicador do dano base para TODOS chegarem perto de ~5.900 antes das 2 evoluções extras
   * (que valem para todos igual): fortes ganham menos, fracos ganham muito mais. */
  AWL.EVO_EXTRA = [ // +2 níveis de upgrade na partida para quem evoluiu (custo = fração do custo de colocar)
    { custo: 3.0, dano: 1.2, alcance: 1.04, vel: 1.05 },
    { custo: 4.0, dano: 1.25, alcance: 1.05, vel: 1.06 },
  ];
  AWL.EVO_MITICA = {
    beru:         { item: 'coroa_formiga',   nome: 'Coroa da Formiga Rainha',      icone: '👑', dano: 1.35, custo: { amarela: 35, rosa: 10, azul: 8 },        aparencia: { corCabelo: '#7c4dff', roupa: '#3d2a6a', escala: 1.08, olhos: '#e1d5ff' } },
    madara:       { item: 'rinnegan',        nome: 'Olho Rinnegan',                icone: '👁', dano: 1.40, custo: { amarela: 35, vermelha: 8, rosa: 8 },     aparencia: { olhos: '#9c7cff', roupa: '#eeeeee', corCabelo: '#e0e0e0', faixa: '#2b2b2b' } },
    barba_branca: { item: 'bisento_yonkou',  nome: 'Bisento do Yonkou',            icone: '🔱', dano: 1.40, custo: { amarela: 35, vermelha: 10, azul: 5 },    aparencia: { faixa: '#ffd54f', calca: '#e0e0e0', escala: 1.34 } },
    aizen:        { item: 'hogyoku',         nome: 'Hogyoku',                      icone: '🔮', dano: 1.45, custo: { amarela: 30, rosa: 10, azul: 5 },        aparencia: { pele: '#f5f5f5', roupa: '#ffffff', calca: '#ffffff', cabelo: 'longo', corCabelo: '#4a148c', olhos: '#9c27b0' } },
    vegetto:      { item: 'potara',          nome: 'Brincos Potara',               icone: '💎', dano: 1.45, custo: { amarela: 30, azul: 10, rosa: 5 },        aparencia: { corCabelo: '#4dd0ff', olhos: '#1e88e5' } },
    tank:         { item: 'garras_urso',     nome: 'Garras do Urso Sombrio',       icone: '🐾', dano: 1.48, custo: { amarela: 28, azul: 8, vermelha: 5 },     aparencia: { corCabelo: '#4b2ad8', roupa: '#2d1f5a', escala: 1.35 } },
    igris:        { item: 'espada_vermelha', nome: 'Espada do Cavaleiro Vermelho', icone: '⚔', dano: 1.50, custo: { amarela: 28, vermelha: 10, azul: 3 },    aparencia: { roupa: '#d32f2f', corCabelo: '#ff5252', faixa: '#ffd54f' } },
    tusk:         { item: 'cajado_xama',     nome: 'Cajado do Xamã Orc',           icone: '🪄', dano: 1.82, custo: { amarela: 22, vermelha: 6, rosa: 4 },     aparencia: { faixa: '#ff3d00', roupa: '#5a2a80', olhos: '#ff9100' } },
    kaioshin:     { item: 'espada_z',        nome: 'Espada Z',                     icone: '🗡', dano: 2.50, custo: { amarela: 22, azul: 5, rosa: 5 },        aparencia: { roupa: '#ffd54f', faixa: '#1565c0', olhos: '#ffd54f' }, buff: { dano: 0.25, evoDano: 0.042 } },
    // SECRETOS do Legend Stage (e a Sombra): evolução pelo Craft, como os Míticos
    kaguya:       { item: 'esfera_verdade',  nome: 'Esfera da Busca da Verdade',  icone: '⚫', dano: 1.30, custo: { amarela: 40, rosa: 12, azul: 8, vermelha: 8 },   aparencia: { roupa: '#2a1840', calca: '#1e1030', corCabelo: '#ffffff', olhos: '#c03cff', escala: 1.1 } },
    kaido:        { item: 'fruta_dragao',    nome: 'Fruta do Dragão Azul',        icone: '🐉', dano: 1.30, custo: { amarela: 40, azul: 12, vermelha: 8, rosa: 8 },   aparencia: { roupa: '#6a1b9a', corCabelo: '#2b2b2b', olhos: '#ffd54f', corChifre: '#ffd54f', escala: 1.32 } },
    yamamoto:     { item: 'chama_bankai',    nome: 'Chama do Bankai',             icone: '🔥', dano: 1.30, custo: { amarela: 40, vermelha: 12, azul: 8, rosa: 8 },   aparencia: { roupa: '#3a0d00', faixa: '#ff6d00', olhos: '#ff9100', escala: 1.06 } },
    janemba:      { item: 'espada_dimensional', nome: 'Espada Dimensional',       icone: '🗡', dano: 1.30, custo: { amarela: 40, vermelha: 10, rosa: 10, azul: 8 },  aparencia: { pele: '#c62828', roupa: '#4a148c', corChifre: '#ff1744', olhos: '#ffeb3b', escala: 1.28 } },
    thomas_andre: { item: 'nucleo_golias',   nome: 'Núcleo do Golias',            icone: '🛡', dano: 1.30, custo: { amarela: 40, azul: 10, vermelha: 10, rosa: 8 },  aparencia: { roupa: '#ffb300', olhos: '#ffd54f', escala: 1.3 } },
    sombra:       { item: 'ampulheta_partida', nome: 'Ampulheta Partida',         icone: '⏳', dano: 1.30, custo: { amarela: 45, azul: 12, vermelha: 12, rosa: 12 }, aparencia: { camisa: '#4a148c', olhos: '#ff1744', escala: 1.12 } },
    jotaro:       { item: 'bone_estelar',    nome: 'Boné Estelar',                 icone: '⭐', dano: 1.40, custo: { amarela: 32, azul: 10, rosa: 6 },        aparencia: { roupa: '#1d2448' }, especial: { duracao: 4, poder: 11 } },
    dio:          { item: 'diario_dio',      nome: 'Diário do Céu',                icone: '📖', dano: 1.42, custo: { amarela: 32, vermelha: 10, rosa: 6 },    aparencia: { roupa: '#f2c018' }, especial: { duracao: 4.5, poder: 10 } },
    giorno:       { item: 'flecha_requiem',  nome: 'Flecha do Requiem',            icone: '🏹', dano: 1.42, custo: { amarela: 32, rosa: 10, azul: 6 },        aparencia: { roupa: '#d0408a' }, especial: { nome: 'Requiem: Retorno ao Zero', tipo: 'requiem', raio: 3.6, poder: 10, recarga: 55 } },
    // SECRETOS do JoJo: Kira (Legend Stage) e Diavolo (evento)
    kira:         { item: 'botao_kq',        nome: 'Gatilho de Killer Queen',      icone: '💣', dano: 1.30, custo: { amarela: 40, rosa: 12, vermelha: 8, azul: 8 },   aparencia: { roupa: '#a08ad8' }, especial: { nome: 'Bites the Dust', tipo: 'bites_dust', alvos: 10, poder: 10 } },
    diavolo:      { item: 'epitafio',        nome: 'Epitáfio Carmesim',            icone: '🩸', dano: 1.38, custo: { amarela: 45, vermelha: 14, rosa: 10, azul: 8 },  aparencia: { roupa: '#4a2a5a' }, especial: { duracao: 6.5, vulneravel: 0.85 } },
    // HUNTER x HUNTER: Míticos (Gon, Killua, Hisoka) e Secretos (Meruem no Legend, Netero no evento)
    gon:          { item: 'pedra_jajanken',  nome: 'Pedra do Jajanken',            icone: '✊', dano: 1.40, custo: { amarela: 32, vermelha: 10, azul: 6 },    aparencia: { roupa: '#2e9e4a' }, especial: { nome: 'Jajanken: Gon Adulto', tipo: 'gon_adulto', raio: 2.6, poder: 13, recarga: 50 } },
    killua:       { item: 'ioio_killua',     nome: 'Ioiô de Aço',                  icone: '🪀', dano: 1.42, custo: { amarela: 32, azul: 10, rosa: 6 },        aparencia: { roupa: '#3a3a5a' }, especial: { nome: 'Godspeed: Whirlwind', alvos: 14, poder: 6.5, duracao: 1.2, salto: 2.8 } },
    hisoka:       { item: 'carta_coringa',   nome: 'Carta Coringa',                icone: '🃏', dano: 1.42, custo: { amarela: 32, rosa: 10, vermelha: 6 },    aparencia: { roupa: '#e8e0f0' }, especial: { nome: 'Bungee Gum + Texture Surprise', raio: 3.4, poder: 10, duracao: 4 } },
    meruem:       { item: 'rosa_miniatura',  nome: 'Tabuleiro de Gungi',           icone: '♟', dano: 1.30, custo: { amarela: 40, vermelha: 12, azul: 8, rosa: 8 },  aparencia: { roupa: '#2a6a4a' }, especial: { nome: 'O Rei: Aura Envenenada', veneno: true, poder: 10, forca: 14 } },
    netero:       { item: 'conta_rosario',   nome: 'Rosário do Presidente',        icone: '📿', dano: 1.36, custo: { amarela: 45, vermelha: 12, rosa: 12, azul: 8 }, aparencia: { roupa: '#e8e8e8' }, especial: { nome: 'Zero Hand + Miniature Rose', tipo: 'rosa', golpes: 12, poder: 11, recarga: 60 } },
    meliodas:     { item: 'espada_lostvayne', nome: 'Lostvayne',                  icone: '🗡', dano: 1.36, custo: { amarela: 34, azul: 10, vermelha: 8 },  aparencia: { roupa: '#1a1a1a' }, especial: { nome: 'Full Counter: Modo Assalto', tipo: 'assalto', poder: 9, pct: 0.08, recarga: 48 } },
    escanor:      { item: 'rhitta',          nome: 'Machado Divino Rhitta',        icone: '🪓', dano: 1.34, custo: { amarela: 34, vermelha: 12, rosa: 6 },  aparencia: { roupa: '#e8e8f0' }, especial: { nome: 'The One: Ultimate', tipo: 'the_one', poder: 10, meioDia: 10, duracao: 6, recarga: 58 } },
    merlin:       { item: 'aldan',           nome: 'Aldan (orbe de Merlin)',       icone: '🔮', dano: 1.40, custo: { amarela: 34, azul: 12, rosa: 6 },      aparencia: { roupa: '#3a2a6a' }, especial: { nome: 'Infinity: Cubo Perfeito', alvos: 4, duracao: 6, carga: 10, poder: 9, recarga: 48 } },
    zeldris:      { item: 'graca_ira',       nome: 'Graça do Rei Demônio',         icone: '😈', dano: 1.30, custo: { amarela: 45, vermelha: 14, rosa: 10, azul: 8 }, aparencia: { roupa: '#1a1a1a' }, especial: { nome: 'Ira do Rei Demônio', trevas: true, duracao: 3.6, poder: 10, recarga: 55 } },
    estarossa:    { item: 'ark_mael',        nome: 'Graça Sunshine',               icone: '☀', dano: 1.30, custo: { amarela: 45, azul: 14, rosa: 10, vermelha: 8 }, aparencia: { roupa: '#f0f0f8' }, especial: { nome: 'Mael: Sunshine', tipo: 'mael', golpes: 14, poder: 10, vulneravel: 0.4, recarga: 55 } },
    // RE:ZERO: Míticos (Emilia, Rem, Roswaal) e Secretos (Petelgeuse no Legend, Reinhard no evento)
    emilia:       { item: 'cristal_puck',    nome: 'Cristal do Puck',              icone: '❄', dano: 1.38, custo: { amarela: 34, azul: 12, rosa: 6 },      aparencia: { roupa: '#e1f5fe' }, especial: { nome: 'Puck: Besta do Fim', tipo: 'puck', duracao: 3, poder: 9, recarga: 55 } },
    rem:          { item: 'chifre_oni',      nome: 'Chifre de Oni',                icone: '🦄', dano: 1.34, custo: { amarela: 34, azul: 10, vermelha: 8 },  aparencia: { roupa: '#1a237e' }, especial: { nome: 'Oni: Fúria da Morningstar', tipo: 'oni', poder: 11, duracao: 8, recarga: 46 } },
    roswaal:      { item: 'evangelho',       nome: 'Evangelho da Bruxa',           icone: '📕', dano: 1.40, custo: { amarela: 34, vermelha: 12, rosa: 6 },  aparencia: { roupa: '#311b92' }, especial: { nome: 'Al Goa: Os Quatro Elementos', alvos: 8, poder: 10, recarga: 50 } },
    petelgeuse:   { item: 'evangelho_preguica', nome: 'Evangelho da Preguiça',     icone: '📗', dano: 1.30, custo: { amarela: 45, rosa: 14, vermelha: 10, azul: 8 }, aparencia: { roupa: '#1b1b1b' }, especial: { nome: 'Autoridade da Preguiça', alvos: 10, duracao: 4, poder: 11, recarga: 52 } },
    reinhard:     { item: 'espada_reid',     nome: 'Espada do Dragão Reid',        icone: '🗡', dano: 1.30, custo: { amarela: 45, vermelha: 14, azul: 10, rosa: 8 }, aparencia: { roupa: '#fafafa' }, especial: { nome: 'Reid: Proteção da Fênix', tipo: 'reid', cura: 30, poder: 13, recarga: 58 } },
    broly:        { item: 'colar_broly',     nome: 'Colar do Saiyajin Lendário',   icone: '📿', dano: 1.30, custo: { amarela: 40, azul: 10, vermelha: 10, rosa: 10 }, aparencia: { corCabelo: '#a6ff00', escala: 1.25, olhos: '#ffffff' } },
  };

  /* o que cada especial faz (prévia na hora de Ascender e na ficha) */
  AWL.DESC_ESPECIAL = {
    rajada: 'raio em linha reta', explosao: 'explosão em área', corte: 'corte em leque à frente', bonus: 'dá ¥ na hora',
    kamehameha: 'raio carregado enorme em linha', final_flash: 'raio carregado enorme em linha', final_kamehameha: 'raio gigante com explosão no fim',
    espada_ki: 'lâmina de energia em linha', getsuga: 'meia-lua de energia que atravessa tudo', hiken: 'punho de fogo que atravessa tudo',
    rasengan: 'esfera que explode em área', gura_gura: 'tremor em área enorme', senbonzakura: 'pétalas cortando a área',
    chidori: 'investida elétrica em leque', jet_gatling: 'rajada de socos em leque', kurohitsugi: 'caixão negro no mapa todo', susanoo: 'flechas em todos os inimigos',
    meteoro: 'esfera gigante que explode o mapa', arise: 'sombras saem do chão e atacam', monarca: 'exército de sombras no mapa todo',
    ossos: 'ossos em linha que deixam lento', bolo_breath: 'sopro de fogo em leque', zanka: 'queima o mapa inteiro', portal: 'manda os inimigos de volta ao começo',
    golias: 'soco no chão que empurra pra trás', corrupcao: 'escurece o mapa: todos levam mais dano', despertar: '+dano para TODAS as unidades',
    freeze: 'dano e ATORDOA a área', pistols: '6 balas em 6 inimigos', sangria: 'leque que faz SANGRAR', the_hand: 'linha que PUXA os inimigos pra trás',
    esmeralda: 'chuva de esmeraldas na área', hamon: 'explosão que ATORDOA', diamante: 'dano em área e CURA a base',
    za_warudo: 'PARA O TEMPO e ataca à vontade', gold_exp: 'dano, lento e SANGRAMENTO', requiem: 'todos na área VOLTAM AO COMEÇO e sangram',
    bomba: 'transforma inimigos em BOMBAS', bites_dust: 'bombas que também mandam os inimigos pra trás', epitafio: 'APAGA O TEMPO: o mapa todo atordoado e vulnerável',
    jajanken: 'soco gigante no inimigo mais forte', gon_adulto: 'soco que abre uma cratera e ATORDOA a área',
    godspeed: 'raio que PULA de inimigo em inimigo e atordoa', bungee: 'PUXA e amontoa a área no alvo, deixa lento', corrente_juiz: 'PRENDE o inimigo mais forte (até chefe)',
    hakoware: 'JUROS: o dano que levam cresce a cada segundo', sol_nascente: 'QUEIMA a área; o fogo pula pros vizinhos', soco_remoto: 'soco no inimigo mais perto da base, em qualquer lugar',
    rei_formiga: 'golpe em volta que dá FORÇA DO REI (+dano por abate)', guanyin: 'mãos gigantes caem no mapa todo', rosa: 'mãos gigantes + explosão no mapa todo com VENENO', joias: 'dá ¥ e cura a base',
    barreira: 'cúpula que ATORDOA quem está dentro', tornado: 'vento em leque que EMPURRA pra trás e deixa lento', terra: 'o chão levanta: dano e ATORDOA a área',
    pesadelo: 'quem está na área ANDA PRA TRÁS', chastiefol: 'lanças nos inimigos mais fortes', snatch: 'rouba força: deixa lento e +velocidade por inimigo',
    graca: 'cura a base e dá +dano a TODAS as unidades', full_counter: 'devolve um golpe que tira % da VIDA MÁXIMA', assalto: 'Full Counter em todos do alcance + atordoa',
    sol_cruel: 'sol que QUEIMA a área (mais forte ao meio-dia)', the_one: 'É SEMPRE MEIO-DIA: o sol queima o mapa todo', cubo: 'PRENDE os mais fortes e recarrega os especiais aliados',
    piedade: 'o mapa todo ATORDOADO e cortado', misericordia: 'cortes que deixam VULNERÁVEL', mael: 'lanças de luz no mapa todo: VULNERÁVEL',
    shamak: 'nuvem de trevas: a área fica ATORDOADA e cega', icicle: 'estacas de gelo: dano e CONGELA a área', puck: 'o mapa todo CONGELA e leva dano',
    morningstar: 'a bola de ferro gira: dano em volta e ATORDOA', oni: 'Morningstar + FÚRIA: muito mais rápida por alguns segundos',
    al_goa: 'meteoros de fogo, gelo, vento e terra em vários inimigos', preguica: 'MÃOS INVISÍVEIS agarram e esmagam os mais fortes',
    minya: 'cristais que atravessam e CRISTALIZAM (atordoam)', reid: 'um corte que atravessa o MAPA TODO',
  };
  /** texto curto do especial: nome — o que faz (+ números que mudam) */
  AWL.textoEspecial = (esp) => {
    if (!esp) return '';
    const x = [];
    if (esp.duracao) x.push(esp.duracao + 's'); if (esp.alvos) x.push(esp.alvos + ' alvos'); if (esp.golpes) x.push(esp.golpes + ' golpes'); if (esp.poder) x.push('poder ' + esp.poder); if (esp.recarga) x.push('recarga ' + esp.recarga + 's');
    return esp.nome + ' — ' + (AWL.DESC_ESPECIAL[esp.tipo] || 'ataque especial') + (esp.veneno ? ' + VENENO' : '') + (x.length ? ' (' + x.join(', ') + ')' : '');
  };

  /* ---------------- comidas (Feed) ---------------- */
  AWL.BUFF_MAX = { dano: 0.60, vel: 0.25 }; // teto da soma dos buffers (fora o especial do Kaioshin)
  AWL.PITY_TRAIT = 1500; // Herói do Tempo garantido a cada 1500 giros sem ele

  AWL.COMIDAS = {
    onigiri: { nome: 'Onigiri',       raridade: 'comum',    xp: 400 },
    ramen:   { nome: 'Ramen',         raridade: 'raro',     xp: 1500 },
    carne:   { nome: 'Carne no Osso', raridade: 'epico',    xp: 5000 },
    senzu:   { nome: 'Feijão Mágico', raridade: 'lendario', xp: 18000 },
  };

  /* ---------------- poções de sorte (dobram Lendário e Mítico) ---------------- */
  AWL.POCOES = {
    sorte:        { nome: 'Poção de Sorte',        raridade: 'epico',    desc: 'Chances ×2 de Lendário e Mítico nos próximos 10 summons', summons: 10 },
    sorte_grande: { nome: 'Poção de Sorte Grande', raridade: 'lendario', desc: 'Chances ×2 de Lendário e Mítico por 30 minutos',        minutos: 30 },
  };

  AWL.SUMMON = { preco1: 50, preco10: 500, pity: 60 }; // lendário (ou melhor) garantido a cada 60
  // banner do secreto (Broly): chance por summon; a garantia não aparece em nenhuma tela
  AWL.BANNERS = {
    normal: { nome: 'Banner Standard', destaques: { lendario: 1, mitico: 1 } },
    // Banner Mítico: 3 Míticos em destaque (Mítico garantido a cada 400 giros) + o Broly escondido:
    // só a silhueta aparece; chance e garantia (200 mil gemas = 4000 giros) NÃO aparecem em nenhuma tela
    broly:  { nome: 'Banner Mítico', secreto: 'broly', chance: 0.0005, garantia: 200000, destaques: { mitico: 3 }, pityMitico: 400 },
  };
  AWL.BANNER_ROTACAO = 15 * 60 * 1000;
  // Auto Sell: ouro recebido por personagem vendido (por raridade)
  AWL.VENDA_RARIDADE = { comum: 150, raro: 400, epico: 1200, lendario: 4000, mitico: 12000 };
  AWL.RARIDADES_AUTO = ['comum', 'raro', 'epico', 'lendario', 'mitico']; // os destaques trocam a cada 15 minutos

  /* ---------------- partida ---------------- */
  AWL.TAM_EQUIPE = 6;          // vagas na equipe (farms contam)
  AWL.PARTIDA = {
    yenInicial: 900,
    vidaBase: 100,
    venda: 0.6,               // vender devolve 60% do que foi gasto
    pausaEntreOndas: 4,       // segundos
    ondas: 20,               // Raid (atos normais)
    ondasHistoria: 15,       // Modo História e Challenge
    ondasLegend: 30,         // o Legend Stage tem 30 waves
  };
  // custo das evoluções: fração do custo de colocar
  AWL.EVOLUCOES = [
    { custo: 0.65, dano: 1.35, alcance: 1.06, vel: 1.05 },
    { custo: 1.00, dano: 1.35, alcance: 1.06, vel: 1.05 },
    { custo: 1.50, dano: 1.40, alcance: 1.08, vel: 1.08 },
    { custo: 2.20, dano: 1.50, alcance: 1.10, vel: 1.10 },
  ];

  /* ---------------- inimigos ----------------
   * vida: multiplicador da vida da onda • vel: pixels por segundo • dano: vida que tira da base */
  AWL.TIPOS_INIMIGO = {
    normal:  { nome: 'Normal',  vida: 1,    vel: 24, dano: 1,  yen: 1,   escala: 1 },
    rapido:  { nome: 'Rápido',  vida: 0.6,  vel: 42, dano: 1,  yen: 1,   escala: 0.95 },
    tanque:  { nome: 'Tanque',  vida: 3.2,  vel: 14, dano: 3,  yen: 2.5, escala: 1.15 },
    voador:  { nome: 'Voador',  vida: 0.8,  vel: 28, dano: 2,  yen: 1.5, escala: 1, voa: true },
    chefe:   { nome: 'Chefe',   vida: 18,   vel: 12, dano: 25, yen: 15,  escala: 1.45, chefe: true },
    final:   { nome: 'Chefe Final', vida: 32, vel: 10, dano: 50, yen: 30, escala: 1.7, chefe: true },
  };
  // vida base de um inimigo normal numa onda (índice = fase*5 + ato, 0 a 19)
  AWL.vidaOnda = (onda, indice, legend) => 30 * Math.pow(1.13, onda - 1) * (1 + indice * 0.48) * (legend ? 1.8 : 1);

  /* ---------------- modo história ----------------
   * inimigos por fase: quem aparece como cada tipo. mapas: [atos 1-3, atos 4-5]. */
  AWL.FASES = [
    { id: 'naruto', nome: 'Vila da Folha', anime: 'naruto', mapas: ['folha_a', 'folha_b'],
      inimigos: { normal: ['ninja_generico'], rapido: ['rock_lee', 'sakura'], tanque: ['shikamaru', 'neji'], voador: ['gaara'], chefe: ['kakashi', 'gaara', 'naruto', 'sasuke'], final: 'madara' } },
    { id: 'onepiece', nome: 'Grand Line', anime: 'onepiece', mapas: ['grandline_a', 'grandline_b'],
      inimigos: { normal: ['marinheiro'], rapido: ['usopp', 'chopper'], tanque: ['franky', 'sanji'], voador: ['nami'], chefe: ['zoro', 'law', 'luffy', 'ace'], final: 'barba_branca' } },
    { id: 'bleach', nome: 'Soul Society', anime: 'bleach', mapas: ['soulsociety_a', 'soulsociety_b'],
      inimigos: { normal: ['hollow'], rapido: ['uryu', 'orihime'], tanque: ['chad', 'renji'], voador: ['rukia'], chefe: ['renji', 'toshiro', 'ichigo', 'byakuya'], final: 'aizen' } },
    { id: 'dbz', nome: 'Namekusei', anime: 'dbz', mapas: ['namekusei_a', 'namekusei_b'],
      inimigos: { normal: ['soldado_freeza'], rapido: ['kuririn', 'yamcha'], tanque: ['tenshinhan', 'piccolo'], voador: ['gohan'], chefe: ['trunks', 'piccolo', 'goku', 'vegeta'], final: 'vegetto' } },
    { id: 'sololeveling', nome: 'Gate de Jeju', anime: 'sololeveling', mapas: ['gate_a', 'gate_b'],
      inimigos: { normal: ['goblin_gate'], rapido: ['formiga_soldado'], tanque: ['cavaleiro_gate', 'alto_orc'], voador: ['formiga_alada'], chefe: ['baran', 'cha_haein', 'igris', 'tank'], final: 'beru' } },
    { id: 'jojo', nome: 'Morioh & Cairo', anime: 'jojo', mapas: ['morioh_a', 'cairo_b'],
      inimigos: { normal: ['zumbi_vampiro'], rapido: ['koichi', 'mista'], tanque: ['guerreiro_pilar', 'okuyasu'], voador: ['pet_shop'], chefe: ['vanilla_ice', 'kakyoin', 'kira', 'dio'], final: 'pucci' } },
    // 3 mapas: Torre Celestial (atos 1-2), Greed Island (atos 3-4) e o Palácio de East Gorteau (ato 5)
    { id: 'hxh', nome: 'Terra dos Caçadores', anime: 'hxh', mapas: ['torre_a', 'greed_b', 'palacio_c'],
      inimigos: { normal: ['formiga_quimera'], rapido: ['cheetu', 'killua'], tanque: ['youpi', 'uvogin'], voador: ['pouf'], chefe: ['hisoka', 'feitan', 'pitou', 'youpi'], final: 'meruem' } },
    // 3 mapas: Reino de Liones (atos 1-2), Floresta do Rei Fada (atos 3-4) e o Reino dos Demônios (ato 5)
    { id: 'nanatsu', nome: 'Reino de Britannia', anime: 'nanatsu', mapas: ['liones_a', 'fada_b', 'demonio_c'],
      inimigos: { normal: ['demonio_vermelho'], rapido: ['cavaleiro_sagrado', 'gilthunder'], tanque: ['demonio_cinza', 'diane'], voador: ['demonio_alado'], chefe: ['galand', 'ban', 'fraudrin', 'derieri'], final: 'rei_demonio' } },
    // 3 mapas: Capital Real (atos 1-2), Mansão Roswaal (atos 3-4) e o Santuário (ato 5)
    { id: 'rezero', nome: 'Reino de Lugunica', anime: 'rezero', mapas: ['capital_a', 'mansao_b', 'santuario_c'],
      inimigos: { normal: ['cultista'], rapido: ['urugarum', 'felt'], tanque: ['rom', 'garfiel'], voador: ['baleia_branca'], chefe: ['elsa', 'wilhelm', 'regulus', 'julius'], final: 'satella' } },
  ];
  // recompensas de um ato vencido
  /* NÍVEL DO JOGADOR: toda partida dá XP de jogador e XP para os personagens do time (vitória vale tudo, derrota 30%) */
  AWL.JOGADOR = {
    max: 500,
    xpPara: (nv) => 150 + nv * 8,                                 // XP para passar do nível nv
    xpPartida: (fi, ai) => 60 + fi * 10 + ai * 8,                 // XP de jogador por vitória
    xpTime: (fi, ai) => 180 + fi * 70 + ai * 45,                 // XP de personagem por vitória (cada um do time)
    derrota: 0.3,
    xpPorHora: 1500,                                              // tempo de jogo de antes do sistema existir → XP (uma vez)
    /** prêmio a cada 5 níveis (até o 500); a cada 50, um prêmio grande */
    premio: (nv) => (nv % 5 ? null : { gemas: 100 + nv * 2 + (nv % 50 === 0 ? 2000 : 0), tokens: 5 + Math.floor(nv / 25) + (nv % 50 === 0 ? 20 : 0), ouro: nv % 50 === 0 ? 50000 : 10000 }),
  };
  /* RECOMPENSAS DO ÍNDICE: ao juntar X personagens diferentes */
  AWL.INDICE_PREMIOS = [
    { n: 5, gemas: 100 }, { n: 10, gemas: 200, tokens: 5 }, { n: 20, gemas: 350, tokens: 8 }, { n: 30, gemas: 500, tokens: 10 },
    { n: 45, gemas: 800, tokens: 15 }, { n: 60, gemas: 1200, tokens: 20 }, { n: 75, gemas: 1600, tokens: 25 }, { n: 90, gemas: 2200, tokens: 30 },
    { n: 105, gemas: 3000, tokens: 40 }, { n: 120, gemas: 5000, tokens: 60 },
  ];
  /* MODO HARD da história: libera em cada ato depois de vencer o ato no Normal. Inimigos muito mais fortes, recompensa ×1,8 */
  AWL.HARD = { mods: { vida: 2.2, vel: 1.12 }, desc: 'Inimigos com +120% de vida e 12% mais rápidos' };
  AWL.RECOMPENSA = {
    gemas: (fi, ai) => 30 + fi * 10 + ai * 5,
    gemasPrimeira: 50,
    ouro: (fi, ai) => 600 + fi * 150 + ai * 100,
    ouroFase: 5000,
    tokens: (fi, ai) => 2 + ai + fi,
    tokensFase: 12,
    legend: 2.0,               // multiplicador no Legend Stage (30 waves)
    hard: 1.8,                 // multiplicador no modo HARD da história
    hardPrimeira: 100,         // gemas extras na 1ª vitória de cada ato no Hard
    chanceSecreto: 0.04,       // chance de Secreto por ato do Legend Stage
  };

  /* ---------------- missões ---------------- */
  AWL.MISSOES = {
    diarias: [
      { id: 'd_ondas', nome: 'Complete 30 waves', evento: 'onda', alvo: 30, gemas: 50 },
      { id: 'd_especial', nome: 'Use o especial 5 vezes', evento: 'especial', alvo: 5, gemas: 50 },
      { id: 'd_feed', nome: 'Faça 1 Feed', evento: 'feed', alvo: 1, gemas: 30 },
      { id: 'd_perfeito', nome: 'Termine 1 ato sem a base perder vida', evento: 'atoPerfeito', alvo: 1, gemas: 60 },
      { id: 'd_summon', nome: 'Faça 1 summon', evento: 'summon', alvo: 1, gemas: 30 },
    ],
    semanais: [
      { id: 's_ondas', nome: 'Complete 200 waves', evento: 'onda', alvo: 200, gemas: 300 },
      { id: 's_especial', nome: 'Use o especial 40 vezes', evento: 'especial', alvo: 40, gemas: 250 },
      { id: 's_fuse', nome: 'Faça 5 Fuses', evento: 'fuse', alvo: 5, gemas: 200 },
      { id: 's_atos', nome: 'Vença 10 atos', evento: 'ato', alvo: 10, gemas: 400 },
    ],
    conquistas: [
      { id: 'c_naruto', nome: 'Conclua a Vila da Folha', evento: 'fase_naruto', alvo: 1, gemas: 500 },
      { id: 'c_onepiece', nome: 'Conclua a Grand Line', evento: 'fase_onepiece', alvo: 1, gemas: 500 },
      { id: 'c_bleach', nome: 'Conclua a Soul Society', evento: 'fase_bleach', alvo: 1, gemas: 500 },
      { id: 'c_dbz', nome: 'Conclua Namekusei', evento: 'fase_dbz', alvo: 1, gemas: 1000 },
      { id: 'c_sololeveling', nome: 'Conclua o Gate de Jeju', evento: 'fase_sololeveling', alvo: 1, gemas: 1500 },
      { id: 'c_jojo', nome: 'Conclua Morioh & Cairo', evento: 'fase_jojo', alvo: 1, gemas: 1500 },
      { id: 'c_hxh', nome: 'Conclua a Terra dos Caçadores', evento: 'fase_hxh', alvo: 1, gemas: 2000 },
      { id: 'c_nanatsu', nome: 'Conclua o Reino de Britannia', evento: 'fase_nanatsu', alvo: 1, gemas: 2000 },
      { id: 'c_rezero', nome: 'Conclua o Reino de Lugunica', evento: 'fase_rezero', alvo: 1, gemas: 2500 },
      { id: 'c_portal', nome: 'Vença 10 portais', evento: 'portal', alvo: 10, gemas: 1500 },
      { id: 'c_legend', nome: 'Vença um ato do Legend Stage', evento: 'legend', alvo: 1, gemas: 1000 },
      { id: 'c_mitico', nome: 'Consiga um personagem Mítico', evento: 'mitico', alvo: 1, gemas: 500 },
      { id: 'c_secreto', nome: 'Consiga um personagem Secreto', evento: 'secreto', alvo: 1, gemas: 2000 },
      { id: 'c_lv60', nome: 'Leve um personagem ao LV 60', evento: 'lv60', alvo: 1, gemas: 1000 },
      { id: 'c_summons', nome: 'Faça 100 summons', evento: 'summon', alvo: 100, gemas: 800 },
      { id: 'c_traits', nome: 'Sorteie 10 traits', evento: 'trait', alvo: 10, gemas: 300 },
      { id: 'c_ondas', nome: 'Complete 1.000 waves', evento: 'onda', alvo: 1000, gemas: 1000 },
    ],
  };

  /* ---------------- códigos (aba Códigos; o nome não diferencia maiúsculas) ---------------- */
  AWL.CODIGOS = {
    devpresent: { nome: 'Devpresent', tokens: 500, gemas: 20000, ouro: 150000, esmeraldas: 5000, estrelas: { amarela: 500, azul: 150, vermelha: 150, rosa: 150 } },
    traits5000: { nome: 'Traits5000', tokens: 5000 },
    // update Solo Leveling (só esmeraldas)
    arise:         { nome: 'ARISE', esmeraldas: 100 },
    sololeveling:  { nome: 'SOLOLEVELING', esmeraldas: 150 },
    monarcadassombras: { nome: 'MONARCADASSOMBRAS', esmeraldas: 250 },
    // update 2.8 (só esmeraldas)
    jajanken:      { nome: 'JAJANKEN', esmeraldas: 100 },
    licencahunter: { nome: 'LICENCAHUNTER', esmeraldas: 150 },
    godspeed:      { nome: 'GODSPEED', esmeraldas: 250 },
    // update 3.0 (só esmeraldas)
    fullcounter:   { nome: 'FULLCOUNTER', esmeraldas: 100 },
    setepecados:   { nome: 'SETEPECADOS', esmeraldas: 150 },
    theone:        { nome: 'THEONE', esmeraldas: 300 },
    // update 3.4 (só esmeraldas)
    retorno:       { nome: 'RETORNO', esmeraldas: 100 },
    emiliatan:     { nome: 'EMILIATAN', esmeraldas: 150 },
    estoupreguica: { nome: 'ESTOUPREGUICA', esmeraldas: 300 },
  };

  /* ---------------- esmeraldas, gamepasses e battle pass ----------------
   * esmeralda: moeda premium (por enquanto só vem de códigos). 1 real = 5 esmeraldas. */
  AWL.ESMERALDAS_POR_REAL = 5;
  AWL.GAMEPASSES = {
    vel3: { nome: 'Velocidade 3x', reais: 15, desc: 'Libera a velocidade 3x nas partidas', icone: '⏩' },
  };
  for (const k in AWL.GAMEPASSES) AWL.GAMEPASSES[k].esmeraldas = AWL.GAMEPASSES[k].reais * AWL.ESMERALDAS_POR_REAL; // 15 reais = 75
  /* troca de esmeraldas por gemas e ouro: 10.000 gemas = 100 esmeraldas • 100.000 ouro = 250 esmeraldas */
  AWL.TROCA_ESM = [
    { moeda: 'gemas', qtd: 1000, esmeraldas: 10 }, { moeda: 'gemas', qtd: 5000, esmeraldas: 50 }, { moeda: 'gemas', qtd: 10000, esmeraldas: 100 },
    { moeda: 'ouro', qtd: 10000, esmeraldas: 25 }, { moeda: 'ouro', qtd: 50000, esmeraldas: 125 }, { moeda: 'ouro', qtd: 100000, esmeraldas: 250 },
  ];
  /* Battle Pass: ganha XP DURANTE a partida (cada wave vencida) e no fim (vitória).
   * trilha grátis para todos; trilha premium para quem compra o passe. */
  AWL.PASSE = {
    nome: 'Battle Pass — Temporada 1', reais: 25, niveis: 30, xpNivel: 400,
    xpOnda: 10, xpLegend: 1.5, xpVitoria: 100,
    titulo: { id: 'mestre_passe', nome: 'Mestre do Passe' },
  };
  AWL.PASSE.esmeraldas = AWL.PASSE.reais * AWL.ESMERALDAS_POR_REAL; // 25 reais = 125
  AWL.TITULOS.mestre_passe = { nome: 'Mestre do Passe', fase: null, desc: '+10% de dano • farms +15% de ¥ (nível 30 do Battle Pass premium)', efeito: { dano: 0.10, renda: 0.15 } };
  /** recompensa de um nível do passe: { gratis, premium } */
  AWL.recompensaPasse = (n) => {
    const gratis = n % 5 === 0 ? { tokens: 5 + n / 5 } : n % 2 ? { ouro: 800 + n * 60 } : { comida: n < 15 ? 'ramen' : 'carne', qtd: 2 };
    let premium = { gemas: 120 + n * 10 };
    if (n % 5 === 0) premium = { gemas: 300 + n * 20, tokens: 15 };
    if (n === 10 || n === 20) premium = { pocao: 'sorte_grande', qtd: 1, gemas: 500 };
    if (n === 15 || n === 25) premium = { pocao: 'sorte', qtd: 2, tokens: 25 };
    if (n === AWL.PASSE.niveis) premium = { titulo: AWL.PASSE.titulo.id, gemas: 2000, tokens: 50 };
    return { gratis, premium };
  };

  /* ---------------- loja (preços em OURO) ---------------- */
  AWL.PRECO_COMIDA = { onigiri: 300, ramen: 1000, carne: 3200, senzu: 10000 };
  AWL.PRECO_POCAO = { sorte: 6000, sorte_grande: 15000 };
  AWL.PRECO_TOKEN = 2500;
  AWL.BUNDLE = {
    id: 'bundle_heroi', nome: 'Bundle do Herói do Tempo', ouro: 50000,
    conteudo: { gemas: 10000, tokens: 50, pocoes: { sorte: 5, sorte_grande: 2 } },
  };

  /* ---------------- EVENTO: A FLECHA ESTELAR ----------------
   * moeda do evento (Flechas) cai em TODA vitória (o mapa Morioh & Cairo dá mais), compra na Loja do Evento,
   * abre Cápsulas, compra skins e o Diavolo (Secreto exclusivo do evento). Missões do evento dão Flechas. */
  AWL.EVENTO = {
    nome: 'A Flecha Estelar', moeda: 'Flechas', icone: '🏹', cor: '#d0408a', fase: 'jojo',
    id: 'jojo', chave: 'evento', campo: 'flechas', campoPity: 'pityDiavolo', secreto: 'diavolo', capsulaNome: 'CÁPSULA DA FLECHA', capsulaIcone: '💊', mapaNome: 'Morioh & Cairo',
    ganho: { vitoria: 20, faseEvento: 55, legend: 2.5, ato: 3 },   // por vitória: base + ato; ×2,5 no Legend; o mapa do evento dá faseEvento
    capsula: { preco: 60, preco10: 540 },
    // sorteio da cápsula (peso relativo). skin: uma skin que ainda não tem (se tiver todas, vira gemas)
    premios: [
      { tipo: 'gemas', q: 60, peso: 30 },
      { tipo: 'ouro', q: 4000, peso: 22 },
      { tipo: 'tokens', q: 4, peso: 14 },
      { tipo: 'comida', id: 'carne', q: 2, peso: 9 },
      { tipo: 'estrela', id: 'amarela', q: 3, peso: 8 },
      { tipo: 'flechas', q: 45, peso: 8 },
      { tipo: 'pocao', id: 'sorte', q: 1, peso: 4 },
      { tipo: 'skin', peso: 3.5 },
      { tipo: 'secreto', peso: 0.5 },
    ],
    pityDiavolo: 150, // o Diavolo é garantido na 150ª cápsula sem ele
    loja: [
      { id: 'diavolo', tipo: 'personagem', pers: 'diavolo', preco: 2400, limite: 1, desc: 'Secreto exclusivo do evento' },
      { id: 'sk_jotaro', tipo: 'skin', skin: 'jotaro_branco', preco: 450, limite: 1 },
      { id: 'sk_dio', tipo: 'skin', skin: 'dio_vampiro', preco: 450, limite: 1 },
      { id: 'sk_giorno', tipo: 'skin', skin: 'giorno_azul', preco: 450, limite: 1 },
      { id: 'sk_kira', tipo: 'skin', skin: 'kira_kosaku', preco: 450, limite: 1 },
      { id: 'sk_josuke', tipo: 'skin', skin: 'josuke_branco', preco: 300, limite: 1 },
      { id: 'sk_polnareff', tipo: 'skin', skin: 'polnareff_rosa', preco: 200, limite: 1 },
      { id: 'gemas', tipo: 'gemas', q: 150, preco: 90, limite: 20, desc: '150 gemas' },
      { id: 'tokens', tipo: 'tokens', q: 6, preco: 50, limite: 30, desc: '6 trait tokens' },
      { id: 'estrelas', tipo: 'estrelas', q: { amarela: 4, azul: 1, vermelha: 1, rosa: 1 }, preco: 140, limite: 15, desc: '4 amarelas + 1 de cada cor' },
      { id: 'sorte', tipo: 'pocao', pocao: 'sorte', preco: 160, limite: 5, desc: 'Poção de Sorte' },
      { id: 'senzu', tipo: 'comida', comida: 'senzu', preco: 70, limite: 20, desc: 'Feijão Mágico (XP)' },
    ],
    missoes: [
      { id: 'ev_ondas', nome: 'Complete 150 waves', evento: 'onda', alvo: 150, flechas: 80 },
      { id: 'ev_especial', nome: 'Use o especial 40 vezes', evento: 'especial', alvo: 40, flechas: 60 },
      { id: 'ev_atos', nome: 'Vença 15 atos', evento: 'ato', alvo: 15, flechas: 120 },
      { id: 'ev_fase', nome: 'Conclua Morioh & Cairo', evento: 'fase_jojo', alvo: 1, flechas: 250 },
      { id: 'ev_legend', nome: 'Vença 5 atos do Legend Stage', evento: 'legend', alvo: 5, flechas: 200 },
      { id: 'ev_summon', nome: 'Faça 50 summons', evento: 'summon', alvo: 50, flechas: 100 },
      { id: 'ev_capsula', nome: 'Abra 20 cápsulas', evento: 'capsula', alvo: 20, flechas: 150 },
    ],
  };

  /* ---------------- EVENTO: O EXAME HUNTER ----------------
   * moeda: Placas (toda vitória; a Terra dos Caçadores dá mais). Loja, Sorteio do Presidente (cápsulas),
   * missões, skins, o Netero (Secreto exclusivo) e a TORRE CELESTIAL: sobrevivência sem fim — cada andar
   * (wave) vencido dá Placas, e bater recorde dá prêmio. */
  AWL.EVENTO_HXH = {
    id: 'hxh', nome: 'O Exame Hunter', moeda: 'Placas', icone: '🏷️', cor: '#2e9e4a', fase: 'hxh',
    chave: 'evento_hxh', campo: 'placas', campoPity: 'pity', secreto: 'netero', capsulaNome: 'SORTEIO DO PRESIDENTE', capsulaIcone: '🎲', mapaNome: 'a Terra dos Caçadores',
    ganho: { vitoria: 20, faseEvento: 55, legend: 2.5, ato: 3 },
    capsula: { preco: 60, preco10: 540 },
    premios: [
      { tipo: 'gemas', q: 60, peso: 30 },
      { tipo: 'ouro', q: 4000, peso: 22 },
      { tipo: 'tokens', q: 4, peso: 14 },
      { tipo: 'comida', id: 'carne', q: 2, peso: 9 },
      { tipo: 'estrela', id: 'amarela', q: 3, peso: 8 },
      { tipo: 'flechas', q: 45, peso: 8 },
      { tipo: 'pocao', id: 'sorte', q: 1, peso: 4 },
      { tipo: 'skin', peso: 3.5 },
      { tipo: 'secreto', peso: 0.5 },
    ],
    pityDiavolo: 150, // o Netero é garantido no 150º sorteio sem ele
    loja: [
      { id: 'netero', tipo: 'personagem', pers: 'netero', preco: 2600, limite: 1, desc: 'Secreto exclusivo do evento' },
      { id: 'sk_gon', tipo: 'skin', skin: 'gon_ilha', preco: 450, limite: 1 },
      { id: 'sk_killua', tipo: 'skin', skin: 'killua_assassino', preco: 450, limite: 1 },
      { id: 'sk_hisoka', tipo: 'skin', skin: 'hisoka_coringa', preco: 450, limite: 1 },
      { id: 'sk_kurapika', tipo: 'skin', skin: 'kurapika_terno', preco: 300, limite: 1 },
      { id: 'sk_leorio', tipo: 'skin', skin: 'leorio_medico', preco: 200, limite: 1 },
      { id: 'gemas', tipo: 'gemas', q: 150, preco: 90, limite: 20, desc: '150 gemas' },
      { id: 'tokens', tipo: 'tokens', q: 6, preco: 50, limite: 30, desc: '6 trait tokens' },
      { id: 'estrelas', tipo: 'estrelas', q: { amarela: 4, azul: 1, vermelha: 1, rosa: 1 }, preco: 140, limite: 15, desc: '4 amarelas + 1 de cada cor' },
      { id: 'sorte', tipo: 'pocao', pocao: 'sorte', preco: 160, limite: 5, desc: 'Poção de Sorte' },
      { id: 'senzu', tipo: 'comida', comida: 'senzu', preco: 70, limite: 20, desc: 'Feijão Mágico (XP)' },
    ],
    missoes: [
      { id: 'hx_ondas', nome: 'Complete 150 waves', evento: 'onda', alvo: 150, flechas: 80 },
      { id: 'hx_especial', nome: 'Use o especial 40 vezes', evento: 'especial', alvo: 40, flechas: 60 },
      { id: 'hx_atos', nome: 'Vença 15 atos', evento: 'ato', alvo: 15, flechas: 120 },
      { id: 'hx_fase', nome: 'Conclua a Terra dos Caçadores', evento: 'fase_hxh', alvo: 1, flechas: 250 },
      { id: 'hx_legend', nome: 'Vença 5 atos do Legend Stage', evento: 'legend', alvo: 5, flechas: 200 },
      { id: 'hx_torre', nome: 'Suba 60 andares na Torre Celestial', evento: 'andar', alvo: 60, flechas: 150 },
      { id: 'hx_torre30', nome: 'Chegue ao andar 30 da Torre numa subida só', evento: 'andar30', alvo: 1, flechas: 300 },
      { id: 'hx_capsula', nome: 'Faça 20 sorteios', evento: 'capsula_hxh', alvo: 20, flechas: 150 },
    ],
    /* TORRE CELESTIAL: waves sem fim no mapa Torre Celestial; os inimigos ficam mais fortes a cada andar */
    torre: { mapa: 'torre_a', porAndar: 3, chefeCada: 5, finalCada: 25,
      marcos: [{ andar: 10, gemas: 300 }, { andar: 20, gemas: 600 }, { andar: 30, gemas: 1000, tokens: 30 }, { andar: 40, gemas: 1500 }, { andar: 50, gemas: 3000, skin: 'netero_jovem' }] },
  };
  /* EVENTO A SELEÇÃO REAL (update 3.4): Insígnias em toda vitória (o Reino de Lugunica dá muito mais), loja, Sorteio da Seleção,
   * missões, skins, o Reinhard (Secreto exclusivo) e o CICLO DO RETORNO: waves sem fim como a Torre, mas quando a base cai
   * você VOLTA PELA MORTE ao último marco de 5 waves (2 vezes por tentativa). */
  AWL.EVENTO_RZ = {
    id: 'rz', nome: 'A Seleção Real', moeda: 'Insígnias', icone: '🔷', cor: '#7e57c2', fase: 'rezero',
    chave: 'evento_rz', campo: 'insignias', campoPity: 'pity', secreto: 'reinhard', capsulaNome: 'SORTEIO DA SELEÇÃO', capsulaIcone: '👑', mapaNome: 'o Reino de Lugunica',
    ganho: { vitoria: 20, faseEvento: 55, legend: 2.5, ato: 3 },
    capsula: { preco: 60, preco10: 540 },
    premios: [
      { tipo: 'gemas', q: 60, peso: 30 },
      { tipo: 'ouro', q: 4500, peso: 22 },
      { tipo: 'tokens', q: 4, peso: 14 },
      { tipo: 'comida', id: 'carne', q: 2, peso: 9 },
      { tipo: 'estrela', id: 'amarela', q: 3, peso: 8 },
      { tipo: 'flechas', q: 45, peso: 8 },
      { tipo: 'pocao', id: 'sorte', q: 1, peso: 4 },
      { tipo: 'skin', peso: 3.5 },
      { tipo: 'secreto', peso: 0.5 },
    ],
    pityDiavolo: 150, // o Reinhard é garantido no 150º sorteio sem ele
    loja: [
      { id: 'reinhard', tipo: 'personagem', pers: 'reinhard', preco: 2800, limite: 1, desc: 'Secreto exclusivo do evento' },
      { id: 'sk_emilia', tipo: 'skin', skin: 'emilia_branca', preco: 450, limite: 1 },
      { id: 'sk_rem', tipo: 'skin', skin: 'rem_gala', preco: 450, limite: 1 },
      { id: 'sk_ram', tipo: 'skin', skin: 'ram_gala', preco: 300, limite: 1 },
      { id: 'sk_beatrice', tipo: 'skin', skin: 'beatrice_rosa', preco: 300, limite: 1 },
      { id: 'sk_roswaal', tipo: 'skin', skin: 'roswaal_palhaco', preco: 450, limite: 1 },
      { id: 'gemas', tipo: 'gemas', q: 150, preco: 90, limite: 20, desc: '150 gemas' },
      { id: 'tokens', tipo: 'tokens', q: 6, preco: 50, limite: 30, desc: '6 trait tokens' },
      { id: 'estrelas', tipo: 'estrelas', q: { amarela: 4, azul: 1, vermelha: 1, rosa: 1 }, preco: 140, limite: 15, desc: '4 amarelas + 1 de cada cor' },
      { id: 'sorte', tipo: 'pocao', pocao: 'sorte', preco: 160, limite: 5, desc: 'Poção de Sorte' },
      { id: 'senzu', tipo: 'comida', comida: 'senzu', preco: 70, limite: 20, desc: 'Feijão Mágico (XP)' },
    ],
    missoes: [
      { id: 'rz_ondas', nome: 'Complete 150 waves', evento: 'onda', alvo: 150, flechas: 80 },
      { id: 'rz_especial', nome: 'Use o especial 40 vezes', evento: 'especial', alvo: 40, flechas: 60 },
      { id: 'rz_atos', nome: 'Vença 15 atos', evento: 'ato', alvo: 15, flechas: 120 },
      { id: 'rz_fase', nome: 'Conclua o Reino de Lugunica', evento: 'fase_rezero', alvo: 1, flechas: 250 },
      { id: 'rz_legend', nome: 'Vença 5 atos do Legend Stage', evento: 'legend', alvo: 5, flechas: 200 },
      { id: 'rz_ciclo', nome: 'Sobreviva a 60 waves no Ciclo do Retorno', evento: 'andar', alvo: 60, flechas: 150 },
      { id: 'rz_ciclo30', nome: 'Chegue à wave 30 do Ciclo numa tentativa só', evento: 'andar30', alvo: 1, flechas: 300 },
      { id: 'rz_retorno', nome: 'Volte pela Morte 10 vezes', evento: 'retorno', alvo: 10, flechas: 120 },
      { id: 'rz_capsula', nome: 'Faça 20 sorteios', evento: 'capsula_rz', alvo: 20, flechas: 150 },
    ],
    /* CICLO DO RETORNO: waves sem fim na Mansão; ao cair a base, volta ao último marco de 5 waves com a base cheia (retornos por tentativa) */
    torre: { nome: 'Ciclo do Retorno', icone: '🔁', unidade: 'wave', mapa: 'mansao_b', fase: 'rezero', porAndar: 3, chefeCada: 5, finalCada: 25, retornos: 2,
      aviso: 'CICLO DO RETORNO — VOCÊ VAI VOLTAR QUANTAS VEZES?',
      marcos: [{ andar: 10, gemas: 300 }, { andar: 20, gemas: 600 }, { andar: 30, gemas: 1000, tokens: 30 }, { andar: 40, gemas: 1500 }, { andar: 50, gemas: 3000, skin: 'subaru_mordomo' }] },
  };
  /* A Torre Celestial ganha nome/ícone para o modo infinito genérico */
  Object.assign(AWL.EVENTO_HXH.torre, { nome: 'Torre Celestial', icone: '🗼', unidade: 'andar', fase: 'hxh', aviso: 'TORRE CELESTIAL — ATÉ ONDE VOCÊ SOBE?' });
  /* EVENTOS ATIVOS. Os que acabaram continuam no save: a moeda que sobrou vira gemas (1:1) e o secreto do evento fica mais forte de presente.
   * Um Mundo Bizarro (AWL.EVENTO) acabou na 3.0 • O Exame Hunter (AWL.EVENTO_HXH) acabou na 3.4. */
  AWL.EVENTO.presente = 'o DIAVOLO ficou mais forte (dano, alcance, velocidade e o Epitáfio dura mais e deixa os inimigos mais vulneráveis).';
  AWL.EVENTO_HXH.presente = 'o NETERO ficou mais forte (mais dano e alcance, e a Bodhisattva de Mil Mãos dá mais golpes).';
  AWL.EVENTOS = [AWL.EVENTO_RZ];
  AWL.EVENTOS_ENCERRADOS = [AWL.EVENTO, AWL.EVENTO_HXH];
  /** evento pelo id (ativo ou encerrado) */
  AWL.evPorId = (id) => AWL.EVENTOS.concat(AWL.EVENTOS_ENCERRADOS).find((x) => x.id === id) || null;
  /** evento do modo infinito (modo.torre guarda o id; macros antigas guardam true → o evento ativo que tem modo infinito) */
  AWL.evTorre = (t) => (typeof t === 'string' && AWL.evPorId(t)) || AWL.EVENTOS.find((x) => x.torre) || AWL.EVENTO_HXH;
  /* SKINS: troca de cores do desenho (mesmo pixel art, paleta nova). Equipa no personagem (vale na forma ascendida também). */
  AWL.SKINS = {
    jotaro_branco:  { base: 'jotaro',    nome: 'Casaco Branco',      p: { C: '#e8e8f2', c: '#a4a4ba', D: '#ffffff', N: '#3a8a6a', n: '#1e5a42', H: '#e8e8f2', h: '#a4a4ba', I: '#ffffff' } },
    dio_vampiro:    { base: 'dio',       nome: 'Vampiro Clássico',   p: { Y: '#2a8a3a', y: '#145020', O: '#5ac070', B: '#3a1a1a', b: '#1e0a0a', G: '#c02a2a', g: '#701414' } },
    giorno_azul:    { base: 'giorno',    nome: 'Terno da Gangue',    p: { M: '#2a2a6a', m: '#14143a', N: '#4a4aa0' } },
    kira_kosaku:    { base: 'kira',      nome: 'Rosto Novo',         p: { V: '#4a6ab0', v: '#2a3a70', U: '#7a9ad8', G: '#e0e0e8', g: '#9a9aa8' } },
    josuke_branco:  { base: 'josuke',    nome: 'Marinheiro Branco',  p: { C: '#eef2f8', c: '#aab4c8', D: '#ffffff', N: '#2a4a8a', n: '#14284a' } },
    polnareff_rosa: { base: 'polnareff', nome: 'Cavaleiro de Prata', p: { B: '#8a2a5a', b: '#4a1030', Z: '#b04a80', C: '#dde4f2', c: '#9aa2bc', D: '#ffffff' } },
    gon_ilha:         { base: 'gon',      nome: 'Pescador da Ilha', loja: 700,   p: { G: '#2a64b0', g: '#163c74', V: '#5a94e0', O: '#e8e0c8', o: '#a89c80' } },
    killua_assassino: { base: 'killua',   nome: 'Herdeiro Zoldyck', loja: 700,   p: { W: '#3a2a4a', w: '#1e1428', L: '#5a4a6a', N: '#d8d8e0', n: '#9a9aa8', P: '#1e1a22', p: '#0c0a10', R: '#3a3442' } },
    hisoka_coringa:   { base: 'hisoka',   nome: 'Coringa Mágico', loja: 700,     p: { G: '#7a2aa8', g: '#4a1470', V: '#b870e8', B: '#2a2430', b: '#141018', J: '#4a4258' } },
    kurapika_terno:   { base: 'kurapika', nome: 'Guarda-costas', loja: 500,      p: { W: '#22222c', w: '#101016', L: '#3e3e4c', A: '#eeeef2', a: '#a8a8b4', Z: '#ffffff', Y: '#2a2a34', y: '#141418' } },
    leorio_medico:    { base: 'leorio',   nome: 'Doutor Leorio', loja: 400,      p: { C: '#eef0f4', c: '#a8aebc', D: '#ffffff', R: '#2a8a4a', r: '#145a2a' } },
    emilia_branca:    { base: 'emilia',   nome: 'Vestido da Neve',    p: { P: '#e8eef8', p: '#a8b4cc', Q: '#ffffff', Y: '#b3e5fc', y: '#4fc3f7' } },
    rem_gala:         { base: 'rem',      nome: 'Gala Azul',          p: { B: '#2a4aa8', b: '#16286a', Q: '#4a6ad8', W: '#e8eef8', w: '#9aa8c8' } },
    ram_gala:         { base: 'ram',      nome: 'Gala Rosa',          p: { B: '#a83a6a', b: '#6a1a3a', Q: '#d86a9a', W: '#fbe8f0', w: '#c8a0b4' } },
    beatrice_rosa:    { base: 'beatrice', nome: 'Biblioteca Proibida', p: { P: '#b89af0', p: '#7a5ab0', Q: '#e0d0ff' } },
    roswaal_palhaco:  { base: 'roswaal',  nome: 'Palhaço da Corte',   p: { R: '#c8302a', r: '#7a1410', Q: '#f06a4a', Y: '#3a9a4a', y: '#1e5a28' } },
    subaru_mordomo:   { base: 'subaru',   nome: 'Mordomo da Mansão', marco: true, p: { J: '#1a1a22', j: '#0a0a10', Q: '#f0f0f4', G: '#f0f0f4', g: '#a0a0ac', O: '#2a2a34', o: '#141418' } },
    netero_jovem:     { base: 'netero',   nome: 'Netero Jovem',       marco: true, p: { M: '#3a2a20', m: '#1e140e', W: '#2a2a3a', w: '#14141e', A: '#c03030', a: '#801818' } },
    /* SKINS DA LOJA (gemas) — para personagens de updates antigas */
    sung_branco:      { base: 'sung_jinwoo', nome: 'Traje Branco',     loja: 900,  p: { C: '#e6e9f2', c: '#a6abbd', D: '#ffffff', P: '#d6dae6', p: '#9a9fb2', Q: '#f2f4fa', R: '#c8ccd8', r: '#8a8fa2', U: '#e6e9f2' } },
    goku_whis:        { base: 'goku',        nome: 'Treino com Whis',  loja: 800,  p: { O: '#3a68c8', o: '#22408a', Q: '#6a92e8', B: '#ff8a1f', b: '#c75e0a' } },
    naruto_hokage:    { base: 'naruto',      nome: 'Capa de Hokage',   loja: 800,  p: { O: '#f2f0ea', o: '#bcb8ac', Q: '#ffffff', B: '#ff6a1a', b: '#c04a0a' } },
    luffy_gear5:      { base: 'luffy',       nome: 'Gear 5',           loja: 1200, p: { H: '#f4f4f8', h: '#b8b8c8', I: '#ffffff', R: '#f2f0f4', r: '#c0bcc8', Q: '#ffffff', B: '#e0dce6', b: '#a8a4b0', F: '#ffffff' } },
    ichigo_vasto:     { base: 'ichigo',      nome: 'Vasto Lorde',      loja: 1000, p: { X: '#f0f0f4', x: '#b0b0bc', Z: '#ffffff', B: '#3a3a48', b: '#1c1c24' } },
    vegeta_ego:       { base: 'vegeta',      nome: 'Ultra Ego',        loja: 1000, p: { H: '#6a2a9a', h: '#3a1060', I: '#a86ae0', E: '#ff60c0', e: '#c02a8a' } },
    meliodas_capitao: { base: 'meliodas',    nome: 'Capitão (4 Cavaleiros)', loja: 900, p: { B: '#2a3a8a', b: '#16205a', G: '#c62838', g: '#7a1018', P: '#2a2a30', p: '#141418' } },
    escanor_orgulho:  { base: 'escanor',     nome: 'Terno do Orgulho', loja: 900,  p: { W: '#6a3aa0', w: '#3e2068', L: '#9a6ad0', P: '#eceae4', p: '#a8a49a' } },
    ban_couro:        { base: 'ban',         nome: 'Couro Negro',      loja: 700,  p: { R: '#2e2e36', r: '#16161c', Q: '#55555f' } },
    king_rei:         { base: 'king',        nome: 'Rei das Fadas',    loja: 700,  p: { G: '#eeeee4', g: '#aeae9e', L: '#ffffff', P: '#c8a040', p: '#8a6a20' } },
    diane_rainha:     { base: 'diane',       nome: 'Rainha dos Gigantes', loja: 700, p: { L: '#2e8a5a', l: '#185a36', Q: '#6ac08a' } },
    elizabeth_deusa:  { base: 'elizabeth',   nome: 'Deusa Desperta',   loja: 800,  p: { L: '#8ab8ff', l: '#4a78c8', Q: '#c8e0ff', B: '#eef0f8', b: '#aab0c4', E: '#ffb300' } },
    broly_super:      { base: 'broly',       nome: 'Broly Super',      loja: 900,  p: { C: '#2a2a30', c: '#141418', D: '#4a4a56', R: '#2aa84a', r: '#14602a' } },
    madara_vermelho:  { base: 'madara',      nome: 'Armadura Vermelha', loja: 700, p: { U: '#8a1e26', u: '#520c12', V: '#b8484a' } },
  };
})(window.AWL);
