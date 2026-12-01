/* ===== Identidade dos times: nome, escudo, paleta de cores e uniforme =====
   Todo time novo (o seu e os gerados pelo jogo) nasce com escudo, paleta e uniforme.
   Cores de uniforme podem repetir entre times; nome e escudo nunca. */
(function (G) {
  'use strict';
  // cores base (nome, hex)
  const CORES = [
    ['Vermelho', '#dc2626'], ['Grená', '#7f1d1d'], ['Vinho', '#831843'], ['Rosa', '#ec4899'],
    ['Laranja', '#f97316'], ['Amarelo', '#facc15'], ['Dourado', '#d4a017'], ['Verde', '#16a34a'],
    ['Verde-escuro', '#14532d'], ['Turquesa', '#0d9488'], ['Celeste', '#38bdf8'], ['Azul', '#2563eb'],
    ['Marinho', '#1e3a8a'], ['Roxo', '#7c3aed'], ['Preto', '#111111'], ['Branco', '#ffffff'], ['Cinza', '#6b7280']
  ];
  const hexes = CORES.map(c => c[1]);
  const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16 & 255) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255 };
  const contraste = (a, b) => Math.abs(lum(a) - lum(b));
  const rnd = n => Math.random() * n | 0;
  const pick = a => a[rnd(a.length)];

  // paleta: principal, secundária (com contraste) e destaque
  function novaPaleta(base) {
    const p = base || pick(hexes);
    let s, t = 0;
    do { s = pick(hexes); t++ } while ((s === p || contraste(p, s) < .28) && t < 60);
    let a, u = 0;
    do { a = pick(['#facc15', '#ffffff', '#111111', '#d4a017', '#38bdf8', '#dc2626']); u++ } while ((a === p || a === s) && u < 20);
    return { p, s, a };
  }
  const PADROES = ['liso', 'listras', 'faixas', 'diagonal', 'faixa'];
  const kitDaPaleta = (pal, padrao) => ({ a: pal.p, b: pal.s, pattern: padrao || pick(PADROES) });

  /* ----- escudo (SVG 100x120) ----- */
  const FORMAS = [
    'M50 4 L94 16 V60 C94 92 72 108 50 116 C28 108 6 92 6 60 V16Z',
    'M50 8 A46 46 0 1 1 49.9 8Z',
    'M8 8 H92 V56 C92 86 70 104 50 116 C30 104 8 86 8 56Z',
    'M50 4 L94 30 V90 L50 116 L6 90 V30Z',
    'M20 8 H80 Q92 8 92 20 V96 Q92 108 80 108 H20 Q8 108 8 96 V20 Q8 8 20 8Z',
    'M6 20 L28 6 L50 20 L72 6 L94 20 V64 C94 94 70 108 50 116 C30 108 6 94 6 64Z'
  ];
  const FORMA_NOME = ['Clássico', 'Redondo', 'Brasão', 'Losango', 'Selo', 'Coroa'];
  const DIV_NOME = ['Liso', 'Metades', 'Faixa', 'Diagonal', 'Listras', 'Divisa', 'Quartos'];
  const SIMB_NOME = ['Estrela', 'Bola', 'Raio', 'Coroa', 'Torre', 'Chama', 'Sigla', 'Duas estrelas', 'Sol', 'Montanha'];
  function divisao(d, c1, c2) {
    switch (d) {
      case 1: return `<rect x="50" y="0" width="50" height="120" fill="${c2}"/>`;
      case 2: return `<rect x="0" y="44" width="100" height="30" fill="${c2}"/>`;
      case 3: return `<path d="M0 120 L100 0 V40 L34 120Z" fill="${c2}"/>`;
      case 4: return `<rect x="18" y="0" width="12" height="120" fill="${c2}"/><rect x="44" y="0" width="12" height="120" fill="${c2}"/><rect x="70" y="0" width="12" height="120" fill="${c2}"/>`;
      case 5: return `<path d="M0 50 L50 80 L100 50 V72 L50 102 L0 72Z" fill="${c2}"/>`;
      case 6: return `<rect x="50" y="0" width="50" height="60" fill="${c2}"/><rect x="0" y="60" width="50" height="60" fill="${c2}"/>`;
    }
    return '';
  }
  const estrela = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) } return d + 'Z' };
  function simbolo(s, c, sig, ed) {
    const st = `fill="${c}" stroke="${ed}" stroke-width="2.4" stroke-linejoin="round"`;
    switch (s) {
      case 0: return `<path d="${estrela(50, 58, 24)}" ${st}/>`;
      case 1: return `<circle cx="50" cy="58" r="21" fill="#fff" stroke="${ed}" stroke-width="2.6"/><path d="${(() => { let d = ''; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; d += (i ? 'L' : 'M') + (50 + Math.cos(a) * 8).toFixed(1) + ' ' + (58 + Math.sin(a) * 8).toFixed(1) } return d + 'Z' })()}" fill="${ed}"/>`;
      case 2: return `<path d="M56 30 L36 62 H50 L44 88 L66 52 H52Z" ${st}/>`;
      case 3: return `<path d="M28 74 L24 42 L38 54 L50 34 L62 54 L76 42 L72 74Z" ${st}/><rect x="28" y="74" width="44" height="8" rx="2" ${st}/>`;
      case 4: return `<path d="M32 84 V46 H38 V38 H45 V46 H55 V38 H62 V46 H68 V84Z" ${st}/><path d="M45 84 V70 Q50 64 55 70 V84Z" fill="${ed}"/>`;
      case 5: return `<path d="M50 30 C62 46 70 52 68 66 C66 80 56 86 50 86 C42 86 32 78 32 66 C32 56 40 52 42 44 C46 52 48 54 50 56 C52 48 52 40 50 30Z" ${st}/>`;
      case 6: return `<text x="50" y="${sig.length > 3 ? 66 : 68}" text-anchor="middle" font-family="Bahnschrift,'Arial Narrow',Impact,sans-serif" font-weight="900" font-size="${sig.length > 3 ? 22 : 28}" fill="${c}" stroke="${ed}" stroke-width="1.6" paint-order="stroke">${sig}</text>`;
      case 7: return `<path d="${estrela(36, 58, 15)}" ${st}/><path d="${estrela(64, 58, 15)}" ${st}/>`;
      case 8: { let d = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; d += `M${(50 + Math.cos(a) * 17).toFixed(1)} ${(58 + Math.sin(a) * 17).toFixed(1)} L${(50 + Math.cos(a) * 27).toFixed(1)} ${(58 + Math.sin(a) * 27).toFixed(1)}` } return `<path d="${d}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="58" r="13" ${st}/>` }
      case 9: return `<path d="M22 80 L42 44 L52 60 L60 50 L78 80Z" ${st}/><path d="M42 44 L36 55 L42 52 L48 56Z" fill="#fff"/>`;
    }
    return '';
  }
  let _cid = 0;
  // desenha o escudo; c = {forma, div, simb, c1, c2, c3, sig}
  function escudoSVG(c, cls) {
    if (!c) return '';
    const id = 'esc' + (_cid++), f = FORMAS[c.forma] || FORMAS[0];
    const ed = lum(c.c3) > .55 ? '#111' : '#fff';
    const borda = lum(c.c1) > .8 && lum(c.c2) > .8 ? '#334155' : '#0b1220';
    const faixa = c.simb !== 6 ? `<rect x="14" y="88" width="72" height="16" rx="3" fill="${c.c3}" stroke="${borda}" stroke-width="2"/><text x="50" y="100.5" text-anchor="middle" font-family="Bahnschrift,'Arial Narrow',Impact,sans-serif" font-weight="900" font-size="11" letter-spacing="1" fill="${lum(c.c3) > .55 ? '#111' : '#fff'}">${c.sig}</text>` : '';
    return `<svg class="${cls || 'escudo'}" viewBox="0 0 100 120"><defs><clipPath id="${id}"><path d="${f}"/></clipPath></defs>` +
      `<path d="${f}" fill="${c.c1}"/><g clip-path="url(#${id})">${divisao(c.div, c.c1, c.c2)}</g>` +
      `<path d="${f}" fill="none" stroke="${borda}" stroke-width="5"/><path d="${f}" fill="none" stroke="${c.c3}" stroke-width="2" transform="translate(50 60) scale(.86) translate(-50 -60)"/>` +
      simbolo(c.simb, c.c3, c.sig, ed) + faixa + `</svg>`;
  }
  // duas fichas iguais = escudos iguais (a sigla só conta quando é o símbolo)
  const assinatura = c => [c.forma, c.div, c.simb, c.c1, c.c2, c.c3, c.simb === 6 ? c.sig : ''].join('|');
  const normNome = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const PREP = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'fc', 'ec', 'sc', 'ac']);
  function sigla(nome) {
    const ws = String(nome).split(/\s+/).filter(w => w && !PREP.has(w.toLowerCase()));
    let s = ws.map(w => w[0]).join('').toUpperCase().replace(/[^A-Z\u00C0-\u00DD0-9]/g, '');
    if (s.length < 2) s = String(nome).replace(/\s+/g, '').slice(0, 3).toUpperCase();
    return s.slice(0, 4);
  }
  function novoEscudo(pal, nome, usados) {
    let c, t = 0;
    do {
      const cores = [pal.p, pal.s, pal.a];
      c = { forma: rnd(FORMAS.length), div: rnd(7), simb: rnd(10), c1: cores[0], c2: cores[1], c3: cores[2], sig: sigla(nome) };
      if (c.div === 0 && Math.random() < .5) c.c2 = c.c1;
      t++;
    } while (usados && usados.has(assinatura(c)) && t < 200);
    return c;
  }
  /* ----- registro: garante nomes e escudos únicos dentro de um conjunto de times ----- */
  function Registro(times) {
    const nomes = new Set(), escudos = new Set();
    const r = {
      nomes, escudos,
      add(t) { if (t.name) nomes.add(normNome(t.name)); if (t.crest) escudos.add(assinatura(t.crest)) },
      temNome: n => nomes.has(normNome(n)),
      temEscudo: c => escudos.has(assinatura(c))
    };
    (times || []).forEach(r.add);
    return r;
  }
  // time novo com nome, escudo, paleta e uniforme únicos no registro
  function novoTime(reg, gerarNome) {
    let name, t = 0;
    do { name = gerarNome(); t++ } while (reg.temNome(name) && t < 500);
    if (reg.temNome(name)) { let k = 2; const b = name; while (reg.temNome(name)) name = b + ' ' + (k++) }
    const pal = novaPaleta();
    const crest = novoEscudo(pal, name, reg.escudos);
    const kit = kitDaPaleta(pal);
    const tm = { name, sigla: crest.sig, crest, pal, kit };
    reg.add(tm);
    return tm;
  }
  G.ID = { CORES, PADROES, FORMAS, FORMA_NOME, DIV_NOME, SIMB_NOME, novaPaleta, kitDaPaleta, escudoSVG, assinatura, normNome, sigla, novoEscudo, Registro, novoTime, lum, contraste };
})(window);
