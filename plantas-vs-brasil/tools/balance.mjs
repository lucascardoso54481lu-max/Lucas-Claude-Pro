// Robô de teste de equilíbrio: joga cada fase do Capítulo 1 só com a lógica (sem desenho).
// Uso: node tools/balance.mjs [partidas por fase] [fase]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('../src/logic.js');

const PARTIDAS = Number(process.argv[2]) || 20;
const SO_FASE = Number(process.argv[3]) || 0;
const DT = 1 / 60;
const DECIDE = 0.25; // o robô pensa a cada 0,25 s
const ATIRADORES = ['caju', 'acai'];

const FAIXAS = { 1: [95, 100], 2: [95, 100], 3: [95, 100], 4: [75, 95], 5: [75, 95], 6: [75, 95], 7: [75, 95], 8: [75, 95], 9: [55, 85], 10: [55, 85] };

// time do robô: só as plantas que ele sabe usar
export function timeDoRobo(fase) {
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
function vivos(e) { return e.inimigos.filter((i) => L.vivo(i) && i.estado !== 'caido'); }

function usarJaca(e, ativas) {
  if (!e.sementes.includes('jaca')) return false;
  const inim = vivos(e).filter((i) => i.x < L.COLUNAS && i.estado !== 'pousando');
  for (const alvo of inim) {
    const perto = inim.filter((o) => Math.abs(o.linha - alvo.linha) <= 1 && Math.abs(o.x - alvo.x) <= 1.5).length;
    const grande = (alvo.tipo === 'quibungo' || L.LEGENDS[alvo.tipo].chefe) && alvo.x < 6;
    if (perto < 3 && !grande) continue;
    const col = Math.max(0, Math.min(L.COLUNAS - 1, Math.floor(alvo.x)));
    for (const dc of [0, -1, 1]) {
      const c = col + dc;
      if (c >= 0 && c < L.COLUNAS && ativas.includes(alvo.linha) && pode(e, 'jaca', alvo.linha, c)) {
        L.plantar(e, 'jaca', alvo.linha, c);
        return true;
      }
    }
  }
  return false;
}

function plantarAtirador(e, l) {
  const c = primeiraCasaLivre(e, l, 2, 4);
  if (c < 0) return false;
  for (const t of ATIRADORES) if (pode(e, t, l, c)) { L.plantar(e, t, l, c); return true; }
  return false;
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
  const e = L.criarEstado(fase, { semente, sementes: timeDoRobo(fase) });
  const ativas = [0, 1, 2, 3, 4].filter((l) => e.linhas[l]);
  let pensar = 0;
  const limite = opcoes.limite || 900;
  while (e.status === 'jogando' && e.tempo < limite) {
    pensar -= DT;
    if (pensar <= 0) { pensar = DECIDE; decidir(e, ativas); }
    L.atualizar(e, DT);
    e.eventos.length = 0;
  }
  return {
    vitoria: e.status === 'vitoria',
    carrinhos: e.carrinhos.filter((c) => c.estado !== 'pronto').length,
    sol: e.sol,
    tempo: e.tempo
  };
}

export function rodar(partidas = PARTIDAS) {
  const linhas = [];
  for (let f = 1; f <= L.TOTAL_FASES; f++) {
    if (SO_FASE && f !== SO_FASE) continue;
    let v = 0, carr = 0, sol = 0, tempo = 0;
    for (let i = 0; i < partidas; i++) {
      const r = jogar(f, 1000 + i * 7919 + f * 31);
      if (r.vitoria) v++;
      carr += r.carrinhos; sol += r.sol; tempo += r.tempo;
    }
    const pct = Math.round((v / partidas) * 100);
    const [min, max] = FAIXAS[f];
    linhas.push({ fase: f, vitorias: pct, carrinhos: +(carr / partidas).toFixed(2), sol: Math.round(sol / partidas), tempo: Math.round(tempo / partidas), faixa: `${min}–${max}%`, ok: pct >= min && pct <= max });
  }
  return linhas;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = Date.now();
  const linhas = rodar();
  console.log('| Fase | Vitórias | Carrinhos (média) | Solzinho sobrando | Tempo médio | Faixa | OK |');
  console.log('|---|---|---|---|---|---|---|');
  for (const l of linhas) console.log(`| ${l.fase} | ${l.vitorias}% | ${l.carrinhos} | ${l.sol} | ${l.tempo} s | ${l.faixa} | ${l.ok ? 'sim' : 'NÃO'} |`);
  console.log(`(${PARTIDAS} partidas por fase, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (linhas.some((l) => !l.ok)) process.exitCode = 1;
}
