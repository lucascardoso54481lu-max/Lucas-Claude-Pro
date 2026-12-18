/* CURSORES DO MOUSE (PC): pixel art comprada na Loja com ouro. Cada um vira um PNG (cada pixel = 2×2) e
 * entra no CSS de todos os elementos. s.cursores = comprados, s.cursor = em uso (null = cursor normal). */
(function (AWL) {
  'use strict';
  const C = { K: '#0c0814', W: '#ffffff', G: '#c8c8d7', Y: '#ffd54f', O: '#ff8c1e', P: '#7c4dff', p: '#b44dff', R: '#e6323c', N: '#6e4628' };
  const LISTA = {
    espada: { nome: 'Espada', desc: 'Lâmina afiada com cabo dourado', hot: [0, 0], g: ['K', 'KWK', ' KWGK', '  KWGK', '   KWGK', '    KWGK', '     KWGK', '      KWGK', '       KWGK', '     K  KWGK', '     KYK KWK', '      KYKKK', '     KNKYK', '    KNK KYK', '     K   K'] },
    luva: { nome: 'Luva de Mangá', desc: 'A mãozinha branca apontando', hot: [2, 0], g: ['  KK', '  KWK', '  KWK', '  KWKKK', '  KWKWKKK', 'KKKWKWKWKK', 'KWKWWWWWKWK', 'KWWWWWWWWWK', ' KWWWWWWWWK', '  KWWWWWWK', '  KWWWWWWK', '   KWWWWK', '   KGGGGK', '   KKKKKK'] },
    sombra: { nome: 'Seta Sombra', fase: 'sololeveling', desc: 'A seta do Monarca, roxa e brilhante', hot: [0, 0], g: ['K', 'KK', 'KPK', 'KPPK', 'KPpPK', 'KPppPK', 'KPpppPK', 'KPppppPK', 'KPpppppPK', 'KPPPpKKKK', 'KPK KpK', 'KK  KpPK', 'K    KpK', '      KK'] },
    kunai: { nome: 'Kunai', fase: 'naruto', desc: 'Direto da Vila da Folha', hot: [0, 0], g: ['K', 'KK', 'KGK', ' KWGK', '  KWGK', '   KWGK', '    KGGK', '     KKK', '     KNK', '      KNK', '       KNK', '        KYK', '       KYYYK', '        KYK', '         K'] },
    mira: { seta: true, nome: 'Mira de Alvo', desc: 'Precisão de atirador', hot: [6, 6], g: ['     KKK', '     KRK', '  KKKKRKKKK', ' K   KRK   K', ' K         K', 'KKK       KKK', 'KRRRK K KRRRK', 'KKK       KKK', ' K         K', ' K   KRK   K', '  KKKKRKKKK', '     KRK', '     KKK'] },
    esfera: { seta: true, nome: 'Esfera do Dragão', fase: 'dbz', desc: 'Junte as sete!', hot: [4, 4], g: ['  KKKKK', ' KYYYYYK', 'KYWYYYYOK', 'KYWYOYYOK', 'KYYOROYOK', 'KYYYOYYOK', 'KOYYYYOOK', ' KOOOOOK', '  KKKKK'] },
    chapeu: { seta: true, nome: 'Chapéu de Palha', fase: 'onepiece', desc: 'O tesouro do futuro Rei dos Piratas', hot: [7, 3], g: ['    KKKKKK', '   KYYYYYYK', '  KYYYYYYYYK', '  KRRRRRRRRK', 'KKYYYYYYYYYYKK', 'KYYYYYYYYYYYYYK', ' KKKKKKKKKKKKK'] },
    zanpakuto: { nome: 'Zanpakuto', fase: 'bleach', desc: 'A espada de um Shinigami', hot: [0, 0], g: ['K', 'KWK', ' KWGK', '  KWGK', '   KWGK', '    KWGK', '     KWGK', '    KKKWGKK', '    KYYKKKYK', '    KYKKNKYK', '     KKKWNKK', '       KNWK', '        KWNK', '         KNWK', '          KK'] },
    flecha: { nome: 'Flecha Estelar', fase: 'jojo', desc: 'Desperta o seu Stand', hot: [0, 0], g: ['KK', 'KYYK', 'KYOYK', ' KYOYK', ' KYYYYK', '  KKYYKK', '     KNK', '      KNK', '       KNK', '        KNK', '         KNK', '          KGK', '           KK'] },
    carta: { seta: true, nome: 'Carta do Hisoka', fase: 'hxh', desc: 'Um truque na manga', hot: [0, 0], g: ['KKKKKKKKK', 'KWWWWWWWK', 'KRWWWWWWK', 'KWWWWWWWK', 'KWRWWWRWK', 'KRRRWRRRK', 'KRRRRRRRK', 'KWRRRRRWK', 'KWWRRRWWK', 'KWWWRWWWK', 'KWWWWWWRK', 'KKKKKKKKK'] },
    mangual: { seta: true, nome: 'Morningstar', fase: 'rezero', desc: 'O mangual da empregada de cabelo azul', hot: [6, 4], g: ['    K K K', '   KKGKGKK', '  KGGWGGGGK', ' KKGWGGGGGKK', '  KGGGGGGGK', ' KKGGGGGGGKK', '  KGGGGGGGK', '   KKGKGKK', '    K KYK', '       KYK', '        KYK', '         KNK', '          KNK', '           KK'] },
    machado: { nome: 'Rhitta', fase: 'nanatsu', desc: 'O machado divino do Escanor', hot: [1, 1], g: [' KKKK', 'KOOOOK', 'KOYYOOK', 'KOYOOOK', ' KOOOOKK', '  KKKONK', '      KNK', '       KNK', '        KNK', '         KNK', '          KNK', '           KK'] },
  };
  const SETA = ['K', 'KK', 'KWK', 'KWWK', 'KWWWK', 'KWWWWK', 'KWWKKK', 'KKWK', 'K KK'];
  const cache = {};
  function url(id) {
    if (cache[id]) return cache[id];
    const d = LISTA[id], Z = 2, o = d.seta ? 4 : 0, w = Math.max(...d.g.map((r) => r.length)) + o;
    const cv = document.createElement('canvas'); cv.width = w * Z; cv.height = (d.g.length + o) * Z;
    const c = cv.getContext('2d');
    const pinta = (g, ox, oy) => g.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== ' ') { c.fillStyle = C[ch]; c.fillRect((x + ox) * Z, (y + oy) * Z, Z, Z); } }));
    pinta(d.g, o, o);
    if (d.seta) pinta(SETA, 0, 0); // setinha no canto: dá pra saber onde o clique cai
    return (cache[id] = cv.toDataURL());
  }
  let tag = null;
  AWL.cursor = {
    LISTA, PRECO: 100000, url,
    /** põe o cursor em uso (s.cursor) em tudo; sem cursor → o normal do sistema */
    aplicar() {
      const s = AWL.save.dados, id = s && s.cursor && LISTA[s.cursor] && (s.cursores || []).includes(s.cursor) ? s.cursor : null;
      if (!tag) { tag = document.createElement('style'); document.head.append(tag); }
      if (!id) { tag.textContent = ''; return; }
      const h = LISTA[id].seta ? [0, 0] : LISTA[id].hot;
      tag.textContent = '*, *::before, *::after { cursor: url(' + url(id) + ') ' + h[0] * 2 + ' ' + h[1] * 2 + ', auto !important; }';
    },
    /** cursor que cai no Ato 5 da história de um mundo */
    daFase: (fid) => Object.keys(LISTA).find((k) => LISTA[k].fase === fid) || null,
    /** dá o cursor do mundo (se ainda não tiver); devolve o id quando é novo */
    darFase(fid) { const k = AWL.cursor.daFase(fid), s = AWL.save.dados; if (!k || AWL.cursor.tem(k)) return null; s.cursores.push(k); return k; },
    /** quem já tinha concluído o Ato 5 antes dos cursores existirem ganha o do mundo */
    retro() { const h = AWL.save.dados.historia || {}; let n = 0; for (const f of AWL.FASES) if (h[f.id] && h[f.id].vezes > 0 && AWL.cursor.darFase(f.id)) n++; if (n) AWL.save.salvar(); },
    tem: (id) => (AWL.save.dados.cursores || []).includes(id),
    comprar(id) {
      const s = AWL.save.dados;
      if (!LISTA[id]) return { erro: 'Cursor não existe' };
      if (LISTA[id].fase) return { erro: 'Esse cursor cai no Ato 5 da história' };
      if (AWL.cursor.tem(id)) return { erro: 'Você já tem esse cursor' };
      if (s.ouro < AWL.cursor.PRECO) return { erro: 'Ouro insuficiente (' + AWL.util.fmt(s.ouro) + '/' + AWL.util.fmt(AWL.cursor.PRECO) + ')' };
      s.ouro -= AWL.cursor.PRECO; s.cursores.push(id); s.cursor = id;
      AWL.save.salvar(); AWL.cursor.aplicar(); return { ok: true };
    },
    usar(id) { const s = AWL.save.dados; if (id && !AWL.cursor.tem(id)) return; s.cursor = id || null; AWL.save.salvar(); AWL.cursor.aplicar(); },
  };
})(window.AWL);
