/* =====================================================================
 * COMBATE_ANIM — animação de combate das unidades e inimigos (SÓ VISUAL).
 *
 * A lógica do TD não muda: o dano continua saindo no tick do td.atacar() (co-op lockstep intacto).
 * A animação é calculada a partir do tempo da lógica:
 *   - PREPARAÇÃO: quando falta pouco para a recarga (u.cd) e há alvo no alcance, o golpe começa ANTES,
 *     de modo que o IMPACTO (chegada da investida / do projétil) cai exatamente no tick do dano;
 *   - IMPACTO + COMBO: no tick do dano (u.atkT) nascem os efeitos; golpes extras só visuais;
 *   - RECUPERAÇÃO: volta para a posição lógica (u.x/u.y, que nunca muda) e para a guarda.
 * O deslocamento é um offset de desenho: alcance, colisão e grade continuam os da posição lógica.
 * Cada personagem tem um kit (estilo de luta) com variações sorteadas por peso, sem repetir em sequência.
 * ===================================================================== */
(function (AWL) {
  'use strict';
  const TAU = Math.PI * 2;
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = { out: (k) => 1 - (1 - k) * (1 - k), in: (k) => k * k, io: (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2), back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------------- VARIAÇÕES (golpes) por kit ----------------
   * mov: dash (investida até o alvo) | passo (avança uma parte) | salto (arco no ar) | blink (some e reaparece)
   *      | mergulho (sobe e desce em diagonal) | fixo (no lugar) | pulinho (salta no lugar e lança)
   * vfx: o efeito do impacto; combo: golpes visuais em sequência; volta: dash | pulo (mortal pra trás) | blink
   * proj: projétil que viaja durante a preparação e chega no tick do dano; n = quantos */
  const V = {
    adagas: [
      { mov: 'dash', vfx: 'xcorte', combo: 2, volta: 'pulo', peso: 3 },
      { mov: 'dash', vfx: 'rajada', combo: 4, volta: 'dash', peso: 2 },
      { mov: 'blink', vfx: 'xcorte', combo: 3, volta: 'blink', peso: 2 },
      { mov: 'dash', vfx: 'giro', combo: 1, giro: 1, volta: 'pulo', peso: 1 },
    ],
    espada: [
      { mov: 'passo', alc: 0.7, vfx: 'arcoH', combo: 1, volta: 'dash', peso: 3 },
      { mov: 'passo', alc: 0.7, vfx: 'arcoV', combo: 1, volta: 'dash', peso: 2 },
      { mov: 'dash', vfx: 'estocada', combo: 1, volta: 'pulo', peso: 1 },
      { mov: 'dash', vfx: 'duplo', combo: 2, volta: 'dash', peso: 2 },
    ],
    pesada: [ // espada grande / golpe pesado
      { mov: 'passo', alc: 0.55, vfx: 'arcoV', combo: 1, peso: 2, pesado: 1, volta: 'dash' },
      { mov: 'salto', alc: 0.7, vfx: 'arcoV', combo: 1, peso: 2, pesado: 1, volta: 'pulo', tremor: 1 },
      { mov: 'passo', alc: 0.55, vfx: 'arcoH', combo: 1, peso: 1, pesado: 1, volta: 'dash' },
    ],
    punho: [
      { mov: 'dash', vfx: 'socos', combo: 3, volta: 'dash', peso: 3 },
      { mov: 'dash', vfx: 'gancho', combo: 1, sobe: 1, volta: 'pulo', peso: 2 },
      { mov: 'dash', vfx: 'chute', combo: 1, giro: 1, volta: 'dash', peso: 2 },
    ],
    stand: [ // JoJo: o stand soca em rajada (ORA ORA)
      { mov: 'passo', alc: 0.55, vfx: 'barragem', combo: 6, volta: 'dash', peso: 3 },
      { mov: 'dash', vfx: 'socos', combo: 3, volta: 'dash', peso: 2 },
      { mov: 'passo', alc: 0.5, vfx: 'gancho', combo: 1, volta: 'dash', peso: 1 },
    ],
    estica: [ // Luffy: braço de borracha
      { mov: 'fixo', vfx: 'estica', combo: 1, peso: 3 },
      { mov: 'fixo', vfx: 'gatling', combo: 5, peso: 2 },
      { mov: 'dash', vfx: 'socos', combo: 2, volta: 'pulo', peso: 1 },
    ],
    pesado: [ // corpos grandes: saltam e esmagam, socam o chão, avançam de ombro
      { mov: 'salto', alc: 0.75, vfx: 'tremor', combo: 1, volta: 'pulo', peso: 3, tremor: 1 },
      { mov: 'fixo', vfx: 'pancada', combo: 1, peso: 2, tremor: 1 },
      { mov: 'dash', alc: 0.75, vfx: 'investida', combo: 1, volta: 'dash', peso: 2 },
    ],
    dragao: [ // Kaido: cabeça, corpo e cauda; golpes amplos
      { mov: 'passo', alc: 0.35, vfx: 'mordida', combo: 1, peso: 2, volta: 'dash' },
      { mov: 'fixo', vfx: 'sopro', proj: 'fogo', n: 1, peso: 2 },
      { mov: 'passo', alc: 0.3, vfx: 'cauda', combo: 1, peso: 1, volta: 'dash', tremor: 1 },
    ],
    fera: [ // garras, botes, mergulhos
      { mov: 'salto', alc: 1, vfx: 'garras', combo: 2, volta: 'pulo', peso: 3 },
      { mov: 'dash', vfx: 'garras', combo: 3, volta: 'dash', peso: 2 },
      { mov: 'mergulho', vfx: 'garras', combo: 1, volta: 'pulo', peso: 2 },
    ],
    ki: [
      { mov: 'fixo', vfx: 'proj', proj: 'bola', n: 1, peso: 3 },
      { mov: 'fixo', vfx: 'proj', proj: 'bola', n: 3, peso: 2 },
      { mov: 'dash', alc: 0.85, vfx: 'socos', combo: 2, volta: 'dash', peso: 1 },
    ],
    magia: [
      { mov: 'fixo', vfx: 'proj', proj: 'orbe', n: 1, circulo: 1, peso: 3 },
      { mov: 'fixo', vfx: 'runa', circulo: 1, peso: 2 },
      { mov: 'fixo', vfx: 'proj', proj: 'estilhaco', n: 3, circulo: 1, peso: 2 },
    ],
    tiro: [
      { mov: 'fixo', vfx: 'proj', proj: 'bala', n: 1, recuo: 3, peso: 3 },
      { mov: 'fixo', vfx: 'proj', proj: 'bala', n: 3, recuo: 2, peso: 2 },
      { mov: 'pulinho', vfx: 'proj', proj: 'bala', n: 2, recuo: 2, peso: 1 },
    ],
    arco: [
      { mov: 'fixo', vfx: 'proj', proj: 'flecha', n: 1, recuo: 1, peso: 3 },
      { mov: 'fixo', vfx: 'proj', proj: 'flecha', n: 3, recuo: 1, peso: 2 },
      { mov: 'pulinho', vfx: 'proj', proj: 'flecha', n: 1, recuo: 1, peso: 1 },
    ],
    arremesso: [ // cartas, facas, shurikens, kunais
      { mov: 'fixo', vfx: 'proj', proj: 'shuriken', n: 1, peso: 2 },
      { mov: 'pulinho', vfx: 'proj', proj: 'shuriken', n: 3, peso: 2 },
      { mov: 'blink', vfx: 'xcorte', combo: 1, volta: 'blink', peso: 1 },
    ],
    chute: [ // Sanji
      { mov: 'dash', vfx: 'chute', combo: 3, giro: 1, volta: 'pulo', peso: 3 },
      { mov: 'salto', alc: 1, vfx: 'chuteDesce', combo: 1, volta: 'pulo', peso: 2 },
    ],
    areia: [ // Gaara: a areia ataca, ele não se mexe
      { mov: 'fixo', vfx: 'proj', proj: 'areia', n: 1, peso: 3 },
      { mov: 'fixo', vfx: 'caixao', peso: 2 },
    ],
    sombra_fio: [ // Shikamaru: sombra corre pelo chão
      { mov: 'fixo', vfx: 'proj', proj: 'sombra', n: 1, peso: 3 },
      { mov: 'fixo', vfx: 'proj', proj: 'sombra', n: 2, peso: 1 },
    ],
  };

  /* ---------------- quem luta como ----------------
   * kit, cor do efeito, proj (tipo do projétil desse personagem), voa (fica flutuando), grande (sprite grande) */
  const K = {};
  const def = (kit, ids, x) => { for (const id of ids.split(' ')) K[id] = Object.assign({ kit }, x || {}); };
  def('adagas', 'sung_jinwoo sung_jinwoo_warlord', { cor: '#8a5cff', cor2: '#4dd0ff' });
  def('adagas', 'killua', { cor: '#7fd8ff', cor2: '#ffffff' });
  def('adagas', 'feitan', { cor: '#ff4d6a' });
  def('adagas', 'cha_haein', { cor: '#ffe08a' });
  def('adagas', 'elsa felt', { cor: '#e0e0ff' });
  def('espada', 'igris sombra_igris', { cor: '#ff3b3b', cor2: '#ffb0b0' });
  def('espada', 'zoro', { cor: '#9cff9c' });
  def('espada', 'ichigo', { cor: '#ff5a3c', cor2: '#1a1a2a' });
  def('espada', 'sasuke', { cor: '#9ad8ff' });
  def('espada', 'rukia toshiro', { cor: '#c8f4ff' });
  def('espada', 'renji', { cor: '#ff6b4a' });
  def('espada', 'byakuya', { cor: '#ffb8d8' });
  def('espada', 'aizen', { cor: '#d0b0ff' });
  def('espada', 'trunks', { cor: '#b8e0ff' });
  def('espada', 'meliodas', { cor: '#5aff9a' });
  def('espada', 'zeldris estarossa', { cor: '#c02040' });
  def('espada', 'reinhard julius wilhelm crusch', { cor: '#fff2a0' });
  def('espada', 'law', { cor: '#7fd0ff' });
  def('espada', 'polnareff', { cor: '#e8e8ff' });
  def('espada', 'gilthunder', { cor: '#ffe24a' });
  def('espada', 'cavaleiro_sagrado guarda_real cavaleiro_gate', { cor: '#ffffff' });
  def('pesada', 'yamamoto', { cor: '#ff7a1f' });
  def('pesada', 'galand howzer', { cor: '#ffd07a' });
  def('estica', 'luffy', { cor: '#ffffff' });
  def('stand', 'jotaro josuke giorno diavolo pucci okuyasu vanilla_ice', { cor: '#c48aff' });
  def('punho', 'joseph', { cor: '#ffd54f' });
  def('punho', 'gon', { cor: '#9cff7a' });
  def('punho', 'rock_lee', { cor: '#9cff7a' });
  def('punho', 'neji', { cor: '#d8f0ff' });
  def('punho', 'naruto', { cor: '#4dc8ff', clone: 1 });
  def('punho', 'kakashi', { cor: '#9ad8ff' });
  def('punho', 'leorio knuckle zushi yamcha subaru kurapika derieri ban ace chopper goblin_gate', { cor: '#ffffff' });
  def('punho', 'rem', { cor: '#9ad8ff' });
  def('pesado', 'tank sombra_tank', { cor: '#6ec8ff', grande: 1 });
  def('pesado', 'escanor', { cor: '#ffb300' });
  def('pesado', 'diane griamore rom urugarum guerreiro_pilar youpi uvogin chad alto_orc fraudrin thomas_andre baran netero sakura', { cor: '#ffd27a' });
  def('pesado', 'barba_branca', { cor: '#ffffff' });
  def('pesado', 'madara', { cor: '#ff5a3c' });
  def('pesada', 'kaido', { cor: '#c48aff' });
  def('dragao', 'kaido_evo', { cor: '#ff8a1f', grande: 1 });
  def('fera', 'beru sombra_beru', { cor: '#b48cff', cor2: '#4dd0ff' });
  def('fera', 'pitou meruem', { cor: '#ffffff' });
  def('fera', 'garfiel cheetu hollow zumbi_vampiro formiga_soldado formiga_alada formiga_quimera demonio_alado demonio_cinza demonio_vermelho', { cor: '#ff6060' });
  def('ki', 'goku vegetto', { cor: '#4dc8ff', voa: 1 });
  def('ki', 'vegeta', { cor: '#ffe14a', voa: 1 });
  def('ki', 'gohan piccolo kuririn tenshinhan', { cor: '#ffe680', voa: 1 });
  def('ki', 'broly', { cor: '#5aff5a', voa: 1 });
  def('ki', 'soldado_freeza', { cor: '#ff5ac8' });
  def('magia', 'emilia', { cor: '#9ae6ff', proj: 'estilhaco' });
  def('magia', 'beatrice', { cor: '#c88aff' });
  def('magia', 'merlin', { cor: '#c88aff', voa: 1 });
  def('magia', 'roswaal', { cor: '#ff6a3c', proj: 'fogo', voa: 1 });
  def('magia', 'ram', { cor: '#ffb0d8' });
  def('magia', 'elizabeth orihime kaioshin felix', { cor: '#fff2a0' });
  def('magia', 'satella rei_demonio janemba pouf sombra cultista petelgeuse regulus', { cor: '#c040ff' });
  def('magia', 'choi_jongin', { cor: '#ff7a1f', proj: 'fogo' });
  def('magia', 'tusk sombra_tusk', { cor: '#9cff5a', proj: 'fogo' });
  def('magia', 'kira koichi pet_shop dio baleia_branca kaguya', { cor: '#ff8ad8' });
  def('tiro', 'mista marinheiro', { cor: '#ffe680' });
  def('tiro', 'franky', { cor: '#ffe680', proj: 'canhao' });
  def('tiro', 'usopp', { cor: '#ffe680', proj: 'pedra' });
  def('tiro', 'kakyoin', { cor: '#5aff9a', proj: 'esmeralda' });
  def('arco', 'uryu gowther pokkle', { cor: '#9ad8ff' });
  def('arremesso', 'hisoka', { cor: '#ff5ac8', proj: 'carta' });
  def('arremesso', 'king', { cor: '#9cff7a', proj: 'lanca' });
  def('arremesso', 'ninja_generico', { cor: '#ffffff' });
  def('chute', 'sanji', { cor: '#ff9a3c' });
  def('areia', 'gaara', { cor: '#e8c070' });
  def('sombra_fio', 'shikamaru', { cor: '#2a1a3a' });
  const ACRO = new Set(['adagas', 'punho', 'stand', 'estica', 'chute', 'fera', 'arremesso', 'ki']); // fazem mortal na volta
  const PADRAO = { briga: 'punho', espada: 'espada', ki: 'ki', tiro: 'tiro', ninja: 'arremesso', perna: 'chute', arma: 'pesado' };

  /** kit de um personagem (cacheado em d) */
  function kitDe(d) {
    if (d._kit) return d._kit;
    const id = (d.base || d.id).replace(/_evo$/, '');
    let k = K[d.id] || K[id] || K[id.replace(/^sombra_/, '')];
    if (!k) k = { kit: PADRAO[d.estilo] || 'punho' };
    const m = AWL.SPRITES_PX && (AWL.SPRITES_PX[d.id] || AWL.SPRITES_PX[id]);
    const acro = ACRO.has(k.kit) && !k.grande;
    const cor = k.cor || (m && m.efeito) || (d.especial && d.especial.cor) || '#ffffff';
    d._kit = Object.assign({}, k, { acro, cor, cor2: k.cor2 || '#ffffff', vs: V[k.kit] || V.punho });
    return d._kit;
  }

  /** altura do sprite na tela (para mirar a mão, centro de giro e tamanho dos efeitos) */
  function altura(d, escala) {
    if (d._alt == null) {
      let a = 28;
      try {
        const H = AWL.spritesHD;
        if (H && H.tem(d)) { const q = H.quadro(d, 'parado', 0, false), fz = H.fator(d) / 2; a = q._h2 ? (q._ay - 3) * fz : 26; }
      } catch (e) { /* sem canvas (testes) */ }
      d._alt = lim(a, 14, 90);
    }
    return d._alt * (escala || 1);
  }

  /* ---------------- tempos de um golpe (em segundos da LÓGICA) ---------------- */
  function plano(u, v) {
    const R = Math.max(0.12, (u.a && u.a.recarga) || 1);
    const A = lim(R * 0.38, 0.08, v.pesado || v.tremor ? 0.42 : 0.32); // preparação (antes do dano)
    const livre = Math.max(0.06, R - A - 0.02);                           // tempo até a próxima preparação
    const combo = v.combo || 1, hold0 = 0.05 + (combo - 1) * 0.07;
    const H = Math.min(hold0, livre * 0.55);                               // impacto + combo no alvo
    const Rv = lim(livre - H, 0.05, v.volta === 'pulo' ? 0.26 : 0.2);      // volta
    return { A, H, Rv, combo: Math.max(1, Math.min(combo, Math.round(H / 0.06) + 1)) };
  }

  /** escolhe a próxima variação: peso, sem repetir a anterior (só visual, Math.random não afeta a lógica) */
  function sortear(kit, ultimo) {
    const vs = kit.vs; let tot = 0;
    const ps = vs.map((v, i) => { const p = (v.peso || 1) * (i === ultimo && vs.length > 1 ? 0.25 : 1); tot += p; return p; });
    let r = Math.random() * tot;
    for (let i = 0; i < vs.length; i++) { r -= ps[i]; if (r <= 0) return i; }
    return 0;
  }

  /* ---------------- efeitos (lista própria do desenho; relógio = ticks da partida, então pausa congela) ---------------- */
  function fxs(td) { if (!td._fxA || td._fxT > td.t) td._fxA = []; td._fxT = td.t; return td._fxA; }
  function fx(td, o) { const l = fxs(td); if (l.length > 260) l.splice(0, 40); o.t0 = td.t; l.push(o); return o; }
  const poucos = (td) => td.unidades.length + td.inimigos.length > 90; // partida lotada: menos enfeite

  /** o ponto de chegada da investida: ao lado do alvo, no lado de quem ataca */
  function chegada(u, ax, ay, v, kit) {
    let dx = ax - u.x, dy = ay - u.y;
    const dist = Math.hypot(dx, dy) || 1, gap = kit.grande ? 16 : 10;
    let k = v.alc != null ? v.alc : 1;
    if (v.mov === 'fixo' || v.mov === 'pulinho') k = 0;
    const max = Math.max(0, dist - gap) * k, d = Math.min(max, 90);
    return { x: dx / dist * d, y: dy / dist * d * 0.9, dist };
  }

  /* =================================================================
   * POSE: função pura do tempo → deslocamento, squash/stretch, giro, alfa, quadro.
   * dtv = "quanto tempo atrás" (para os rastros/afterimages).
   * ================================================================= */
  function pose(td, u, dtv) {
    const kit = kitDe(u.d), agora = td.t / 60 - dtv;
    const p = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, alfa: 1, anim: 'parado', f: u.f, fase: 'idle', lado: u.lado };
    const fasePh = (u.x * 0.37 + u.y * 0.11) % TAU;

    // ESPECIAL: preparação → salto → pose de poder → aterrissa
    if (u.espT0 != null) {
      const s = agora - u.espT0 / 60;
      if (s >= 0 && s < 1.0) {
        p.fase = 'esp'; p.anim = 'especial'; p.f = Math.floor(s * 8) % 2;
        const pesado = kit.kit === 'pesado' || kit.kit === 'dragao' || kit.grande;
        if (s < 0.25) { const k = ease.out(s / 0.25); p.sy = 1 - 0.14 * k; p.sx = 1 + 0.1 * k; p.anim = 'ataque'; p.f = 0; }
        else if (s < 0.42) { const k = ease.out((s - 0.25) / 0.17); p.y = pesado ? -3 * k : -9 * k; p.sy = 1.14 - 0.1 * k; p.sx = 0.9 + 0.08 * k; }
        else if (s < 0.82) { p.y = (pesado ? -3 : -9) + Math.sin((s - 0.42) * 18) * 0.8; p.sy = 1.04; p.sx = 0.98; }
        else { const k = (s - 0.82) / 0.18; p.y = (pesado ? -3 : -9) * (1 - ease.in(k)); if (k > 0.75) { p.sy = 0.9; p.sx = 1.08; } }
        return p;
      }
    }

    // GOLPE em andamento (depois do dano): impacto, combo e volta
    const v1 = u._vAt != null ? kit.vs[u._vAt] : null;
    if (u.atkT != null && v1) {
      const s = agora - u.atkT / 60, pl = plano(u, v1);
      if (s >= 0 && s < pl.H + pl.Rv) {
        const ch = chegada(u, u.alvoX, u.alvoY, v1, kit);
        const ld = u.alvoX >= u.x ? 1 : -1; p.lado = ld;
        p.anim = 'ataque'; p.f = 1;
        if (s < pl.H) { // no alvo: impacto e combo
          p.fase = 'hit';
          const n = pl.combo, i = Math.min(n - 1, Math.floor(s / pl.H * n)), ks = (s / pl.H * n) % 1;
          p.x = ch.x + (n > 1 ? (i % 2 ? -2 : 2) * ld * (1 - ks) : 0); p.y = ch.y + (v1.sobe ? -6 * Math.sin(Math.min(1, s / pl.H) * Math.PI) : 0);
          p.f = ks < 0.35 && n > 1 ? 0 : 1;
          if (s < 0.05) { p.sx = 1.12; p.sy = 0.9; } // hit stop: segura o quadro do golpe, achatado
          if (v1.giro) p.rot = ld * TAU * ease.out(Math.min(1, s / Math.max(0.08, pl.H)));
          if (v1.mov === 'blink') p.alfa = 1;
          if (v1.recuo) { const k = Math.max(0, 1 - s / 0.12); p.x -= ld * v1.recuo * k; p.rot = -ld * 0.08 * k; }
          if (v1.vfx === 'pancada' || v1.vfx === 'tremor') { p.sy = 0.86; p.sx = 1.12; }
          if (v1.mov === 'pulinho') p.y = -4 * (1 - s / pl.H);
        } else { // volta para a posição lógica
          p.fase = 'volta';
          const k = (s - pl.H) / pl.Rv;
          p.f = k < 0.4 ? 1 : 0; if (k > 0.6) p.anim = 'parado';
          if (v1.volta === 'blink') { p.alfa = k < 0.5 ? 1 - k * 2 : (k - 0.5) * 2; const kk = k < 0.5 ? 0 : 1; p.x = ch.x * (1 - kk); p.y = ch.y * (1 - kk); }
          else if (v1.volta === 'pulo') { const e = ease.io(k); p.x = ch.x * (1 - e); p.y = ch.y * (1 - e) - Math.sin(k * Math.PI) * (kit.grande ? 4 : 10); if (Math.hypot(ch.x, ch.y) > 8 && kit.acro) p.rot = -ld * TAU * e; else if (!kit.acro && k < 0.5) { p.sy = 1.05; p.sx = 0.97; } }
          else { const e = ease.out(k); p.x = ch.x * (1 - e); p.y = ch.y * (1 - e); if (k < 0.5 && Math.hypot(ch.x, ch.y) > 6) { p.sx = 1.06; p.sy = 0.95; } }
          if (k > 0.85 && Math.hypot(ch.x, ch.y) > 6) { p.sy = 0.93; p.sx = 1.05; } // aterrissa
        }
        return p;
      }
    }

    // PREPARAÇÃO: o golpe começa antes, para o impacto cair no tick do dano
    const pr = u._prep;
    if (pr && pr.alvo && pr.v != null && u.cd != null) {
      const v = kit.vs[pr.v], pl = plano(u, v), tl = u.cd + dtv;
      if (tl <= pl.A && tl >= 0) {
        const k = 1 - tl / pl.A, ch = chegada(u, pr.ax, pr.ay, v, kit), ld = pr.ax >= u.x ? 1 : -1;
        p.lado = ld; p.fase = 'prep'; p.anim = 'ataque'; p.f = 0; p.k = k;
        const kc = Math.min(1, k / 0.45); // agacha / recolhe
        if (v.mov === 'fixo' || v.mov === 'pulinho') {
          p.sy = 1 - 0.07 * kc; p.sx = 1 + 0.05 * kc; p.x = -ld * 1.5 * kc;
          if (v.mov === 'pulinho' && k > 0.45) { const kj = (k - 0.45) / 0.55; p.y = -Math.sin(kj * Math.PI * 0.5) * 5; p.sy = 1.06; p.sx = 0.96; }
          if (k > 0.8) { p.f = 1; p.x = ld * 1.5; } // solta
        } else if (k < 0.45) { // antecipação: inclina pra trás e agacha
          p.sy = 1 - (v.pesado || kit.grande ? 0.14 : 0.1) * kc; p.sx = 1 + 0.08 * kc; p.x = -ld * (kit.grande ? 2 : 3) * ease.out(kc);
        } else { // execução: investida / salto / sumiço
          const kd = (k - 0.45) / 0.55;
          if (v.mov === 'blink') { p.alfa = kd < 0.5 ? 1 - kd * 2 : (kd - 0.5) * 2; const kk = kd < 0.5 ? 0 : 1; p.x = ch.x * kk; p.y = ch.y * kk; }
          else if (v.mov === 'salto') { const e = ease.io(kd); p.x = ch.x * e; p.y = ch.y * e - Math.sin(kd * Math.PI) * (kit.grande ? 12 : 16); p.sy = 1.1; p.sx = 0.93; if (v.giro || (!kit.grande && kit.kit === 'fera')) p.rot = ld * 0.5 * Math.sin(kd * Math.PI); }
          else if (v.mov === 'mergulho') { const e = ease.in(kd); p.x = ch.x * e; p.y = ch.y * e - (1 - e) * 22 * Math.min(1, kd * 3); p.rot = ld * 0.5 * e; }
          else { const e = ease.in(kd); p.x = ch.x * e; p.y = ch.y * e; p.sx = 1.14; p.sy = 0.92; p.rot = ld * 0.12; }
          p.f = kd > 0.7 ? 1 : 0;
        }
        return p;
      }
    }

    // IDLE: respiração, guarda de luta com inimigo perto, flutuar, pequenos ajustes
    const t = agora + fasePh;
    const perto = u._perto;
    let amp = 0.014, per = 2.4;
    if (kit.kit === 'pesado' || kit.kit === 'dragao' || kit.grande) { amp = 0.022; per = 3.0; }
    else if (kit.kit === 'fera') { amp = 0.02; per = 1.3; }
    const br = Math.sin(t * TAU / per);
    p.sy = 1 + amp * br; p.sx = 1 - amp * 0.5 * br;
    if (perto && (kit.kit === 'adagas' || kit.kit === 'punho' || kit.kit === 'stand' || kit.kit === 'chute' || kit.kit === 'espada')) {
      p.y = -Math.abs(Math.sin(t * 4.2)) * 1.1; // guarda: saltitando na ponta dos pés
    }
    if (kit.voa) p.y -= 2 + Math.sin(t * 2.1) * 1.2;
    // ajuste de postura de vez em quando (a cada ~6 s, 0,4 s)
    const ciclo = (t % 6.3) / 6.3;
    if (ciclo > 0.93) { const k = (ciclo - 0.93) / 0.07, w = Math.sin(k * Math.PI); if (hash(Math.floor(t / 6.3) + fasePh) > 0.5) { p.sy -= 0.05 * w; p.sx += 0.04 * w; } else p.x += (u.lado || 1) * w; }
    return p;
  }

  /* =================================================================
   * DESENHO de uma unidade (chamado pelo td.desenharUnidade no lugar do sprite parado)
   * ================================================================= */
  function desenharUnidade(td, c, u, op) {
    const kit = kitDe(u.d), esc = (op && op.escala) || 1;
    if (!u.a || u.a.farm) { AWL.sprites.desenhar(c, u.d, u.anim, u.f, u.x, u.y + 6, u.lado, op); return; }
    // inimigo por perto (guarda de luta) e alvo previsto da próxima preparação: barato, só a cada poucos ticks / na janela
    if (td.t % 6 === 0 || u._perto == null) u._perto = td.inimigos.some((e) => !e.morto && (e.x - u.x) ** 2 + (e.y - u.y) ** 2 < (u.a.alcance * 16 + 24) ** 2);
    novoGolpe(td, u, kit);
    prever(td, u, kit);
    const p = pose(td, u, 0), vfx = !u.semVfx; // Unit Manager: VFX desligado = só o corpo anima
    // ESPECIAL: aura que sobe na preparação e explode quando solta
    if (p.fase === 'esp' && vfx) especialFx(td, c, u, kit, (td.t - u.espT0) / 60);
    // rastro (afterimages) nas investidas
    const rapido = vfx && ((p.fase === 'prep' && p.k > 0.45) || p.fase === 'volta');
    if (rapido && !poucos(td)) {
      for (let i = 3; i >= 1; i--) {
        const g = pose(td, u, i * 0.022);
        if (Math.hypot(g.x - p.x, g.y - p.y) < 2 || g.alfa < 0.3) continue;
        AWL.sprites.desenhar(c, u.d, g.anim, g.f, u.x + g.x, u.y + 6 + g.y, g.lado, { escala: esc, sx: g.sx, sy: g.sy, rot: g.rot, rotY: altura(u.d, esc) / 2, alfa: 0.4 - i * 0.1, sombra: true });
      }
      if (kit.clone && p.fase === 'prep' && td.t % 2 === 0) td.particula(u.x + p.x, u.y + p.y, 0, -10, '#ffffff', 0.25, 2, 0);
    }
    // círculo mágico sob os pés na preparação
    const v = p.fase === 'prep' ? kit.vs[u._prep.v] : null;
    if (v && v.circulo && vfx) circuloMagico(c, u.x, u.y + 6, 9 + p.k * 3, kit.cor, td.t, p.k);
    // carga na mão (ki / magia / tiro) e projéteis em voo: desenhados depois de todos, por cima
    if (v && v.proj && vfx) projeteis(td, u, kit, v, p);
    u._vx = p.x; u._vy = p.y;
    AWL.sprites.desenhar(c, u.d, p.anim, p.f, u.x + p.x, u.y + 6 + p.y, p.lado, Object.assign({}, op, { sx: p.sx, sy: p.sy, rot: p.rot, rotY: altura(u.d, esc) / 2, alfa: (op && op.alfa != null ? op.alfa : 1) * p.alfa }));
    if (vfx) golpeFx(td, u, kit, p);
  }

  /** escolhe a variação e o alvo previsto quando a preparação começa */
  function prever(td, u, kit) {
    if (!u._prep || u._prep.v == null) u._prep = { v: sortear(kit, u._vAt) };
    const pr = u._prep;
    if (u.surgir > 0 || td.estado === 'fim' || u.cd > plano(u, kit.vs[pr.v]).A + 0.02) { pr.alvo = null; return; }
    const alvo = td.escolherAlvo(u, td.noAlcance(u));
    if (!alvo) { pr.alvo = null; return; }
    pr.alvo = alvo; pr.ax = alvo.x; pr.ay = alvo.y;
  }

  /** o dano acabou de sair (td.atacar marcou u.atkT): trava a variação usada e sorteia a próxima */
  function novoGolpe(td, u, kit) {
    if (u.atkT == null || u._atkVisto === u.atkT) return;
    u._atkVisto = u.atkT; u._sub = -1;
    u._vAt = u._prep && u._prep.v != null ? u._prep.v : sortear(kit, u._vAt);
    u._prep = { v: sortear(kit, u._vAt) };
    const v = kit.vs[u._vAt];
    if (v.tremor && td.t - u.atkT < 3) td.tremor = Math.max(td.tremor || 0, kit.grande ? 2.5 : 1.6);
  }

  /** efeitos sincronizados com os golpes do combo (cada golpe nasce na hora dele) */
  function golpeFx(td, u, kit, p) {
    if (u.atkT == null || u._vAt == null) return;
    const v = kit.vs[u._vAt], pl = plano(u, v), s = (td.t - u.atkT) / 60;
    if (s > pl.H + 0.02) return;
    const n = pl.combo, i = Math.min(n - 1, Math.floor(Math.max(0, s) / Math.max(0.001, pl.H) * n));
    const ld = u.alvoX >= u.x ? 1 : -1, tam = lim(altura(u.d) / 26, 0.8, 1.8);
    for (let j = (u._sub == null ? -1 : u._sub) + 1; j <= i; j++) {
      u._sub = j;
      const ax = u.alvoX, ay = u.alvoY - 6 * tam, hx = u.x + p.x + ld * 7 * tam, hy = u.y + p.y - altura(u.d) * 0.45;
      impacto(td, v.vfx, { u, kit, j, n, ld, ax, ay, hx, hy, tam, v });
    }
  }

  /** cria os efeitos de um golpe */
  function impacto(td, tipo, o) {
    const { kit, j, ld, ax, ay, tam } = o, cor = kit.cor, cor2 = kit.cor2;
    const ang0 = ld > 0 ? 0 : Math.PI;
    switch (tipo) {
      case 'xcorte':
        fx(td, { tp: 'corte', x: ax, y: ay, r: 11 * tam, ang: ang0 + (j % 2 ? 0.8 : -0.8) * ld, span: 2.2, gira: j % 2 ? -1 : 1, esp: 3.2, cor, cor2, dur: 0.22 });
        if (j === o.n - 1) { fx(td, { tp: 'corte', x: ax, y: ay, r: 11 * tam, ang: ang0 - 0.8 * ld, span: 2.2, gira: 1, esp: 3.2, cor, cor2, dur: 0.24 }); estrelas(td, ax, ay, cor, 3, tam); }
        break;
      case 'rajada': fx(td, { tp: 'corte', x: ax + (hash(j + o.u.uid) - 0.5) * 6, y: ay + (hash(j * 3 + 1) - 0.5) * 6, r: (8 + j * 1.5) * tam, ang: ang0 + (hash(j * 7 + o.u.uid) - 0.5) * 3, span: 1.9, gira: j % 2 ? -1 : 1, esp: 2.6, cor, cor2, dur: 0.18 }); if (j === o.n - 1) estrelas(td, ax, ay, cor, 4, tam); break;
      case 'giro': fx(td, { tp: 'corte', x: ax, y: ay, r: 14 * tam, ang: ang0, span: TAU * 0.9, gira: ld, esp: 3, cor, cor2, dur: 0.3, achata: 0.45 }); estrelas(td, ax, ay, cor, 3, tam); break;
      case 'arcoH': fx(td, { tp: 'corte', x: ax - ld * 2, y: ay, r: 15 * tam, ang: ang0, span: 2.6, gira: ld, esp: 3.6, cor, cor2, dur: 0.24, achata: 0.5 }); fx(td, { tp: 'faisca', x: ax, y: ay, cor, dur: 0.18, tam }); break;
      case 'arcoV': fx(td, { tp: 'corte', x: ax, y: ay, r: 14 * tam, ang: -Math.PI / 2 + ld * 0.3, span: 2.3, gira: ld, esp: 3.8, cor, cor2, dur: 0.26 }); fx(td, { tp: 'faisca', x: ax, y: ay + 4, cor, dur: 0.2, tam }); if (o.v.pesado) { fx(td, { tp: 'onda', x: ax, y: ay + 8 * tam, r: 18 * tam, cor, dur: 0.3 }); poeira(td, ax, ay + 8 * tam, 5); } break;
      case 'duplo': fx(td, { tp: 'corte', x: ax, y: ay, r: 13 * tam, ang: ang0 + (j ? 0.5 : -0.5), span: 2.4, gira: j ? -ld : ld, esp: 3.2, cor, cor2, dur: 0.22, achata: 0.6 }); if (j) estrelas(td, ax, ay, cor, 2, tam); break;
      case 'estocada': fx(td, { tp: 'estocada', x: o.hx, y: o.hy + 2, ax: ax + ld * 10, ay, cor, cor2, dur: 0.2 }); fx(td, { tp: 'faisca', x: ax, y: ay, cor, dur: 0.18, tam }); break;
      case 'socos': fx(td, { tp: 'soco', x: ax + (hash(j + 3) - 0.5) * 5, y: ay + (hash(j + 9) - 0.5) * 6, cor, dur: 0.16, tam: tam * (j === o.n - 1 ? 1.4 : 1) }); if (j === o.n - 1) poeira(td, ax, ay + 6, 3); break;
      case 'gancho': fx(td, { tp: 'corte', x: ax, y: ay, r: 9 * tam, ang: -Math.PI / 2 - ld * 0.4, span: 1.6, gira: -ld, esp: 2.4, cor: '#ffffff', cor2: cor, dur: 0.2 }); fx(td, { tp: 'soco', x: ax, y: ay - 4, cor, dur: 0.22, tam: tam * 1.5 }); break;
      case 'chute': fx(td, { tp: 'corte', x: ax, y: ay + 3, r: 12 * tam, ang: ang0 + (j % 2 ? 0.6 : -0.3), span: 2.8, gira: ld, esp: 3, cor, cor2: '#ffffff', dur: 0.2, achata: 0.55 }); if (j === o.n - 1) fx(td, { tp: 'soco', x: ax, y: ay, cor, dur: 0.2, tam: tam * 1.4 }); break;
      case 'chuteDesce': fx(td, { tp: 'corte', x: ax, y: ay, r: 13 * tam, ang: -Math.PI / 2, span: 2.2, gira: ld, esp: 3.6, cor, cor2: '#ffffff', dur: 0.24 }); fx(td, { tp: 'onda', x: ax, y: ay + 8, r: 16 * tam, cor, dur: 0.28 }); poeira(td, ax, ay + 8, 5); break;
      case 'barragem': for (let q = 0; q < 2; q++) fx(td, { tp: 'punho', x: ax - ld * 3 + (hash(j * 5 + q) - 0.5) * 10, y: ay + (hash(j * 11 + q + 2) - 0.5) * 10, ld, cor, dur: 0.14 }); if (j === o.n - 1) fx(td, { tp: 'soco', x: ax, y: ay, cor, dur: 0.22, tam: tam * 1.5 }); break;
      case 'estica': fx(td, { tp: 'braco', x: o.hx, y: o.hy, ax, ay, dur: 0.26, ld }); fx(td, { tp: 'soco', x: ax, y: ay, cor: '#ffffff', dur: 0.2, tam: tam * 1.3 }); break;
      case 'gatling': fx(td, { tp: 'braco', x: o.hx, y: o.hy + (j % 2 ? 2 : -2), ax: ax + (hash(j) - 0.5) * 8, ay: ay + (hash(j + 4) - 0.5) * 8, dur: 0.12, ld }); fx(td, { tp: 'soco', x: ax + (hash(j) - 0.5) * 8, y: ay + (hash(j + 4) - 0.5) * 8, cor: '#ffffff', dur: 0.12, tam }); break;
      case 'tremor': fx(td, { tp: 'onda', x: ax, y: ay + 8 * tam, r: 24 * tam, cor, dur: 0.38 }); fx(td, { tp: 'racha', x: ax, y: ay + 8 * tam, r: 16 * tam, dur: 0.6, sem: o.u.uid + td.t }); poeira(td, ax, ay + 8 * tam, 9); estrelas(td, ax, ay, cor, 2, tam); break;
      case 'pancada': { // soca o chão: a onda de pedras corre até o alvo
        const x0 = o.u.x + ld * 6, y0 = o.u.y + 6;
        fx(td, { tp: 'onda', x: x0, y: y0, r: 12 * tam, cor, dur: 0.25 }); fx(td, { tp: 'espinhos', x: x0, y: y0, ax, ay: ay + 8 * tam, dur: 0.4, cor });
        poeira(td, x0, y0, 5); break;
      }
      case 'investida': fx(td, { tp: 'soco', x: ax, y: ay, cor, dur: 0.24, tam: tam * 1.8 }); fx(td, { tp: 'onda', x: ax, y: ay + 8, r: 14 * tam, cor, dur: 0.25 }); poeira(td, ax, ay + 8, 6); break;
      case 'mordida': fx(td, { tp: 'mordida', x: ax, y: ay, cor, dur: 0.26, tam }); fx(td, { tp: 'soco', x: ax, y: ay, cor, dur: 0.2, tam: tam * 1.4 }); break;
      case 'cauda': fx(td, { tp: 'corte', x: ax, y: ay + 4, r: 22 * tam, ang: ang0, span: 3, gira: -ld, esp: 5, cor: '#c9b5ff', cor2: '#ffffff', dur: 0.3, achata: 0.4 }); poeira(td, ax, ay + 8, 7); break;
      case 'sopro': case 'proj': fx(td, { tp: 'explode', x: ax, y: ay, cor, dur: 0.24, tam: tam * (o.v.n > 1 ? 0.8 : 1.1), tipo: o.v.proj || kit.proj }); if (o.v.recuo || o.v.proj === 'bala') fx(td, { tp: 'clarao', x: o.hx + ld * 3, y: o.hy, ld, dur: 0.08 }); break;
      case 'runa': fx(td, { tp: 'runa', x: ax, y: ay + 6 * tam, cor, dur: 0.45, tam }); break;
      case 'caixao': fx(td, { tp: 'areia', x: ax, y: ay, cor, dur: 0.45, tam }); poeira(td, ax, ay + 6, 4, '#e8c070'); break;
      case 'garras': for (let q = 0; q < 3; q++) fx(td, { tp: 'garra', x: ax + (q - 1) * 3 * tam, y: ay + (j % 2 ? -1 : 1) * 1, ld: j % 2 ? -ld : ld, cor, cor2, dur: 0.2, tam }); if (j === o.n - 1) estrelas(td, ax, ay, cor, 2, tam); break;
      default: fx(td, { tp: 'soco', x: ax, y: ay, cor, dur: 0.18, tam });
    }
  }
  function estrelas(td, x, y, cor, n, tam) { if (poucos(td)) n = 1; for (let i = 0; i < n; i++) fx(td, { tp: 'estrela', x: x + (Math.random() - 0.5) * 16 * tam, y: y + (Math.random() - 0.5) * 10 * tam, s: (4 + Math.random() * 4) * tam, cor, dur: 0.3 + Math.random() * 0.15 }); }
  function poeira(td, x, y, n, cor) { if (poucos(td)) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) td.particula(x + (Math.random() - 0.5) * 10, y, (Math.random() - 0.5) * 50, -10 - Math.random() * 25, cor || (i % 2 ? '#a89b8a' : '#d8cbb8'), 0.45, 2, 40); }

  /* carga na mão e projéteis em voo (chegam no tick do dano) */
  function projeteis(td, u, kit, v, p) {
    const pr = u._prep, alvo = pr.alvo; if (!alvo) return;
    const tam = lim(altura(u.d) / 26, 0.8, 1.8), ld = p.lado;
    const hx = u.x + p.x + ld * 7 * tam, hy = u.y + 6 + p.y - altura(u.d) * 0.5;
    const k = p.k, lanca = 0.45, n = v.n || 1, tipo = v.proj === 'bola' || v.proj === 'orbe' ? (kit.proj || v.proj) : v.proj;
    const l = (td._projF || (td._projF = []));
    if (k < lanca) { l.push({ tp: 'carga', x: hx, y: hy, k: k / lanca, cor: kit.cor, tipo }); return; }
    for (let i = 0; i < n; i++) {
      const k0 = lanca + i * 0.12 / n, kk = lim((k - k0) / (1 - k0), 0, 1);
      if (k < k0) continue;
      const ex = alvo.x + (n > 1 ? (i - (n - 1) / 2) * 3 : 0), ey = alvo.y - 6 * tam;
      const arcoY = tipo === 'pedra' || tipo === 'canhao' || tipo === 'lanca' ? -Math.sin(kk * Math.PI) * 10 : 0;
      const ch = tipo === 'areia' || tipo === 'sombra';
      l.push({ tp: 'proj', tipo, x0: ch ? u.x : hx, y0: ch ? u.y + 6 : hy, x: hx + (ex - hx) * kk, y: hy + (ey - hy) * kk + arcoY, ex, ey: ch ? alvo.y + 6 : ey, k: kk, cor: kit.cor, ang: Math.atan2(ey - hy, ex - hx), gx: u.x + (ex - u.x) * kk, gy: u.y + 6 + (alvo.y - u.y) * kk });
    }
  }

  /** aura do especial: concentração → explosão de poder → poeira na aterrissagem */
  function especialFx(td, c, u, kit, s) {
    const cor = (u.d.especial && u.d.especial.cor) || kit.cor, alt = altura(u.d);
    if (s < 0.42) {
      const k = s / 0.42;
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.25 + k * 0.35; c.fillStyle = cor;
      c.beginPath(); c.ellipse(u.x, u.y + 6 - alt * 0.45, 7 + k * 6, alt * 0.55 + k * 4, 0, 0, TAU); c.fill(); c.restore();
      if (td.t % 2 === 0) { const a = Math.random() * TAU, r = 18 - k * 8; td.particula(u.x + Math.cos(a) * r, u.y - alt * 0.4 + Math.sin(a) * r * 0.6, -Math.cos(a) * 40, -Math.sin(a) * 30, cor, 0.25, 2, 0); }
    }
    if (u._espVisto !== u.espT0 && s >= 0.42) {
      u._espVisto = u.espT0;
      fx(td, { tp: 'onda', x: u.x, y: u.y + 6, r: 26, cor, dur: 0.4 }); fx(td, { tp: 'pilar', x: u.x, y: u.y + 6, w: 10, h: 70, cor, dur: 0.5 });
      estrelas(td, u.x, u.y - alt * 0.5, cor, 4, 1.2);
      td.tremor = Math.max(td.tremor || 0, 2);
    }
    if (u._espPouso !== u.espT0 && s >= 0.95) { u._espPouso = u.espT0; poeira(td, u.x, u.y + 6, 6); }
  }

  /* =================================================================
   * INIMIGOS: passada com quique, recuo ao levar golpe (proporcional), morte animada
   * ================================================================= */
  function inimigo(td, e) {
    const o = { dx: 0, dy: 0, sx: 1, sy: 1 };
    if (!e.voa && !(e.atordoado > 0) && !(td.tempoParado > 0)) { const ph = e.dist / 5; o.dy = -Math.abs(Math.sin(ph * Math.PI)) * 1.2; if (Math.abs(Math.sin(ph * Math.PI)) < 0.2) { o.sy = 0.97; o.sx = 1.02; } }
    if (e.kbT != null) {
      const k = 1 - (td.t - e.kbT) / 10;
      if (k > 0) { const f = e.kbF || 1, kk = k * k; o.dx += (e.kbD || 0) * 3 * f * kk; o.sx *= 1 + 0.12 * kk * f; o.sy *= 1 - 0.1 * kk * f; }
    }
    if (e.bloq && !e.bloq.morto) o.dx += (e.lado || 1) * Math.max(0, Math.sin(td.t / 7)) * 3; // brigando com uma sombra: avança e morde
    return o;
  }
  /** chamado pela lógica quando um inimigo morre: guarda o corpo para a animação de derrota */
  function morte(td, e) {
    const fr = td.fonte, d = fr && fr.x != null ? (e.x >= fr.x ? 1 : -1) : -(e.lado || 1);
    fx(td, { tp: 'corpo', e: { d: e.d, lado: e.lado, escala: e.tp ? e.tp.escala : 1, voa: e.voa, f: e.f, chefe: e.chefe }, x: e.x, y: e.y, dir: d, dur: e.chefe ? 1.0 : 0.5 });
  }

  /* =================================================================
   * DESENHO DOS EFEITOS
   * ================================================================= */
  function crescente(c, x, y, r, a0, a1, esp, ach) {
    const N = 16; c.beginPath();
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * ach); }
    for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N, w = esp * Math.sin(Math.PI * i / N); c.lineTo(x + Math.cos(a) * (r - w), y + Math.sin(a) * (r - w) * ach); }
    c.closePath(); c.fill();
  }
  function estrela(c, x, y, s, cor) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.18, y); c.lineTo(x, y + s); c.lineTo(x - s * 0.18, y); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x - s * 0.8, y); c.lineTo(x, y + s * 0.16); c.lineTo(x + s * 0.8, y); c.lineTo(x, y - s * 0.16); c.closePath(); c.fill();
  }
  function circuloMagico(c, x, y, r, cor, t, k) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35 + k * 0.5; c.strokeStyle = cor; c.lineWidth = 0.8;
    c.beginPath(); c.ellipse(x, y, r, r * 0.38, 0, 0, TAU); c.stroke();
    c.beginPath(); c.ellipse(x, y, r * 0.7, r * 0.27, 0, 0, TAU); c.stroke();
    c.fillStyle = cor; for (let i = 0; i < 6; i++) { const a = t / 12 + i * TAU / 6; c.fillRect(x + Math.cos(a) * r * 0.85 - 0.5, y + Math.sin(a) * r * 0.33 - 0.5, 1, 1); }
    c.restore();
  }
  function desenharFx(c, td) {
    const l = fxs(td);
    c.save();
    for (let i = l.length - 1; i >= 0; i--) {
      const o = l[i], k = (td.t - o.t0) / 60 / o.dur;
      if (k >= 1 || k < 0) { l.splice(i, 1); continue; }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      switch (o.tp) {
        case 'corte': { // arco de corte: varre rápido e some; brilho aditivo + núcleo branco
          const sw = Math.min(1, k / 0.32), a0 = o.ang - (o.span / 2) * o.gira, a1 = a0 + o.span * o.gira * sw, ach = o.achata || 1, fade = k < 0.32 ? 1 : 1 - (k - 0.32) / 0.68;
          const lo = o.gira > 0 ? a0 : a1, hi = o.gira > 0 ? a1 : a0, rr = o.r * (1 + k * 0.15);
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = 0.45 * fade; c.fillStyle = o.cor; crescente(c, o.x, o.y, rr + 2, lo, hi, o.esp + 2.5, ach);
          c.globalAlpha = 0.9 * fade; c.fillStyle = o.cor; crescente(c, o.x, o.y, rr, lo, hi, o.esp, ach);
          c.globalAlpha = fade; c.fillStyle = o.cor2 || '#ffffff'; crescente(c, o.x, o.y, rr - 0.6, lo, hi, o.esp * 0.4, ach);
          break;
        }
        case 'estocada': {
          const fade = 1 - k, ext = Math.min(1, k * 4), x1 = o.x + (o.ax - o.x) * ext, y1 = o.y + (o.ay - o.y) * ext;
          c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
          c.globalAlpha = 0.5 * fade; c.strokeStyle = o.cor; c.lineWidth = 4; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(x1, y1); c.stroke();
          c.globalAlpha = fade; c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(x1, y1); c.stroke();
          break;
        }
        case 'estrela': { const s = o.s * (k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7); c.globalCompositeOperation = 'lighter'; estrela(c, o.x, o.y, s * 1.5, o.cor); estrela(c, o.x, o.y, s, '#ffffff'); break; }
        case 'faisca': { // faíscas em leque
          c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.globalAlpha = 1 - k;
          for (let q = 0; q < 6; q++) { const a = q * 1.05 + o.t0, r0 = 3 + k * 8 * o.tam, r1 = r0 + 4 * (1 - k) * o.tam; c.beginPath(); c.moveTo(o.x + Math.cos(a) * r0, o.y + Math.sin(a) * r0); c.lineTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1); c.stroke(); }
          c.fillStyle = o.cor; c.globalAlpha = (1 - k) * 0.7; c.beginPath(); c.arc(o.x, o.y, 3 * (1 - k) * o.tam + 1, 0, TAU); c.fill();
          break;
        }
        case 'soco': { // impacto: estrela de linhas + anel
          const s = (4 + k * 7) * o.tam; c.globalCompositeOperation = 'lighter';
          c.globalAlpha = (1 - k) * 0.8; c.fillStyle = o.cor; c.beginPath(); c.arc(o.x, o.y, s * 0.5 * (1 - k) + 1, 0, TAU); c.fill();
          c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.globalAlpha = 1 - k;
          for (let q = 0; q < 8; q++) { const a = q * TAU / 8 + 0.2; c.beginPath(); c.moveTo(o.x + Math.cos(a) * s * 0.55, o.y + Math.sin(a) * s * 0.55); c.lineTo(o.x + Math.cos(a) * s, o.y + Math.sin(a) * s); c.stroke(); }
          c.strokeStyle = o.cor; c.lineWidth = 1; c.beginPath(); c.arc(o.x, o.y, s * 1.1, 0, TAU); c.stroke();
          break;
        }
        case 'punho': { // punho do stand (ORA ORA)
          const s = 1 - k, x = o.x + o.ld * 4 * k; c.globalAlpha = s;
          c.fillStyle = '#1a0d2a'; c.fillRect(x - 3, o.y - 2.5, 6, 5); c.fillStyle = o.cor; c.fillRect(x - 2.5, o.y - 2, 5, 4); c.fillStyle = '#ffffff'; c.fillRect(x + o.ld * 1.5 - 0.5, o.y - 2, 1, 4);
          c.globalCompositeOperation = 'lighter'; c.fillStyle = o.cor; c.globalAlpha = s * 0.5; c.fillRect(x - o.ld * 9, o.y - 0.5, 7, 1);
          break;
        }
        case 'braco': { // braço de borracha: estica e volta
          const e = k < 0.45 ? ease.out(k / 0.45) : 1 - ease.in((k - 0.45) / 0.55), x1 = o.x + (o.ax - o.x) * e, y1 = o.y + (o.ay - o.y) * e;
          c.lineCap = 'round'; c.strokeStyle = '#1a0d16'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(x1, y1); c.stroke();
          c.strokeStyle = '#f2c69a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(x1, y1); c.stroke();
          c.fillStyle = '#1a0d16'; c.beginPath(); c.arc(x1, y1, 3, 0, TAU); c.fill(); c.fillStyle = '#f2c69a'; c.beginPath(); c.arc(x1, y1, 2.2, 0, TAU); c.fill();
          c.fillStyle = '#d22'; c.fillRect(o.x - 2, o.y - 1.5, 3, 3);
          break;
        }
        case 'onda': { // onda de choque no chão
          const r = o.r * ease.out(k); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - k) * 0.85; c.strokeStyle = o.cor; c.lineWidth = 2.2 * (1 - k) + 0.6;
          c.beginPath(); c.ellipse(o.x, o.y, r, r * 0.36, 0, 0, TAU); c.stroke();
          c.strokeStyle = '#ffffff'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(o.x, o.y, r * 0.75, r * 0.27, 0, 0, TAU); c.stroke();
          break;
        }
        case 'racha': { // rachaduras no chão
          c.globalAlpha = 1 - k * k; c.strokeStyle = '#1a120c'; c.lineWidth = 1;
          for (let q = 0; q < 6; q++) { const a = q * TAU / 6 + hash(o.sem + q) * 0.6; let x = o.x, y = o.y; c.beginPath(); c.moveTo(x, y); for (let s = 1; s <= 3; s++) { const aa = a + (hash(o.sem + q * 7 + s) - 0.5) * 0.9; x += Math.cos(aa) * o.r / 3; y += Math.sin(aa) * o.r / 3 * 0.38; c.lineTo(x, y); } c.stroke(); }
          break;
        }
        case 'espinhos': { // pedras saindo do chão em linha até o alvo
          const n = 6; for (let q = 0; q < n; q++) {
            const kq = (q + 1) / n, ap = k * 1.6 - kq * 0.6; if (ap <= 0 || ap >= 1) continue;
            const x = o.x + (o.ax - o.x) * kq, y = o.y + (o.ay - o.y) * kq, h = Math.sin(ap * Math.PI) * (4 + q);
            c.globalAlpha = 1; c.fillStyle = '#3a2a1e'; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x, y - h - 1); c.lineTo(x + 3, y); c.fill();
            c.fillStyle = '#8a7058'; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x, y - h); c.lineTo(x + 2, y); c.fill();
          }
          break;
        }
        case 'garra': { // 3 riscos de garra
          const sw = Math.min(1, k / 0.3), fade = k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7, L = 9 * o.tam;
          c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
          const x0 = o.x - o.ld * L / 2, y0 = o.y - L / 2, x1 = x0 + o.ld * L * sw, y1 = y0 + L * sw;
          c.globalAlpha = fade * 0.6; c.strokeStyle = o.cor; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
          c.globalAlpha = fade; c.strokeStyle = o.cor2 || '#ffffff'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
          break;
        }
        case 'mordida': { // mandíbulas fechando
          const f = Math.min(1, k / 0.35), s = 10 * o.tam, fade = 1 - Math.max(0, (k - 0.35) / 0.65); c.globalAlpha = fade; c.fillStyle = '#ffffff';
          for (let q = 0; q < 4; q++) { const x = o.x - s + q * s * 0.66; c.beginPath(); c.moveTo(x, o.y - s * (1 - f) - 2); c.lineTo(x + 2, o.y - s * (1 - f) + 3); c.lineTo(x + 4, o.y - s * (1 - f) - 2); c.fill(); c.beginPath(); c.moveTo(x, o.y + s * (1 - f) + 2); c.lineTo(x + 2, o.y + s * (1 - f) - 3); c.lineTo(x + 4, o.y + s * (1 - f) + 2); c.fill(); }
          break;
        }
        case 'explode': { // impacto de projétil
          const r = (3 + k * 8) * o.tam; c.globalCompositeOperation = 'lighter';
          c.globalAlpha = (1 - k) * 0.7; c.fillStyle = o.cor; c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.fill();
          c.globalAlpha = (1 - k); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(o.x, o.y, r * 0.45 * (1 - k), 0, TAU); c.fill();
          c.strokeStyle = o.cor; c.lineWidth = 1; c.beginPath(); c.arc(o.x, o.y, r * 1.3, 0, TAU); c.stroke();
          if (o.tipo === 'estilhaco') { c.fillStyle = '#ffffff'; for (let q = 0; q < 5; q++) { const a = q * 1.26; c.fillRect(o.x + Math.cos(a) * r * 1.2 - 0.5, o.y + Math.sin(a) * r * 1.2 - 0.5, 1, 1); } }
          break;
        }
        case 'clarao': { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k; c.fillStyle = '#fff3a0'; c.beginPath(); c.moveTo(o.x, o.y - 2.5); c.lineTo(o.x + o.ld * 7, o.y); c.lineTo(o.x, o.y + 2.5); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(o.x, o.y, 1.8, 0, TAU); c.fill(); break; }
        case 'runa': { // círculo no alvo e depois coluna de luz
          circuloMagico(c, o.x, o.y, 10 * o.tam, o.cor, td.t, Math.min(1, k * 2));
          if (k > 0.35) { const kp = (k - 0.35) / 0.65; desenharPilar(c, o.x, o.y, 7 * o.tam * (1 - kp * 0.6), 40 * o.tam, o.cor, 1 - kp); }
          break;
        }
        case 'pilar': desenharPilar(c, o.x, o.y, o.w * (1 - k * 0.5), o.h, o.cor, 1 - k); break;
        case 'areia': { // caixão de areia fechando no alvo
          const f = Math.min(1, k / 0.4), s = 10 * o.tam * (1.4 - f * 0.6), fade = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; c.globalAlpha = fade;
          for (let q = 0; q < 14; q++) { const a = q * 0.45 + k * 4, r = s * (0.6 + hash(q) * 0.5); c.fillStyle = q % 3 ? o.cor : '#a8804a'; c.fillRect(o.x + Math.cos(a) * r - 1, o.y + Math.sin(a) * r * 0.8 - 1, 2.5, 2.5); }
          break;
        }
        case 'corpo': desenharCorpo(c, td, o, k); break;
      }
    }
    c.restore();
    // carga e projéteis deste quadro (por cima de todos)
    const pl = td._projF; if (pl && pl.length) { c.save(); for (const o of pl) desenharProj(c, td, o); c.restore(); pl.length = 0; }
  }
  function desenharPilar(c, x, y, w, h, cor, a) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, cor);
    c.globalAlpha = a * 0.6; c.fillStyle = g; c.fillRect(x - w, y - h, w * 2, h);
    c.globalAlpha = a; c.fillStyle = '#ffffff'; c.fillRect(x - w * 0.3, y - h * 0.85, w * 0.6, h * 0.85);
    c.restore();
  }
  function desenharProj(c, td, o) {
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (o.tp === 'carga') { // energia juntando na mão
      const r = 1 + o.k * 2.6, pis = td.t % 4 < 2 ? 0.4 : 0;
      if (o.tipo === 'bala' || o.tipo === 'flecha' || o.tipo === 'shuriken' || o.tipo === 'carta' || o.tipo === 'pedra' || o.tipo === 'lanca') { if (o.k > 0.6) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; c.fillStyle = '#ffffff'; c.fillRect(o.x - 0.5, o.y - 0.5, 1.5, 1.5); } return; }
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.fillStyle = o.cor; c.beginPath(); c.arc(o.x, o.y, r + 1.5 + pis, 0, TAU); c.fill();
      c.globalAlpha = 1; c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(o.x, o.y, r * 0.5, 0, TAU); c.fill();
      for (let i = 0; i < 3; i++) { const a = td.t / 3 + i * 2.1, d = 7 - o.k * 4; c.fillStyle = o.cor; c.fillRect(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, 1, 1); }
      return;
    }
    const { x, y, cor } = o;
    switch (o.tipo) {
      case 'bala': c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#fff3a0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - Math.cos(o.ang) * 7, y - Math.sin(o.ang) * 7); c.lineTo(x, y); c.stroke(); break;
      case 'flecha': c.strokeStyle = cor; c.lineWidth = 1; c.save(); c.translate(x, y); c.rotate(o.ang); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(0, 0); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(1.5, 0); c.lineTo(-1.5, -1.5); c.lineTo(-1.5, 1.5); c.fill(); c.restore(); break;
      case 'shuriken': case 'carta': case 'faca': { c.save(); c.translate(x, y); c.rotate(td.t * 0.6); if (o.tipo === 'carta') { c.fillStyle = '#1a0d16'; c.fillRect(-2, -3, 4, 6); c.fillStyle = '#ffffff'; c.fillRect(-1.5, -2.5, 3, 5); c.fillStyle = cor; c.fillRect(-0.5, -1, 1, 2); } else { c.fillStyle = '#1a1a24'; c.fillRect(-3, -0.8, 6, 1.6); c.fillRect(-0.8, -3, 1.6, 6); c.fillStyle = '#cfd8dc'; c.fillRect(-2.5, -0.4, 5, 0.8); c.fillRect(-0.4, -2.5, 0.8, 5); } c.restore(); break; }
      case 'pedra': case 'canhao': { const r = o.tipo === 'canhao' ? 2.6 : 1.6; c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(x, y, r + 0.6, 0, TAU); c.fill(); c.fillStyle = o.tipo === 'canhao' ? '#4a4a55' : '#8a7058'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); break; }
      case 'lanca': c.save(); c.translate(x, y); c.rotate(o.ang); c.fillStyle = '#5a3a1a'; c.fillRect(-8, -0.6, 9, 1.2); c.fillStyle = cor; c.beginPath(); c.moveTo(4, 0); c.lineTo(0, -2); c.lineTo(0, 2); c.fill(); c.restore(); break;
      case 'esmeralda': c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#ffffff' : cor; c.fillRect(x - i * Math.cos(o.ang) * 3 + (i % 2) - 1, y - i * Math.sin(o.ang) * 3 - (i % 2) - 1, 2, 2); } break;
      case 'estilhaco': c.save(); c.translate(x, y); c.rotate(o.ang); c.globalCompositeOperation = 'lighter'; c.fillStyle = cor; c.beginPath(); c.moveTo(4, 0); c.lineTo(-3, -1.6); c.lineTo(-5, 0); c.lineTo(-3, 1.6); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-2, -0.4, 5, 0.8); c.restore(); break;
      case 'areia': case 'sombra': { // corre pelo chão do pé da unidade até o alvo
        c.globalAlpha = o.tipo === 'sombra' ? 0.85 : 1; c.fillStyle = cor; c.lineCap = 'round'; c.strokeStyle = cor; c.lineWidth = o.tipo === 'sombra' ? 2.2 : 3;
        c.beginPath(); c.moveTo(o.x0, o.y0); c.lineTo(o.gx, o.gy); c.stroke();
        if (o.tipo === 'areia') { c.fillStyle = '#a8804a'; for (let i = 0; i < 4; i++) c.fillRect(o.gx + (hash(td.t + i) - 0.5) * 6, o.gy - 2 - hash(td.t * 3 + i) * 5, 2, 2); }
        break;
      }
      default: { // bola de energia / orbe / fogo com rastro
        const r = o.tipo === 'fogo' ? 3.2 : 2.8; c.globalCompositeOperation = 'lighter';
        for (let i = 1; i <= 4; i++) { const q = Math.max(0, o.k - i * 0.06); c.globalAlpha = 0.45 - i * 0.09; c.fillStyle = cor; c.beginPath(); c.arc(o.x0 + (o.ex - o.x0) * q, o.y0 + (o.ey - o.y0) * q, r - i * 0.4, 0, TAU); c.fill(); }
        c.globalAlpha = 0.6; c.fillStyle = cor; c.beginPath(); c.arc(x, y, r + 1.5, 0, TAU); c.fill();
        c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = o.tipo === 'fogo' ? '#fff3a0' : '#ffffff'; c.beginPath(); c.arc(x, y, r * 0.5, 0, TAU); c.fill();
      }
    }
  }
  function desenharCorpo(c, td, o, k) {
    const e = o.e, s = e.escala || 1, pisca = k < 0.12;
    const cai = ease.out(Math.min(1, k / 0.6)), y = o.y + 6 - (e.voa ? 14 * (1 - cai) : 0), x = o.x + o.dir * 6 * cai;
    AWL.sprites.desenhar(c, e.d, 'andar', e.f || 0, x, y + (k > 0.6 ? (k - 0.6) * 10 : 0), e.lado, { escala: s, branco: pisca || (e.chefe && td.t % 6 < 3), rot: o.dir * cai * 1.35, rotY: 3, alfa: k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45 });
    if (k < 0.5 && td.t % 3 === 0) td.particula(x + (Math.random() - 0.5) * 8, y - 6, (Math.random() - 0.5) * 20, -20, k < 0.25 ? '#ffffff' : '#7c4dff', 0.4, 1, 0);
  }

  /** o td.atacar diz se o efeito antigo do golpe deve desenhar (os kits deste módulo cuidam do visual) */
  function modoGolpe(u) {
    const v = kitDe(u.d).vs;
    return v && v.length ? 'proprio' : '';
  }

  AWL.combateAnim = { desenharUnidade, desenharFx, inimigo, morte, kitDe, modoGolpe, pose, _V: V, _K: K };
})(window.AWL);
