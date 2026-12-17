'use strict';
/* ÍCONES DAS TRAITS — pixel art própria (9x9) dentro de um selo redondo na cor da raridade.
 * '#' = cor principal, '+' = brilho/detalhe, '.' = vazio. Aparecem nos cards e no HUD da partida. */
window.AWL = window.AWL || {};
(function (AWL) {
  const ICONES = {
    treinado:    { c: '#cfd8dc', h: '#ffffff', g: ['.........', '##.....##', '##.....##', '##.....##', '#########', '##.....##', '##.....##', '##.....##', '.........'] },
    forca_bruta: { c: '#ff7043', h: '#ffd0b0', g: ['.........', '.##.##.#.', '#++#++#+#', '#++#++#+#', '#########', '#+++++++#', '#+++++++#', '.#+++++#.', '..#####..'] },
    alcance:     { c: '#4dd0ff', h: '#ff5252', g: ['....#....', '..#####..', '.#.....#.', '.#..+..#.', '###+++###', '.#..+..#.', '.#.....#.', '..#####..', '....#....'] },
    relampago:   { c: '#ffe14d', h: '#ffffff', g: ['....###..', '...##+...', '..##+....', '.#######.', '....+##..', '...+##...', '..+##....', '..##.....', '..#......'] },
    investidor:  { c: '#ffc93c', h: '#8a5a00', g: ['..#####..', '.#######.', '##+###+##', '###+#+###', '##+++++##', '####+####', '##+++++##', '.###+###.', '..#####..'] },
    ki_infinito: { c: '#40c4ff', h: '#e0f7ff', g: ['.........', '.........', '.##...##.', '#++#.#++#', '#+..#..+#', '#++#.#++#', '.##...##.', '.........', '.........'] },
    lenda_viva:  { c: '#ffd54f', h: '#ff3b3b', g: ['.........', '#...#...#', '##.###.##', '#########', '#+##+##+#', '#########', '.#######.', '.........', '.........'] },
    olho_aguia:  { c: '#ffc93c', h: '#40c4ff', g: ['.........', '..#####..', '.#+++++#.', '#++###++#', '#+##+##+#', '#++###++#', '.#+++++#.', '..#####..', '.........'] },
    berserker:   { c: '#ff3b3b', h: '#ffd0b0', g: ['#.......#', '##.....##', '.##+++##.', '..#+#+#..', '..#####..', '..#+++#..', '.##.#.##.', '##.....##', '#.......#'] },
    imperador:   { c: '#ffd54f', h: '#9c4dff', g: ['.........', '.#..#..#.', '.##.#.##.', '.#######.', '.#+#+#+#.', '.#######.', '..#####..', '.#######.', '.........'] },
    tempestade:  { c: '#40c4ff', h: '#ffe14d', g: ['..####...', '.######..', '########.', '.#######.', '....+#...', '...+#....', '..++##...', '...+#....', '...#.....'] },
    midas:       { c: '#ffc93c', h: '#fff5b0', g: ['....#....', '...###...', '..##+##..', '...#+#...', '..#####..', '.###+###.', '##+++++##', '#########', '.........'] },
    heroi_tempo: { c: '#ffd54f', h: '#c03cff', g: ['#########', '.#+++++#.', '..#+++#..', '...#+#...', '....#....', '...#.#...', '..#.+.#..', '.#.+++.#.', '#########'] },
  };
  const cache = {};
  const corRar = (r) => (r === 'mitico' ? '#ff4fd8' : r === 'secreto' ? '#c03cff' : (AWL.RARIDADES[r] || {}).cor || '#9aa0a6');
  /** dataURL do selo da trait (15x15 px; escale com CSS pixelated) */
  AWL.iconeTrait = (id) => {
    if (cache[id]) return cache[id];
    const t = AWL.TRAITS[id], ic = ICONES[id];
    if (!t || !ic || typeof document === 'undefined') return '';
    const cv = document.createElement('canvas'); cv.width = 15; cv.height = 15;
    const c = cv.getContext('2d');
    const anel = corRar(t.raridade);
    for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
      const d = Math.hypot(x - 7, y - 7);
      if (d > 7.4) continue;
      // míticos e o Herói do Tempo: anel com o gradiente arco-íris
      const arco = t.raridade === 'mitico' || id === 'heroi_tempo';
      const cor = arco ? 'hsl(' + Math.round((Math.atan2(y - 7, x - 7) / Math.PI * 180 + 360) % 360) + ',100%,62%)' : anel;
      c.fillStyle = d > 6.2 ? (id === 'heroi_tempo' ? '#3a0a5a' : '#0b0712') : d > 5.2 ? cor : '#1a1028'; c.fillRect(x, y, 1, 1);
    }
    ic.g.forEach((lin, y) => [...lin].forEach((ch, x) => {
      if (ch === '.') return;
      c.fillStyle = ch === '+' ? ic.h : ic.c; c.fillRect(x + 3, y + 3, 1, 1);
    }));
    return (cache[id] = cv.toDataURL());
  };
  /** <img> do selo (tam em px na tela) */
  AWL.imgTrait = (id, tam = 14, classe = 'trait-ico') => {
    const src = AWL.iconeTrait(id);
    if (!src) return null;
    const i = document.createElement('img'); i.src = src; i.className = classe; i.style.width = i.style.height = tam + 'px';
    i.title = AWL.TRAITS[id].nome + ' — ' + AWL.TRAITS[id].desc; i.alt = '';
    return i;
  };
})(window.AWL);
