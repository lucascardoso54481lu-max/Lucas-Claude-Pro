// Robô de teste de equilíbrio: joga cada fase dos Capítulos 1, 2, 3 e 4 só com a lógica (sem desenho).
// Uso: node tools/balance.mjs [partidas por fase] [fase] [capítulo: 1, 2 (com a rodada sem Siamesa), 3 (Beira do Rio), 4 (Floresta Amazônica), 23 (só o Cap. 2 sem Siamesa) ou 0 para todos]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('../src/logic.js');

const PARTIDAS = Number(process.argv[2]) || 20;
const SO_FASE = Number(process.argv[3]) || 0;
const SO_CAP = Number(process.argv[4]) || 0;
const DT = 1 / 60;
const DECIDE = 0.25; // o robô pensa a cada 0,25 s
const ATIRADORES = ['caju', 'acai'];

const FAIXAS = { 1: [95, 100], 2: [95, 100], 3: [95, 100], 4: [75, 95], 5: [75, 95], 6: [75, 95], 7: [75, 95], 8: [75, 95], 9: [55, 85], 10: [55, 85] };

// time do robô: só as plantas que ele sabe usar.
// Capítulo 2 (noite): nada de planta do dia (elas dormem), menos a Jaca-Bomba.
// semSiamesa: o mesmo time sem a Arruda Siamesa (Jaca e Jambu cuidam do Bicho-Papão).
export function timeDoRobo(fase, cap = 1, semSiamesa = false) {
  if (cap === 4) {
    // Capítulo 4 (de dia, com asfalto): Samaúma sempre; Castanheira, Jatobá e Pau-Brasil assim que chegam
    const disp = L.plantasNaFase(fase, 4);
    const pref = ['ipe', 'samauma', 'acai', 'jaca', 'castanheira', 'pauBrasil', 'jatoba', 'caju', 'seringueira', 'abobora'];
    return pref.filter((p) => disp.includes(p)).slice(0, fase >= 6 ? 10 : 9);
  }
  if (cap === 3) {
    // Capítulo 3 (de dia): nada de planta da noite (dormem), menos o Jambu
    const disp = L.plantasNaFase(fase, 3);
    const pref = ['ipe', 'vitoria', 'acai', 'jaca', 'taboa', 'aguape', 'canaFacao', 'mandioca', 'caju', 'abobora'];
    return pref.filter((p) => disp.includes(p)).slice(0, fase >= 7 ? 9 : 8);
  }
  if (cap === 2) {
    const disp = L.plantasNaFase(fase, 2);
    const pref = semSiamesa
      ? ['damaDaNoite', 'jabuticaba', 'cabaca', 'jaca', 'jambu', 'gameleira', 'dormideira', 'pequi']
      : ['damaDaNoite', 'jabuticaba', 'cabaca', 'arrudaSiamesa', 'gameleira', 'jaca', 'dormideira', 'jambu', 'pequi'];
    return pref.filter((p) => disp.includes(p) && !L.plantaDorme({ capitulo: 2, modo: 'fase' }, p)).slice(0, fase >= 7 ? 8 : 7);
  }
  const disp = L.plantasNaFase(fase);
  if (fase < 4) return disp;
  const pref = ['acai', 'ipe', 'caju', 'jaca', 'abobora', 'inhame', 'boldo'];
  return pref.filter((p) => disp.includes(p)).slice(0, L.MAX_SEMENTES + (fase > 7 ? 1 : 0));
}

function pode(e, tipo, l, c) { return L.podePlantar(e, tipo, l, c).ok; }
function plantaNaLinha(e, l, tipos, c0, c1) {
  return e.plantas.filter((p) => p.linha === l && tipos.includes(p.tipo) && p.col >= c0 && p.col <= c1).length;
}
function primeiraCasaLivre(e, l, c0, c1) {
  for (let c = c0; c <= c1; c++) if (!L.plantaEm(e, l, c)) return c;
  return -1;
}
function vivos(e) { return e.inimigos.filter((i) => L.vivo(i) && i.estado !== 'caido' && !i.hipnotizado); }

function usarJaca(e, ativas) {
  if (!e.sementes.includes('jaca')) return false;
  const inim = vivos(e).filter((i) => i.x < L.COLUNAS && i.estado !== 'pousando');
  for (const alvo of inim) {
    const perto = inim.filter((o) => Math.abs(o.linha - alvo.linha) <= 1 && Math.abs(o.x - alvo.x) <= 1.5).length;
    // no Coronel (que fica parado), só depois de montar a economia
    const grande = alvo.tipo === 'coronel' ? e.plantas.filter((p) => p.tipo === 'ipe').length >= 8 && e.sol >= 200
      : (alvo.tipo === 'quibungo' || L.ehChefe(alvo.tipo)) && alvo.x < 6;
    if (perto < 3 && !grande) continue;
    const col = Math.max(0, Math.min(L.COLUNAS - 1, Math.floor(alvo.x)));
    const linhaJ = alvo.tres ? alvo.linha + 1 : alvo.linha;
    for (const dc of (alvo.tres ? [-1, -2] : [0, -1, 1])) {
      const c = col + dc;
      if (c >= 0 && c < L.COLUNAS && ativas.includes(linhaJ) && pode(e, 'jaca', linhaJ, c)) {
        L.plantar(e, 'jaca', linhaJ, c);
        return true;
      }
    }
  }
  return false;
}

function plantarAtirador(e, l, lista = ATIRADORES) {
  const c = primeiraCasaLivre(e, l, 2, 4);
  if (c < 0) return false;
  for (const t of lista) if (pode(e, t, l, c)) { L.plantar(e, t, l, c); return true; }
  return false;
}

// Capítulo 2: sem sol do céu. Ordem: coleta, Jaca quando vale a pena (e no Bicho-Papão sem Siamesa),
// Jambu quando o Papão aparece ou a turma embola, Jabuticabinha de graça no começo de cada caminho,
// Dama-da-Noite (2 por caminho nas colunas 0–1), Gameleira nos tocos, uma Siamesa por caminho
// a partir da fase 3 (coluna 2, a cabeça de trás vigia a casa), Cabaça na coluna 5, e mais atiradoras.
const ATIRADORES2 = ['dormideira', 'jabuticaba'];
const ATACAM2 = ['dormideira', 'jabuticaba', 'arrudaSiamesa'];
function papoes(e) { return vivos(e).filter((i) => i.tipo === 'bichoPapao' && i.estado !== 'sombra'); }
function decidir2(e, ativas) {
  for (const s of e.sois.slice()) L.coletarSol(e, s.id);
  if (usarJaca(e, ativas)) return;
  const v = vivos(e);
  const ameacadas = new Set(v.filter((i) => i.x < L.COLUNAS).map((i) => i.linha));
  const temSiamesa = e.sementes.includes('arrudaSiamesa');
  // Bicho-Papão no jardim: sem Siamesa, explode ele com a Jaca ou paralisa tudo com o Jambu
  const bps = papoes(e).filter((i) => i.x < L.COLUNAS);
  if (bps.length && !temSiamesa) {
    for (const bp of bps) {
      const col = Math.max(0, Math.min(L.COLUNAS - 1, Math.round(bp.x + 0.3)));
      for (const dc of [0, 1, -1]) {
        const c = col + dc;
        if (c >= 0 && c < L.COLUNAS && e.sementes.includes('jaca') && pode(e, 'jaca', bp.linha, c)) { L.plantar(e, 'jaca', bp.linha, c); return; }
      }
    }
  }
  if (e.sementes.includes('jambu') && (bps.length && !temSiamesa || v.filter((i) => i.x < 5).length >= 5)) {
    const l = bps.length ? bps[0].linha : ativas[0];
    for (let c = 8; c >= 0; c--) if (pode(e, 'jambu', l, c)) { L.plantar(e, 'jambu', l, c); return; }
  }
  // Jabuticabinha de graça: uma em cada caminho logo no começo
  if (e.sementes.includes('jabuticaba')) {
    for (const l of ativas) {
      if (plantaNaLinha(e, l, ATACAM2, 2, 4) === 0) {
        const c = [4, 3, 2].find((cc) => pode(e, 'jabuticaba', l, cc));
        if (c != null) { L.plantar(e, 'jabuticaba', l, c); return; }
      }
    }
  }
  if (e.sementes.includes('damaDaNoite')) {
    const linha = [...ativas].sort((a, b) => plantaNaLinha(e, a, ['damaDaNoite'], 0, 1) - plantaNaLinha(e, b, ['damaDaNoite'], 0, 1))[0];
    if (plantaNaLinha(e, linha, ['damaDaNoite'], 0, 1) < 2) {
      const c = primeiraCasaLivre(e, linha, 0, 1);
      if (c >= 0) {
        if (pode(e, 'damaDaNoite', linha, c)) { L.plantar(e, 'damaDaNoite', linha, c); return; }
        // sem solzinho: espera, a não ser que a lenda já esteja chegando
        if (!ameacadas.size) return;
      }
    }
  }
  if (e.sementes.includes('gameleira') && e.tocos.length) {
    for (const tk of e.tocos) if (!L.plantaEm(e, tk.linha, tk.col) && pode(e, 'gameleira', tk.linha, tk.col)) { L.plantar(e, 'gameleira', tk.linha, tk.col); return; }
  }
  if (temSiamesa && e.fase >= 3) {
    for (const l of ativas) {
      if (plantaNaLinha(e, l, ['arrudaSiamesa'], 0, 8) === 0) {
        const c = [2, 3, 4].find((cc) => !L.plantaEm(e, l, cc));
        if (c == null) continue;
        if (pode(e, 'arrudaSiamesa', l, c)) { L.plantar(e, 'arrudaSiamesa', l, c); return; }
        if (ameacadas.size) break; // guarda o solzinho para ela
        return;
      }
    }
  }
  for (const muro of ['cabaca', 'pequi']) {
    if (!e.sementes.includes(muro)) continue;
    for (const l of ativas) {
      if (ameacadas.has(l) && plantaNaLinha(e, l, ATACAM2, 2, 4) > 0 && !L.plantaEm(e, l, 5) && pode(e, muro, l, 5)) { L.plantar(e, muro, l, 5); return; }
    }
  }
  const ordem = [...ativas].sort((a, b) => plantaNaLinha(e, a, ATACAM2, 2, 4) - plantaNaLinha(e, b, ATACAM2, 2, 4) || (ameacadas.has(b) - ameacadas.has(a)));
  for (const l of ordem) if (plantarAtirador(e, l, ATIRADORES2)) return;
}

// Capítulo 3: Ipês nas margens (colunas 0–1), Vitória-régia + Açaí/Caju no rio, 1 Taboa a partir da fase 2,
// Cana-Facão na coluna 4 das margens a partir da fase 4, Mandioca contra o Minhocão,
// Aguapé quando um Ipupiara se aproxima e Jaca-Bomba como nos outros capítulos.
const ATIRADORES3 = ['caju', 'acai'];
function atiradoresNaLinha3(e, l) { return plantaNaLinha(e, l, ['acai', 'caju', 'taboa'], 0, 4); }
function plantarAtirador3(e, l) {
  for (let c = 2; c <= 4; c++) {
    const p = L.plantaEm(e, l, c);
    if (L.ehRio(e, l)) {
      if (!p) { if (pode(e, 'vitoria', l, c)) { L.plantar(e, 'vitoria', l, c); return true; } return false; }
      if (p.tipo !== 'vitoria') continue;
      for (const t of ATIRADORES3) if (pode(e, t, l, c)) { L.plantar(e, t, l, c); return true; }
      return false;
    }
    if (p) continue;
    for (const t of ATIRADORES3) if (pode(e, t, l, c)) { L.plantar(e, t, l, c); return true; }
    return false;
  }
  return false;
}
function decidir3(e, ativas) {
  for (const s of e.sois.slice()) L.coletarSol(e, s.id);
  if (usarJaca(e, ativas)) return;
  const v = vivos(e);
  const ameacadas = new Set(v.filter((i) => i.x < L.COLUNAS).map((i) => i.linha));
  const margens = ativas.filter((l) => !L.ehRio(e, l)), rios = ativas.filter((l) => L.ehRio(e, l));
  // Aguapé na frente do Ipupiara
  if (e.sementes.includes('aguape')) {
    for (const ip of v.filter((i) => i.tipo === 'ipupiara' && i.x < 7 && L.ehRio(e, i.linha))) {
      if (e.plantas.some((p) => p.tipo === 'aguape' && p.linha === ip.linha && p.col < ip.x)) continue;
      for (let c = Math.floor(ip.x) - 1; c >= 0; c--) if (pode(e, 'aguape', ip.linha, c)) { L.plantar(e, 'aguape', ip.linha, c); return; }
    }
  }
  // Mandioca no caminho do Minhocão
  if (e.sementes.includes('mandioca')) {
    for (const m of v.filter((i) => i.tipo === 'minhocao' && i.cavando)) {
      if (plantaNaLinha(e, m.linha, ['mandioca'], 0, 8)) continue;
      for (const c of [5, 6, 4]) if (c < m.x - 1 && pode(e, 'mandioca', m.linha, c)) { L.plantar(e, 'mandioca', m.linha, c); return; }
    }
  }
  if (e.sementes.includes('ipe')) {
    const linha = [...margens].sort((a, b) => plantaNaLinha(e, a, ['ipe'], 0, 1) - plantaNaLinha(e, b, ['ipe'], 0, 1))[0];
    const meta = e.fase >= 4 ? 2 : 1;
    if (plantaNaLinha(e, linha, ['ipe'], 0, 1) < meta && !(ameacadas.size && plantaNaLinha(e, linha, ['ipe'], 0, 1) >= 1)) {
      const c = primeiraCasaLivre(e, linha, 0, 1);
      if (c >= 0) { if (pode(e, 'ipe', linha, c)) L.plantar(e, 'ipe', linha, c); return; }
    }
  }
  // um atirador em cada caminho antes de tudo
  const ordem = [...ativas].sort((a, b) => atiradoresNaLinha3(e, a) - atiradoresNaLinha3(e, b) || (ameacadas.has(b) - ameacadas.has(a)));
  if (atiradoresNaLinha3(e, ordem[0]) === 0 && plantarAtirador3(e, ordem[0])) return;
  if (e.sementes.includes('taboa') && !e.plantas.some((p) => p.tipo === 'taboa')) {
    for (const l of rios) for (const c of [1, 0]) if (pode(e, 'taboa', l, c)) { L.plantar(e, 'taboa', l, c); return; }
    return; // guarda o solzinho
  }
  if (e.sementes.includes('canaFacao') && e.capim) {
    for (const l of margens) if (!L.plantaEm(e, l, 4) && plantaNaLinha(e, l, ['canaFacao'], 0, 8) === 0 && pode(e, 'canaFacao', l, 4)) { L.plantar(e, 'canaFacao', l, 4); return; }
  }
  if (e.sementes.includes('abobora')) {
    for (const l of margens) if (ameacadas.has(l) && atiradoresNaLinha3(e, l) > 0 && !L.plantaEm(e, l, 5) && pode(e, 'abobora', l, 5)) { L.plantar(e, 'abobora', l, 5); return; }
  }
  for (const l of ordem) if (plantarAtirador3(e, l)) return;
}

// Capítulo 4: quebra o asfalto com Samaúma nas colunas 0–5, Ipês extras (copa), um atirador por caminho,
// Castanheira a partir da fase 2, Jatobá na coluna 5 (contra o Anhangá e nos caminhos apertados),
// Pau-Brasil quando dá e Jaca-Bomba no Mapinguari Gigante e no Coronel.
const ATIRADORES4 = ['pauBrasil', 'acai', 'caju'];
function atiradoresNaLinha4(e, l) { return plantaNaLinha(e, l, ['acai', 'caju', 'pauBrasil', 'castanheira'], 0, 4); }
function plantarAtirador4(e, l, lista = ATIRADORES4) {
  for (let c = 2; c <= 4; c++) {
    if (L.plantaEm(e, l, c) || L.asfaltoEm(e, l, c)) continue;
    for (const t of lista) if (pode(e, t, l, c)) { L.plantar(e, t, l, c); return true; }
    return false;
  }
  return false;
}
function decidir4(e, ativas) {
  for (const s of e.sois.slice()) L.coletarSol(e, s.id);
  if (usarJaca(e, ativas)) return;
  const v = vivos(e);
  const ameacadas = new Set(v.filter((i) => i.x < L.COLUNAS && !i.tres).map((i) => i.linha));
  // lenda que passou dos atiradores (a Matinta pousa na coluna 0): Jaca-Bomba em cima
  if (e.sementes.includes('jaca')) {
    for (const i of v) {
      if (i.voando || i.tres || i.x > 1.6 || i.x < -0.3) continue;
      for (const c of [Math.max(0, Math.floor(i.x)) + 1, Math.max(0, Math.floor(i.x))]) if (pode(e, 'jaca', i.linha, c)) { L.plantar(e, 'jaca', i.linha, c); return; }
    }
  }
  // Samaúma no asfalto que fica nas colunas que o robô usa
  if (e.sementes.includes('samauma')) {
    for (const l of ativas) for (let c = 0; c <= 5; c++) if (L.asfaltoEm(e, l, c) && !L.plantaEm(e, l, c) && pode(e, 'samauma', l, c)) { L.plantar(e, 'samauma', l, c); return; }
  }
  // caminho ameaçado sem atirador: atirador antes de tudo
  for (const l of ativas) if (ameacadas.has(l) && atiradoresNaLinha4(e, l) === 0) {
    if (plantarAtirador4(e, l, ['acai', 'caju'])) return;
    if (e.sol < 100) return; // guarda o solzinho
  }
  // Matinta voando: Castanheira extra (na coluna 5 ou 6 se as da frente estão ocupadas)
  if (e.sementes.includes('castanheira') && e.sol >= 300) {
    for (const m of v.filter((i) => i.voando && i.x < L.COLUNAS + 0.5 && i.x > 3)) {
      if (plantaNaLinha(e, m.linha, ['castanheira'], 0, 8) >= 2) continue;
      for (const c of [2, 3, 4, 5, 6]) if (c < m.x - 0.5 && !L.plantaEm(e, m.linha, c) && pode(e, 'castanheira', m.linha, c)) { L.plantar(e, 'castanheira', m.linha, c); return; }
    }
  }
  if (e.sementes.includes('ipe')) {
    const meta = e.fase >= 3 ? 3 : 2;
    const linha = [...ativas].sort((a, b) => plantaNaLinha(e, a, ['ipe'], 0, 1) - plantaNaLinha(e, b, ['ipe'], 0, 1))[0];
    const tem = plantaNaLinha(e, linha, ['ipe'], 0, 1);
    if (tem < 2 && !(ameacadas.size && tem >= 1 && atiradoresNaLinha4(e, linha) === 0)) {
      const c = primeiraCasaLivre(e, linha, 0, 1);
      if (c >= 0) { if (pode(e, 'ipe', linha, c)) L.plantar(e, 'ipe', linha, c); return; }
    }
    if (meta > 2 && e.plantas.filter((p) => p.tipo === 'ipe').length < ativas.length * 2 + 2 && !ameacadas.size) {
      for (const l of ativas) if (!L.plantaEm(e, l, 2) && plantaNaLinha(e, l, ['ipe'], 2, 2) === 0 && atiradoresNaLinha4(e, l) >= 1 && e.plantas.filter((p) => p.tipo === 'ipe' && p.col === 2).length < 2) {
        if (pode(e, 'ipe', l, 2)) { L.plantar(e, 'ipe', l, 2); return; }
      }
    }
  }
  const ordem = [...ativas].sort((a, b) => atiradoresNaLinha4(e, a) - atiradoresNaLinha4(e, b) || (ameacadas.has(b) - ameacadas.has(a)));
  if (atiradoresNaLinha4(e, ordem[0]) === 0 && plantarAtirador4(e, ordem[0], ['acai', 'caju'])) return;
  // Castanheira: uma em cada caminho com Matinta (e algumas para reforço)
  if (e.sementes.includes('castanheira')) {
    const voando = v.filter((i) => i.voando && i.x < L.COLUNAS + 0.5);
    for (const m of voando) if (plantaNaLinha(e, m.linha, ['castanheira'], 0, 8) === 0 && plantarAtirador4(e, m.linha, ['castanheira'])) return;
    const n = e.plantas.filter((p) => p.tipo === 'castanheira').length;
    if (n < Math.min(ativas.length, e.fase >= 4 ? 5 : 2)) {
      const l = [...ativas].sort((a, b) => plantaNaLinha(e, a, ['castanheira'], 0, 8) - plantaNaLinha(e, b, ['castanheira'], 0, 8) || (ameacadas.has(b) - ameacadas.has(a)))[0];
      if (plantaNaLinha(e, l, ['castanheira'], 0, 8) === 0 && plantarAtirador4(e, l, ['castanheira'])) return;
    }
  }
  // Jatobá na coluna 5: na frente do Anhangá e dos caminhos ameaçados
  const muro = e.sementes.includes('jatoba') ? 'jatoba' : e.sementes.includes('abobora') ? 'abobora' : null;
  if (muro) {
    const anh = new Set(v.filter((i) => i.tipo === 'anhanga' && i.x > 5).map((i) => i.linha));
    for (const l of ativas) {
      if ((anh.has(l) || ameacadas.has(l)) && atiradoresNaLinha4(e, l) > 0 && !L.plantaEm(e, l, 5) && pode(e, muro, l, 5)) { L.plantar(e, muro, l, 5); return; }
    }
  }
  if (e.sementes.includes('seringueira')) {
    for (const l of ativas) if (ameacadas.has(l) && atiradoresNaLinha4(e, l) >= 2 && plantaNaLinha(e, l, ['seringueira'], 0, 8) === 0 && !L.plantaEm(e, l, 4) && !L.asfaltoEm(e, l, 4) && pode(e, 'seringueira', l, 4)) { L.plantar(e, 'seringueira', l, 4); return; }
  }
  for (const l of ordem) if (plantarAtirador4(e, l)) return;
}

// A ordem é a da especificação: coleta o sol, Jaca quando vale a pena,
// Ipês nas colunas 0–1 até ter 2 por caminho, Abóbora na coluna 5 e atiradores nas colunas 2–4.
function decidir(e, ativas) {
  for (const s of e.sois.slice()) L.coletarSol(e, s.id);
  if (usarJaca(e, ativas)) return;
  const ameacadas = new Set(vivos(e).filter((i) => i.x < L.COLUNAS).map((i) => i.linha));
  if (e.sementes.includes('ipe')) {
    const linha = [...ativas].sort((a, b) => plantaNaLinha(e, a, ['ipe'], 0, 1) - plantaNaLinha(e, b, ['ipe'], 0, 1))[0];
    if (plantaNaLinha(e, linha, ['ipe'], 0, 1) < 2) {
      const c = primeiraCasaLivre(e, linha, 0, 1);
      if (c >= 0) { if (pode(e, 'ipe', linha, c)) L.plantar(e, 'ipe', linha, c); return; }
    }
  }
  if (e.sementes.includes('abobora')) {
    for (const l of ativas) {
      if (ameacadas.has(l) && plantaNaLinha(e, l, ATIRADORES, 2, 4) > 0 && pode(e, 'abobora', l, 5)) { L.plantar(e, 'abobora', l, 5); return; }
    }
  }
  const ordem = [...ativas].sort((a, b) => plantaNaLinha(e, a, ATIRADORES, 2, 4) - plantaNaLinha(e, b, ATIRADORES, 2, 4) || (ameacadas.has(b) - ameacadas.has(a)));
  for (const l of ordem) if (plantarAtirador(e, l)) return;
}

export function jogar(fase, semente, opcoes = {}) {
  const cap = opcoes.cap || 1;
  const e = L.criarEstado(fase, { semente, sementes: timeDoRobo(fase, cap, !!opcoes.semSiamesa), capitulo: cap });
  const pensa = cap === 4 ? decidir4 : cap === 3 ? decidir3 : cap === 2 ? decidir2 : decidir;
  const ativas = e.linhas.map((x, l) => l).filter((l) => e.linhas[l]);
  let pensar = 0;
  const limite = opcoes.limite || 900;
  while (e.status === 'jogando' && e.tempo < limite) {
    pensar -= DT;
    if (pensar <= 0) { pensar = DECIDE; pensa(e, ativas); }
    L.atualizar(e, DT);
    if (opcoes.log) opcoes.log(e);
    e.eventos.length = 0;
  }
  return {
    vitoria: e.status === 'vitoria',
    carrinhos: e.carrinhos.filter((c) => c.estado !== 'pronto').length,
    sol: e.sol,
    tempo: e.tempo
  };
}

export function rodar(partidas = PARTIDAS, cap = 1, semSiamesa = false) {
  const linhas = [];
  for (let f = 1; f <= L.TOTAL_FASES; f++) {
    if (SO_FASE && f !== SO_FASE) continue;
    let v = 0, carr = 0, sol = 0, tempo = 0;
    for (let i = 0; i < partidas; i++) {
      const r = jogar(f, 1000 + i * 7919 + f * 31, { cap, semSiamesa });
      if (r.vitoria) v++;
      carr += r.carrinhos; sol += r.sol; tempo += r.tempo;
    }
    const pct = Math.round((v / partidas) * 100);
    // sem Siamesa: só as fases com Bicho-Papão, e basta vencer metade
    if (semSiamesa && !(L.faseDe(f, 2).papaoTotal > 0)) continue;
    const [min, max] = semSiamesa ? [50, 100] : FAIXAS[f];
    linhas.push({ cap: semSiamesa ? '2 sem Siamesa' : cap, fase: f, vitorias: pct, carrinhos: +(carr / partidas).toFixed(2), sol: Math.round(sol / partidas), tempo: Math.round(tempo / partidas), faixa: `${min}–${max}%`, ok: pct >= min && pct <= max });
  }
  return linhas;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = Date.now();
  const linhas = [];
  for (const cap of [1, 2]) if (!SO_CAP || SO_CAP === cap) linhas.push(...rodar(PARTIDAS, cap));
  if (!SO_CAP || SO_CAP === 2 || SO_CAP === 23) linhas.push(...rodar(PARTIDAS, 2, true));
  if (!SO_CAP || SO_CAP === 3) linhas.push(...rodar(PARTIDAS, 3));
  if (!SO_CAP || SO_CAP === 4) linhas.push(...rodar(PARTIDAS, 4));
  console.log('| Cap. | Fase | Vitórias | Carrinhos (média) | Solzinho sobrando | Tempo médio | Faixa | OK |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const l of linhas) console.log(`| ${l.cap} | ${l.fase} | ${l.vitorias}% | ${l.carrinhos} | ${l.sol} | ${l.tempo} s | ${l.faixa} | ${l.ok ? 'sim' : 'NÃO'} |`);
  console.log(`(${PARTIDAS} partidas por fase, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (linhas.some((l) => !l.ok)) process.exitCode = 1;
}
