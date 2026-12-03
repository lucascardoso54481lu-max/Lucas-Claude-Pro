/* ===== Recursos (Beta 7.3 em diante) =====
   Controles físicos (Bluetooth e fio) também nos menus, modo de controle, narração das partidas,
   carta lendária O Rei, novidades da versão, modo administrador com moedas infinitas,
   regra dos 11 titulares no Draft e pênaltis com goleiro e batedor desenhados. */

/* =====================================================================
   CONTROLES: gamepad (API do navegador + teclas que o Android manda) e navegação nos menus
   ===================================================================== */
let padConectado = false, padRaf = 0, padPrev = {}, padRep = { dir: null, t: 0 }, padUsado = false;
function padLista() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected !== false) } catch (e) { return [] } }
/* ----- 14.2: controle vindo do Android (PadAtividade.java) -----
   O WebView não tem a Gamepad API. O app nativo manda cada botão (código de tecla do Android) e os eixos
   (analógicos, gatilhos e direcional) para cá, e aqui vira um controle virtual na ordem padrão, devolvido por
   navigator.getGamepads(). Assim o menu, a partida, o mapa de botões e o assistente funcionam do mesmo jeito. */
const PADN = { on: false, id: '', dev: 0, b: {}, ax: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], log: [] };
// código de tecla do Android → botão padrão (0 baixo, 1 direita, 2 esquerda, 3 cima, 4/5 ombros, 6/7 gatilhos, 8 select, 9 start, 10/11 analógicos, 12-15 direcional, 16 home)
const PADN_KC = { 96: 0, 97: 1, 99: 2, 100: 3, 102: 4, 103: 5, 104: 6, 105: 7, 109: 8, 108: 9, 106: 10, 107: 11, 19: 12, 20: 13, 21: 14, 22: 15, 110: 16, 4: 1, 23: 0, 66: 0, 98: 17, 101: 18 };
const padnIdx = kc => PADN_KC[kc] != null ? PADN_KC[kc] : (kc >= 188 && kc <= 203 ? 19 + kc - 188 : 40 + (kc % 20));   // BUTTON_1..16 e outros vão para posições extras (o assistente traduz)
// 15.0: zera o que estiver apertado (controle saiu, app foi para o fundo)
function padnZera() { PADN.b = {}; PADN.ax = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; padPrev = {}; padRep.dir = null }
window.padNativo = function (tipo, a, desce, nome, dev) {
  if (tipo === 'r') { padnZera(); return }
  if (tipo === 'x') {   // o controle desligou ou perdeu o Bluetooth
    if (PADN.on && dev === PADN.dev) { padnZera(); PADN.on = false; window.dispatchEvent(new Event('gamepaddisconnected')) }
    return;
  }
  const novo = !PADN.on || PADN.dev !== dev;
  PADN.on = true; PADN.id = nome || 'Controle'; PADN.dev = dev;
  if (tipo === 'k') { const i = padnIdx(a); PADN.b[i] = !!desce; PADN.log.unshift({ t: 'botão', kc: a, i, d: desce }) }
  else if (tipo === 'm') { PADN.ax = a; }
  if (PADN.log.length > 8) PADN.log.length = 8;
  if (novo) { padUltId = PADN.id; try { padOn = true } catch (e) { } padNovo(PADN.id); window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: padVirtual() })) }
  padTesteAtualiza();
};
function padVirtual() {
  const A = PADN.ax, n = 60, btn = Array.from({ length: n }, (_, i) => ({ pressed: !!PADN.b[i], value: PADN.b[i] ? 1 : 0 }));
  // gatilhos analógicos e direcional que chega como eixo (hat)
  if (A[4] > .4) btn[6] = { pressed: true, value: A[4] }; if (A[5] > .4) btn[7] = { pressed: true, value: A[5] };
  if (A[6] < -.5) btn[14] = { pressed: true, value: 1 }; if (A[6] > .5) btn[15] = { pressed: true, value: 1 };
  if (A[7] < -.5) btn[12] = { pressed: true, value: 1 }; if (A[7] > .5) btn[13] = { pressed: true, value: 1 };
  // analógico direito: alguns controles usam Z/RZ, outros RX/RY
  const rx = Math.abs(A[8]) > Math.abs(A[2]) ? A[8] : A[2], ry = Math.abs(A[9]) > Math.abs(A[3]) ? A[9] : A[3];
  return { id: PADN.id, index: 0, connected: true, mapping: 'standard', timestamp: performance.now(), axes: [A[0] || 0, A[1] || 0, rx || 0, ry || 0], buttons: btn, nativo: true };
}
{
  const orig = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : null;
  try { navigator.getGamepads = () => { let l = []; try { l = orig ? [...orig()].filter(Boolean) : [] } catch (e) { } return PADN.on ? [padVirtual(), ...l] : l } } catch (e) { }
}
// painel de teste: o que o controle está mandando agora
function padTesteHTML() {
  const gps = padLista(), g = gps[0], nat = PADN.on;
  const press = g ? g.buttons.map((x, i) => x && x.pressed ? i : null).filter(x => x != null) : [];
  const eixos = g ? g.axes.map(v => (v || 0).toFixed(2)).join(' · ') : '–';
  return `<div class='padteste' id='padteste'><b>🧪 Teste do controle</b>
   <div>Origem: <b>${nat ? 'Android (app)' : g ? 'navegador' : 'nenhum controle'}</b>${g ? ' · ' + esc(String(g.id).slice(0, 50)) : ''}</div>
   <div>Botões apertados agora: <b>${press.length ? press.map(i => (PAD_NOMES[i] || 'extra') + ' (' + i + ')').join(', ') : '–'}</b></div>
   <div>Analógicos: ${eixos}</div>
   <div class='padlog'>${PADN.log.map(x => `<span>${x.d ? '▼' : '▲'} tecla ${x.kc} → ${PAD_NOMES[x.i] || 'extra ' + x.i}</span>`).join('')}</div></div>`;
}
function padTesteAtualiza() { const el = document.getElementById('padteste'); if (el) el.outerHTML = padTesteHTML() }
setInterval(() => { if (document.getElementById('padteste')) padTesteAtualiza() }, 150);
function padToast(txt) {
  const o = document.querySelector('.padtoast'); if (o) o.remove();
  const d = document.createElement('div'); d.className = 'padtoast'; d.innerHTML = icone('controle') + txt;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2400);
}
// com controle físico (ou escolhido nas opções) os botões da tela saem da partida
function padModoFisico() { const c = opts.ctrl || 'auto'; return c === 'pad' || (c === 'auto' && padConectado) }
function padSync() {
  const A = $('#arena'); if (A) A.classList.toggle('padmode', padModoFisico() || (!isTouch() && padConectado));
  padOn = padConectado;
}
window.padSync = padSync;
function padNovo(nome) {
  if (!padConectado) { padConectado = true; padToast('Controle conectado' + (nome ? ' · ' + String(nome).replace(/\(.*?\)/g, '').trim().slice(0, 28) : '')) }
  padSync(); if (!padRaf) padRaf = requestAnimationFrame(padLoop);
}
window.addEventListener('gamepadconnected', e => padNovo(e.gamepad && e.gamepad.id));
window.addEventListener('gamepaddisconnected', () => { if (!padLista().length) { padConectado = false; padSync(); padToast('Controle desconectado') } });
// alguns Android só mostram o controle depois do primeiro botão: procura de tempos em tempos
setInterval(() => { const l = padLista(); if (l.length && !padConectado) padNovo(l[0].id) }, 1500);

/* ----- navegação nos menus (setas/direcional/analógico, A confirma, B volta) ----- */
const FOCAVEIS = 'button:not([disabled]):not([hidden]),.pc[data-k],.slot[data-k],[data-mk],.pk,input[type=range],select,input[type=text],.modecard,[data-colpick],[data-colcard],label.chip';   // 14.0: [data-mk] inteiro (não relacionados do Manager) e cartas da coleção
function camadaAtiva() {
  if ($('.lendafx')) return $('.lendafx');
  if ($('#splash')) return null;
  if ($('#arena').classList.contains('open')) { const o = $('#aov'); if (o && o.style.display === 'flex') return o; if ($('#hudEd')) return $('#hudEd'); return null }
  if ($('#modal').classList.contains('open')) return $('#sheet');
  if (!$('#home').classList.contains('hide')) return $('#home');
  if ($('#mgr').classList.contains('open')) return $('#mgr');
  if ($('#lg').classList.contains('open')) return $('#lg');
  return document.body;
}
const visivel = el => { if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth };
function focaveis(root) {
  let l = [...root.querySelectorAll(FOCAVEIS)].filter(e => !e.closest('[hidden]') && !(root === document.body && e.closest('#home,#modal,#lg,#mgr,#arena')));
  return l.filter(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' });
}
let gpFoco = null;
/* 12.3: o foco do controle guarda uma "chave" do elemento (id, atributos data-* e texto) e a posição.
   Quando a tela é redesenhada (trocar de aba, por exemplo), o foco volta para o mesmo botão em vez de cair na casinha. */
let gpChave = null, gpRect = null;
function chaveDe(el) {
  if (!el) return null;
  if (el.id) return '#' + el.id;
  const d = [...el.attributes].filter(a => a.name.startsWith('data-') && a.name !== 'data-st').map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  return { sel: el.tagName.toLowerCase() + d, txt: (el.textContent || '').trim().slice(0, 40) };
}
function achaPorChave(root, k) {
  if (!k || !root) return null;
  if (typeof k === 'string') { const e = root.querySelector(k); return e && root.contains(e) ? e : null }
  let l = []; try { l = [...root.querySelectorAll(k.sel)] } catch (e) { }
  l = l.filter(e => visivel(e) || e.getBoundingClientRect().height > 4);
  return l.find(e => (e.textContent || '').trim().slice(0, 40) === k.txt) || (l.length === 1 ? l[0] : l[0]) || null;
}
function restauraFoco() {
  if (gpFoco && gpFoco.isConnected) return gpFoco;
  const root = camadaAtiva(); if (!root) return null;
  let el = achaPorChave(root, gpChave);
  if (!el && gpRect) { const els = focaveis(root); let bs = 1e9; els.forEach(e => { const b = e.getBoundingClientRect(), d = Math.hypot(b.left - gpRect.left, b.top - gpRect.top); if (d < bs) { bs = d; el = e } }) }
  if (el) { gpFoco = null; marcaFoco(el, true) }
  return el;
}
function marcaFoco(el, semRolar) {
  if (gpFoco && gpFoco !== el) gpFoco.classList.remove('gpfocus');
  gpFoco = el; if (!el) { anelFoco(); return }
  gpChave = chaveDe(el); gpRect = el.getBoundingClientRect();
  el.classList.add('gpfocus'); anelFoco();
  if (semRolar) return;
  try { el.focus({ preventScroll: true }) } catch (e) { }
  const r = el.getBoundingClientRect();
  if (r.top < 40 || r.bottom > innerHeight - 20) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
/* 13.2: navegação em qualquer direção (360°). dir pode ser 'u','d','l','r' ou um vetor {x, y} do analógico.
   A distância é medida até a borda do botão (não até o centro), então botões de tamanhos diferentes
   (como TÉCNICO entre TIMES SALVOS e CÓDIGOS) são escolhidos certo; quem está na mesma linha ou coluna tem preferência. */
function navega(dir) {
  const root = camadaAtiva(); if (!root) return;
  const els = focaveis(root); if (!els.length) return;
  if ((!gpFoco || !gpFoco.isConnected || !root.contains(gpFoco)) && restauraFoco() && els.includes(gpFoco)) { }
  else if (!gpFoco || !gpFoco.isConnected || !els.includes(gpFoco)) { marcaFoco(els[0]); return }
  // o botão focado saiu da tela (rolou ou ficou atrás da barra): recomeça do visível mais perto do meio da tela
  if (coberto(gpFoco)) { const vis = els.filter(e => !coberto(e)); let bs = 1e9, el = null; vis.forEach(e => { const b = e.getBoundingClientRect(), d = Math.hypot(b.left + b.width / 2 - innerWidth / 2, b.top + b.height / 2 - innerHeight / 2); if (d < bs) { bs = d; el = e } }); if (el) { marcaFoco(el); SFX.click(); return } }
  const V = typeof dir === 'string' ? { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[dir] : [dir.x, dir.y];
  const m = Math.hypot(V[0], V[1]) || 1, ux = V[0] / m, uy = V[1] / m;
  const a = gpFoco.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bs = 1e9;
  els.forEach(e => {
    if (e === gpFoco || e.contains(gpFoco) || gpFoco.contains(e)) return;
    const b = e.getBoundingClientRect();
    const cx = b.left + b.width / 2 - ax, cy = b.top + b.height / 2 - ay;
    if (cx * ux + cy * uy <= 4) return;                       // tem que estar à frente
    // ponto do candidato mais perto do atual (de borda a borda)
    const gx = b.left > a.right ? b.left - a.right : a.left > b.right ? b.right - a.left : 0;
    const gy = b.top > a.bottom ? b.top - a.bottom : a.top > b.bottom ? b.bottom - a.top : 0;
    const dx = gx || cx * .25, dy = gy || cy * .25;
    const proj = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux);
    if (proj < 0 && Math.abs(cx * ux + cy * uy) < 20) return;
    if (perp > Math.max(40, Math.abs(proj)) * 2.4) return;    // fora do cone da direção
    const mesmaFaixa = Math.abs(ux) > .9 ? (b.bottom > a.top + 4 && b.top < a.bottom - 4) : Math.abs(uy) > .9 ? (b.right > a.left + 4 && b.left < a.right - 4) : false;
    const sc = Math.abs(proj) + perp * (mesmaFaixa ? .3 : 1.8) - (mesmaFaixa ? 15 : 0);
    if (sc < bs) { bs = sc; best = e }
  });
  if (best) { marcaFoco(best); SFX.click() }
  else if (Math.abs(uy) > .7) { const sc = root === document.body ? document.scrollingElement : root; sc.scrollBy({ top: uy > 0 ? 140 : -140, behavior: 'smooth' }) }
}
function principal() {
  const root = camadaAtiva(); if (!root) return null;
  const els = focaveis(root);
  return els.find(e => e.matches('#ago,#ares,#aend,#lgnext,#sogo,.btn-play')) || els.find(e => e.matches('.modecard,.chip.on')) || els[0] || null;
}
function confirma() {
  let el = gpFoco && gpFoco.isConnected && camadaAtiva() && camadaAtiva().contains(gpFoco) ? gpFoco : null;
  if (!el) { el = principal(); if (!el) return; marcaFoco(el) }
  if (el.matches('input[type=range]')) return;
  if (el.matches('input[type=text]')) { el.focus(); return }
  gpChave = chaveDe(el); gpRect = el.getBoundingClientRect();
  el.click();
  // a tela pode ter sido redesenhada: volta para o mesmo botão
  if (!el.isConnected) restauraFoco();
  setTimeout(() => { if (gpFoco && !gpFoco.isConnected) restauraFoco(); padUsado = true; focoNaTela(); anelFoco() }, 60);
}
/* 12.3: L1 e R1 trocam de aba nos menus (Manager e Carreira); no Calendário passam os meses
   (no último mês, R1 vai para a próxima aba; no primeiro, L1 volta para a anterior). */
function trocaAba(d) {
  const root = camadaAtiva(); if (!root || root.id !== 'mgr') return false;
  const mes = root.querySelector(`[data-md='mes'][data-v='${d}']`);
  if (mes && !mes.disabled) { mes.click(); SFX.click(); setTimeout(() => { const n = document.querySelector('#mgr .mdmes b'); if (n) padToast(n.textContent) }, 0); return true }
  const tabs = [...root.querySelectorAll('.mgtabs .chip')]; if (!tabs.length) return false;
  const i = tabs.findIndex(t => t.classList.contains('on')), j = i + d;
  if (i < 0 || j < 0 || j >= tabs.length) return false;
  tabs[j].click();
  const nova = document.querySelector('#mgr .mgtabs .chip.on'); if (nova) marcaFoco(nova, true);
  return true;
}
/* ----- 12.3: anel de foco por cima da tela, no formato do botão (os botões inclinados cortavam a borda) ----- */
let anelEl = null;
// 14.0: o botão está escondido atrás de outra coisa (ex.: rolou para baixo da barra superior do Draft)?
function coberto(el) {
  const r = el.getBoundingClientRect(), pts = [[.5, .5], [.2, .3], [.8, .7]];
  return pts.every(([fx, fy]) => { const x = r.left + r.width * fx, y = r.top + r.height * fy; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true; const h = document.elementFromPoint(x, y); return h && !el.contains(h) && !h.contains(el) && h.id !== 'gpanel' });
}
function anelFoco() {
  if (!anelEl) { anelEl = document.createElement('div'); anelEl.id = 'gpanel'; anelEl.innerHTML = `<svg><polygon/></svg>`; document.body.appendChild(anelEl) }
  const el = gpFoco, root = camadaAtiva();
  // 13.2: só mostra se o botão focado está na tela ativa agora (antes ficava preso em botão de outra tela)
  if (!el || !el.isConnected || !root || !root.contains(el) || !visivel(el) || coberto(el)) { anelEl.style.display = 'none'; return }
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el), m = /polygon\(\s*([\d.]+)px/.exec(cs.clipPath || '');
  const pad = 3, k = m ? +m[1] : 0, w = r.width, h = r.height;
  anelEl.style.display = 'block';
  anelEl.style.left = (r.left - pad) + 'px'; anelEl.style.top = (r.top - pad) + 'px'; anelEl.style.width = (w + pad * 2) + 'px'; anelEl.style.height = (h + pad * 2) + 'px';
  const pts = k ? [[k, 0], [w, 0], [w - k, h], [0, h]] : [[0, 0], [w, 0], [w, h], [0, h]];
  anelEl.firstChild.setAttribute('viewBox', `${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`);
  anelEl.querySelector('polygon').setAttribute('points', pts.map(p => p.join(',')).join(' '));
  anelEl.classList.toggle('redondo', !k && parseFloat(cs.borderRadius) > 6);
  if (!k && parseFloat(cs.borderRadius) > 6) anelEl.style.borderRadius = (parseFloat(cs.borderRadius) + pad) + 'px';
}
window.addEventListener('scroll', () => anelFoco(), true);
window.addEventListener('resize', () => anelFoco());
// 13.2: trocou de tela (abriu janela, voltou para a tela inicial, entrou num modo): o foco vai para a tela nova
function focoNaTela() {
  if (!gpFoco || !padUsado) return;
  const root = camadaAtiva(); if (!root || $('#splash')) return;
  if (gpFoco.isConnected && root.contains(gpFoco) && visivel(gpFoco)) return;
  if (!restauraFoco() || !root.contains(gpFoco)) { const el = principal(); if (el) marcaFoco(el, true) }
}
setInterval(() => { if (gpFoco) { focoNaTela(); anelFoco() } else if (anelEl && anelEl.style.display !== 'none') anelFoco() }, 120);
// "voltar": mesma lógica do botão voltar do Android
function voltar() {
  if ($('.lendafx')) return $('.lendafx').click();
  if ($('#arena').classList.contains('open')) { const A = $('#arena'); if (hudEd) hudEd.cancel(); else if (A._back) A._back(); return }
  if ($('#modal').classList.contains('open')) { const x = $('#x'); if (x) x.click(); else close(); return }
  if ($('#lg').classList.contains('open')) { const e = $('#lgedit') || document.querySelector('[data-ko=sair]'); if (e) { e.click(); return } }
  if ($('#home').classList.contains('hide')) { showHome(); return }
}
function ajustaRange(d) { if (gpFoco && gpFoco.matches('input[type=range]')) { gpFoco.value = +gpFoco.value + d * (+gpFoco.step || 1) * 5; gpFoco.dispatchEvent(new Event('input', { bubbles: true })); gpFoco.dispatchEvent(new Event('change', { bubbles: true })); return true } return false }
function emJogo() { return !!(eng && $('#arena').classList.contains('open') && $('#aov').style.display !== 'flex' && !$('#hudEd')) }
function padLoop() {
  padRaf = requestAnimationFrame(padLoop);
  const gp0 = padLista()[0]; if (!gp0) return;
  // 14.1: assistente de reconhecimento: lê os botões crus do controle
  if (padCal) return padCalPasso(gp0);
  const gp = padStdGp(gp0);
  padUltimo(gp);
  if (!padArmado) {
    const solto = !gp.buttons.some(x => x && (x.pressed || x.value > .5)) && Math.hypot(gp.axes[0] || 0, gp.axes[1] || 0) < .35;
    if (solto) padArmado = true; else { padPrev = {}; padRep.dir = null; return }
  }
  // 12.2: mapeando um botão: o primeiro que for apertado vale
  if (padCaptura) { for (let i = 0; i < gp.buttons.length; i++) { const v = !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5)); if (v && !padCapPrev[i]) { padCapPrev = {}; padAtribui(padCaptura, i); break } padCapPrev[i] = v } return }
  const b = k => !!(gp.buttons[k] && gp.buttons[k].pressed), ed = k => { const v = b(k), w = v && !padPrev[k]; padPrev[k] = v; return w };
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  // 13.2: direção em 360°: analógico (qualquer ângulo) ou direcional (com diagonais, apertando dois)
  let vx = (b(15) ? 1 : 0) - (b(14) ? 1 : 0), vy = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
  if (!vx && !vy && Math.hypot(ax, ay) > .6) { vx = ax; vy = ay }
  let dir = null;
  if (vx || vy) { const ang = Math.atan2(vy, vx), set = Math.round(ang / (Math.PI / 8)); dir = { x: Math.cos(set * Math.PI / 8), y: Math.sin(set * Math.PI / 8), k: 's' + set } }
  const A = ed(0), B = ed(1), ST = ed(9), L1 = ed(4), R1 = ed(5);
  if (A || B || dir) padUsado = true;
  if (emJogo()) { padRep.dir = null; return }   // na partida quem cuida é o laço da própria arena
  if (L1) trocaAba(-1); if (R1) trocaAba(1);
  const now = performance.now();
  if (dir) {
    const lado = Math.abs(dir.x) > .9 ? (dir.x > 0 ? 1 : -1) : 0;
    if (dir.k !== padRep.dir) { padRep = { dir: dir.k, t: now + 380 }; if (!(lado && ajustaRange(lado))) navega(dir) }
    else if (now > padRep.t) { padRep.t = now + 140; if (!(lado && ajustaRange(lado))) navega(dir) }
  } else padRep.dir = null;
  if (A) confirma();
  if (B) voltar();
  if (ST && !$('#arena').classList.contains('open')) { if ($('#modal').classList.contains('open') && $('#sheet').dataset.opts === '1') close(); else openOptions() }
}
/* ----- 12.2: mapa de botões configurável (Bluetooth ou fio) -----
   Índices do padrão de controle: 0 X/A · 1 Bolinha/B · 2 Quadrado/X · 3 Triângulo/Y · 4 L1 · 5 R1 · 6 L2 · 7 R2 · 8 Share · 9 Options
   Padrão: X passe, Quadrado chute, Bolinha cruzamento, Triângulo enfiada, R2 correr, L1 trocar (na Carreira, sem a bola: pedir). */
const PAD_ACOES = [['pass', 'Passe'], ['shoot', 'Chute (segure para força) · sem a bola: carrinho'], ['cross', 'Cruzamento'], ['thru', 'Bola enfiada'], ['col', 'Chute colocado (com curva; segure para força)'], ['sprint', 'Correr'], ['sw', 'Trocar jogador · na Carreira: pedir a bola'], ['pause', 'Pausar']];
const PAD_PADRAO = { pass: 0, shoot: 2, cross: 1, thru: 3, col: 5, sprint: 7, sw: 4, pause: 9 };
/* ----- 14.1: reconhecimento automático do modelo do controle -----
   O jogo lê o nome que o controle informa e descobre o modelo (Xbox, PlayStation, Switch ou outro). Os nomes dos
   botões na tela seguem o modelo. Por dentro, tudo usa a ordem padrão (0 = botão de baixo, 1 = direita, 2 = esquerda,
   3 = cima, 4/5 = ombros, 6/7 = gatilhos, 8 = select, 9 = start/menu). Alguns controles (o de Xbox por Bluetooth,
   principalmente) chegam numa ordem diferente: aí o jogo traduz pela tabela do modelo, e o assistente
   "Reconhecer meus botões" pede para apertar cada botão uma vez e guarda a tradução daquele controle. */
const PAD_NOMES_MOD = {
  ps: ['X', 'Bolinha', 'Quadrado', 'Triângulo', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', '↑', '↓', '←', '→', 'PS'],
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', '↑', '↓', '←', '→', 'Xbox'],
  switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'LS', 'RS', '↑', '↓', '←', '→', 'Home'],
  generico: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'LS', 'RS', '↑', '↓', '←', '→', 'Home']
};
const PAD_MOD_NOME = { ps: 'PlayStation', xbox: 'Xbox', switch: 'Nintendo Switch', generico: 'Controle genérico' };
let padUltId = '';
function padModelo(gp) {
  const f = opts.padTipo || 'auto'; if (f !== 'auto') return f;
  const id = String((gp || padLista()[0] || {}).id || padUltId || '').toLowerCase();
  if (/xbox|xinput|microsoft|045e|x-box/.test(id)) return 'xbox';
  if (/playstation|dualshock|dualsense|sony|054c|ps[345]|wireless controller/.test(id)) return 'ps';
  if (/nintendo|057e|pro controller|joy-?con|switch/.test(id)) return 'switch';
  return id ? 'generico' : 'ps';
}
const PAD_NOMES = new Proxy([], { get: (t, k) => { const l = PAD_NOMES_MOD[padModelo()] || PAD_NOMES_MOD.ps; return l[k] } });
// tabelas conhecidas de controles que não chegam na ordem padrão (cru → padrão); eixos dos gatilhos e do direcional
const PAD_TAB = {
  xbox: { b: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 8, 7: 9, 8: 16, 9: 10, 10: 11 }, gat: [2, 5], hat: [6, 7] },
  ps: { b: { 0: 2, 1: 0, 2: 1, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 16 }, hat: [6, 7] }
};
function padStdGp(gp) {
  const cal = (opts.padCal || {})[gp.id];
  if (!cal && gp.mapping === 'standard') return gp;
  const tab = cal || PAD_TAB[padModelo(gp)];
  if (!tab) return gp;
  const btn = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
  Object.entries(tab.b).forEach(([r, st]) => { const x = gp.buttons[r]; if (x && (x.pressed || x.value > .5)) btn[st] = { pressed: true, value: x.value || 1 } });
  (tab.gat || []).forEach((ax, i) => { if (ax == null) return; const v = gp.axes[ax], rep = tab.gatRepouso ? tab.gatRepouso[i] : -1; if (v != null && Math.abs(v - (rep == null ? -1 : rep)) > .6) btn[6 + i] = { pressed: true, value: 1 } });
  if (tab.hat) { const hx = gp.axes[tab.hat[0]], hy = gp.axes[tab.hat[1]]; if (hx != null && hy != null) { if (hx < -.5) btn[14] = { pressed: true, value: 1 }; if (hx > .5) btn[15] = { pressed: true, value: 1 }; if (hy < -.5) btn[12] = { pressed: true, value: 1 }; if (hy > .5) btn[13] = { pressed: true, value: 1 } } }
  return { id: gp.id, mapping: 'standard', axes: gp.axes, buttons: btn, index: gp.index, connected: true };
}
window.padStdGp = padStdGp;
let padUlt = { k: null };
function padUltimo(gp) { for (let i = 0; i < gp.buttons.length; i++) { const x = gp.buttons[i]; if (x && x.pressed) { if (padUlt.k !== i) { padUlt = { k: i }; const el = document.getElementById('padult'); if (el) el.textContent = (PAD_NOMES[i] || 'Botão ' + i) } return } } padUlt.k = null }
/* ----- assistente: aperte cada botão uma vez ----- */
const PAD_CAL_DICA = ['o botão de BAIXO dos quatro da direita', 'o botão da DIREITA dos quatro', 'o botão da ESQUERDA dos quatro', 'o botão de CIMA dos quatro', 'o ombro ESQUERDO (o de cima)', 'o ombro DIREITO (o de cima)', 'o gatilho ESQUERDO (o de baixo)', 'o gatilho DIREITO (o de baixo)', 'o botão pequeno da ESQUERDA do meio (Select / View / Share / −)', 'o botão pequeno da DIREITA do meio (Start / Menu / Options / +)'];
let padCal = null;
function padCalInicia() {
  const gp = padLista()[0];
  if (!gp) { padToast('Conecte o controle primeiro'); return }
  padCal = { id: gp.id, i: 0, b: {}, gat: [], gatRepouso: [], prevB: [], repA: gp.axes.slice(), solto: false };
  padCalTela();
}
function padCalTela(ok) {
  const m = padModelo(), nome = PAD_NOMES_MOD[m][padCal.i];
  $('#sheet').innerHTML = `<h2>🎮 Reconhecer meus botões <button class='chip' data-padcalx='1'>Cancelar</button></h2>
   <p class='lbl' style='text-align:left'>Controle: <b>${esc(PAD_MOD_NOME[m])}</b>. Aperte cada botão pedido uma vez (${padCal.i + 1} de 10).</p>
   ${ok ? `<p class='lbl' style='color:#4ade80;text-align:left'>✅ ${ok}</p>` : ''}
   <div class='padcal'><b>${esc(nome)}</b><span>${PAD_CAL_DICA[padCal.i]}</span></div>
   <div class='acts' style='margin-top:10px'><button class='chip' data-padcalpula='1'>Meu controle não tem esse botão</button></div>`;
  $('#modal').classList.add('open'); $('#sheet').dataset.opts = '';
}
function padCalPasso(gp) {
  const C = padCal; if (!C || gp.id !== C.id) return;
  const bs = gp.buttons.map(x => !!(x && (x.pressed || x.value > .5)));
  // espera soltar tudo antes do próximo botão
  if (!C.solto) { if (!bs.some(Boolean) && gp.axes.every((v, i) => i < 2 || Math.abs(v - C.repA[i]) < .3)) C.solto = true; C.prevB = bs; return }
  let cru = null, eixo = null;
  for (let i = 0; i < bs.length; i++) if (bs[i] && !C.prevB[i] && C.b[i] == null) { cru = i; break }
  if (cru == null && (C.i === 6 || C.i === 7)) for (let a = 2; a < gp.axes.length; a++) if (Math.abs(gp.axes[a] - C.repA[a]) > .6 && !C.gat.includes(a)) { eixo = a; break }
  C.prevB = bs;
  if (cru == null && eixo == null) return;
  if (cru != null) C.b[cru] = C.i; else { C.gat[C.i - 6] = eixo; C.gatRepouso[C.i - 6] = C.repA[eixo] }
  SFX.click(); padCalProx(`${PAD_NOMES_MOD[padModelo()][C.i]} reconhecido`);
}
function padCalProx(ok) {
  const C = padCal; C.i++; C.solto = false;
  if (C.i < 10) return padCalTela(ok);
  const gp = padLista()[0], b = { ...C.b };
  // direcional: botões crus 12–15 (se o controle tiver) ou eixos 6/7
  if (gp && gp.buttons.length >= 16) [12, 13, 14, 15].forEach(i => { if (b[i] == null) b[i] = i });
  opts.padCal = opts.padCal || {};
  opts.padCal[C.id] = { b, gat: C.gat, gatRepouso: C.gatRepouso, hat: gp && gp.axes.length >= 8 ? [6, 7] : null };
  saveOpts(); padCal = null; SFX.coin();
  padToast('Controle reconhecido: ' + PAD_MOD_NOME[padModelo()]);
  padTelaMapa(`<p class='lbl' style='color:#4ade80;text-align:left'>✅ Pronto! O jogo agora usa os botões do seu controle.</p>`);
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-padcal]')) { SFX.click(); return padCalInicia() }
  if (e.target.closest('[data-padcalx]')) { SFX.click(); padCal = null; return padTelaMapa() }
  if (e.target.closest('[data-padcalpula]')) { SFX.click(); return padCalProx('Pulado') }
  const tp = e.target.closest('[data-padtipo]'); if (tp) { SFX.click(); opts.padTipo = tp.dataset.padtipo; saveOpts(); return padTelaMapa() }
});
// controle novo: avisa o modelo; se ele não chega na ordem padrão e não há tabela, abre o assistente (fora da partida)
window.addEventListener('gamepadconnected', e => {
  const gp = e.gamepad; if (!gp) return; padUltId = gp.id;
  setTimeout(() => {
    const m = padModelo(gp);
    padToast('Controle reconhecido: ' + PAD_MOD_NOME[m]);
    if (gp.mapping !== 'standard' && !(opts.padCal || {})[gp.id] && !$('#arena').classList.contains('open')) { padTelaMapa(); padCalInicia() }
  }, 2600);
});
const PAD_TECLA_ACAO = { pass: 'KeyJ', shoot: 'KeyK', cross: 'KeyI', thru: 'KeyL', sprint: 'ShiftLeft', sw: 'KeyQ', pause: 'Escape' };
function padMapa() {
  const u = opts.padMapa || {}, m = { ...PAD_PADRAO, ...u };
  // 15.1: mapa salvo antes do chute colocado existir: se o R1 já faz outra coisa, o colocado fica sem botão até ser mapeado
  if (u.col == null && Object.keys(u).some(k => k !== 'col' && u[k] === PAD_PADRAO.col)) m.col = -1;
  return m;
}
function padResumo(car) { const m = padMapa(), n = i => PAD_NOMES[i] || ('Botão ' + i); return `${n(m.pass)} passe · ${n(m.shoot)} chute · ${n(m.cross)} cruzamento · ${n(m.thru)} enfiada ·${m.col >= 0 ? ` ${n(m.col)} colocado ·` : ''} ${n(m.sprint)} correr · ${n(m.sw)} ${car ? 'pedir a bola' : 'trocar'} · ${n(m.pause)} pausa` }
let padCaptura = null, padCapPrev = {};
function padTelaMapa(aviso) {
  const m = padMapa();
  const gp = padLista()[0], mod = padModelo(gp), cal = gp && (opts.padCal || {})[gp.id];
  const modo = !gp ? 'nenhum controle conectado agora' : cal ? 'botões reconhecidos pelo assistente' : gp.mapping === 'standard' ? 'botões na ordem padrão' : PAD_TAB[mod] ? 'traduzido pela tabela do modelo' : 'ordem desconhecida: use o assistente';
  $('#sheet').innerHTML = `<h2>🎮 Botões do controle <button class='chip' id='x'>Fechar</button></h2>${aviso || ''}
   <div class='card2 padmod'><div><b>${esc(PAD_MOD_NOME[mod])}</b><small>${gp ? esc(String(gp.id).slice(0, 60)) + ' · ' : ''}${modo}</small></div><div class='padult'>Último botão: <b id='padult'>–</b></div></div>
   <div class='oprow'><span class='opl'>Modelo <small>no automático o jogo descobre sozinho</small></span><div class='tac'>${[['auto', 'Automático'], ['xbox', 'Xbox'], ['ps', 'PlayStation'], ['switch', 'Switch'], ['generico', 'Outro']].map(([k, t]) => `<button class='chip ${(opts.padTipo || 'auto') === k ? 'on' : ''}' data-padtipo='${k}'>${t}</button>`).join('')}</div></div>
   <div class='acts' style='margin:6px 0 10px'><button class='chip on' data-padcal='1'>🔧 Reconhecer meus botões (aperte cada um uma vez)</button></div>
   ${padTesteHTML()}
   <p class='lbl' style='text-align:left'>Toque em "Mudar" e aperte o botão que você quer no controle (Bluetooth ou fio). Se o botão já era de outra ação, as duas trocam.</p>
   ${PAD_ACOES.map(([k, t]) => `<div class='item2 padrow'><span class='nm'><b>${t}</b></span><span class='padbt'>${padCaptura === k ? '<i>Aperte um botão…</i>' : PAD_NOMES[m[k]] || 'Botão ' + m[k]}</span><button class='chip ${padCaptura === k ? 'on' : ''}' data-padmudar='${k}'>${padCaptura === k ? 'Cancelar' : 'Mudar'}</button></div>`).join('')}
   <div class='acts' style='flex-wrap:wrap;margin-top:8px'><button class='chip' data-padpadrao='1'>↺ Voltar ao padrão</button><button class='chip on' data-padvolta='1'>⚙️ Voltar às opções</button></div>`;
  $('#modal').classList.add('open'); $('#sheet').dataset.opts = '';
}
function padAtribui(acao, idx) {
  const m = padMapa(), outra = Object.keys(m).find(k => k !== acao && m[k] === idx);
  if (outra) m[outra] = m[acao];
  m[acao] = idx; opts.padMapa = m; saveOpts(); padCaptura = null;
  SFX.click(); padTelaMapa(`<p class='lbl' style='color:#4ade80;text-align:left'>✅ ${PAD_ACOES.find(a => a[0] === acao)[1]}: ${PAD_NOMES[idx] || 'Botão ' + idx}${outra ? ` · ${PAD_ACOES.find(a => a[0] === outra)[1]} foi para ${PAD_NOMES[m[outra]] || 'Botão ' + m[outra]}` : ''}</p>`);
}
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-padmapa]')) { SFX.click(); padCaptura = null; return padTelaMapa() }
  const mu = t.closest('[data-padmudar]'); if (mu) { SFX.click(); padCaptura = padCaptura === mu.dataset.padmudar ? null : mu.dataset.padmudar; padCapPrev = {}; const gp0 = padLista()[0]; if (gp0) padStdGp(gp0).buttons.forEach((x, i) => padCapPrev[i] = !!(x && x.pressed)); return padTelaMapa() }
  if (t.closest('[data-padpadrao]')) { SFX.click(); opts.padMapa = { ...PAD_PADRAO }; saveOpts(); padCaptura = null; return padTelaMapa(`<p class='lbl' style='color:#4ade80;text-align:left'>✅ Botões de volta ao padrão.</p>`) }
  if (t.closest('[data-padvolta]')) { SFX.click(); padCaptura = null; return openOptions() }
});
// teclas que o Android envia para botões de controle (quando a API de gamepad não está disponível) → índice do botão
const PAD_TECLAS = { 96: 0, 97: 1, 99: 2, 100: 3, 102: 4, 103: 5, 104: 6, 105: 7, 109: 8, 108: 9, 106: 10, 107: 11, 23: 0 };
function teclaPad(e, sobe) {
  const idx = PAD_TECLAS[e.keyCode]; if (idx == null || padConectado && padLista().length) return false;
  if (!padConectado) { padConectado = true; padSync(); padToast('Controle conectado') }
  e.preventDefault(); e.stopImmediatePropagation();
  if (padCaptura) { if (!sobe) padAtribui(padCaptura, idx); return true }
  const m = padMapa(), acao = Object.keys(m).find(k => m[k] === idx);
  if (emJogo() || ($('#arena').classList.contains('open') && acao === 'pause')) {
    const code = PAD_TECLA_ACAO[acao]; if (code) window.dispatchEvent(new KeyboardEvent(sobe ? 'keyup' : 'keydown', { code, key: code, bubbles: true }));
    return true;
  }
  if (sobe) return true;
  if (idx === 0) confirma(); else if (idx === 1) voltar(); else if (idx === 4) trocaAba(-1); else if (idx === 5) trocaAba(1); else if (idx === 9 && !$('#arena').classList.contains('open')) openOptions();
  return true;
}
window.addEventListener('keydown', e => {
  if (teclaPad(e, false)) return;
  // setas/direcional no menu (fora da partida e fora de campos de texto)
  if (e.key === 'Escape' && !$('#arena').classList.contains('open') && !$('#splash')) { e.preventDefault(); voltar(); return }
  const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[e.key];
  if (!k || emJogo() || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '') && !(e.target.type === 'range')) return;
  if ($('#splash')) return;
  if ((k === 'l' || k === 'r') && gpFoco && gpFoco.matches('input[type=range]')) return;
  e.preventDefault(); navega(k);
}, true);
window.addEventListener('keyup', e => { teclaPad(e, true) }, true);
/* 15.0: tocou na tela = está usando o toque. O foco do controle some e o controle fica "desarmado" até tudo estar
   solto (botões soltos e analógico no centro): um botão ou analógico preso (controle em cima da mesa, apertado no
   bolso, que dormiu sem avisar) não pode mais navegar nem confirmar sozinho e levar para outra tela. */
let padArmado = true;
document.addEventListener('pointerdown', () => { if (gpFoco) { gpFoco.classList.remove('gpfocus'); gpFoco = null } padArmado = false; padUsado = false; if (anelEl) anelEl.style.display = 'none' }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { try { padnZera() } catch (e) { } padArmado = false } });
// a arena nasce com ou sem botões na tela conforme o modo de controle
{
  const _sp = showPlay;
  showPlay = function () { _sp(); padSync(); if (padModoFisico() && !padConectado && isTouch()) padToast('Modo controle físico: conecte um controle (ou troque nas Opções)'); narraMonta($('#arena')); const h = $('.kbhint'); if (h && padConectado) h.innerHTML = '<b>Analógico</b> mover · ' + padResumo(MODO === 'carreira') };
}

/* =====================================================================
   NARRAÇÃO: frases que acompanham o lance (texto na tela)
   ===================================================================== */
const FR = {
  start: ['Rola a bola! Começa o jogo entre {A} e {B}.', 'Apita o árbitro e está valendo!', 'Bola em jogo! {A} e {B} já estão em campo.'],
  goal: ['GOOOOL! É do {T}! {J} balança a rede!', 'GOL! {J} não perdoa e marca para o {T}!', 'Lá dentro! {J} faz o gol do {T}!', 'GOOOL! Que finalização de {J}!'],
  golContra: ['Gol contra! A bola desvia em {J} e morre no fundo da rede.', 'Que azar! {J} manda contra o próprio gol.'],
  save: ['Que defesa de {G}!', 'Espalmou! {G} salva o time no chute de {J}.', 'Pegou! {G} estava atento.', 'Defesaça de {G}!'],
  post: ['Na trave! Passou raspando!', 'Bola no poste! Por muito pouco!', 'Explode na trave!'],
  wide: ['Pra fora! {J} tentou, mas não acertou o alvo.', 'Isolou! A bola vai longe do gol.', 'Passou perto! {J} quase marca.'],
  shot: ['{J} arrisca!', 'Chute de {J}!', 'Lá vai o chute de {J}!'],
  tackle: ['Boa roubada de bola!', 'Desarme limpo!', 'Chegou firme e levou a bola.'],
  intercept: ['Leu o passe e cortou!', 'Interceptação de {n}!', 'Antecipou e ficou com a bola!'],
  deflect: ['Desviou no meio do caminho!', '{n} estica a perna e desvia!'],
  thru: ['Passe em profundidade!', 'Enfiou a bola nas costas da zaga!', 'Que lançamento!'],
  half: ['Fim do primeiro tempo. {A} {s0} x {s1} {B}.', 'Intervalo! No placar, {A} {s0} x {s1} {B}.'],
  end: ['Fim de jogo! {A} {s0} x {s1} {B}.', 'Apita o árbitro! Acabou: {A} {s0} x {s1} {B}.'],
  corner: ['Escanteio para o {T}.', 'Vai ter escanteio. Bola na área!'],
  goalkick: ['Tiro de meta.', 'Bola com o goleiro, tiro de meta.'],
  throw: ['Lateral para o {T}.', 'Bola pela lateral. Reposição do {T}.'],
  falta: ['Falta! O árbitro marca para o {T}.', 'Apita o árbitro: falta.', 'Chegou atrasado. Falta para o {T}.'],
  penalti: ['PÊNALTI! O árbitro aponta para a marca!', 'É pênalti para o {T}!'],
  cross: ['{J} cruza na área!', 'Lá vem o cruzamento de {J}!', 'Bola levantada na área!'],
  posse: ['{J} conduz pelo meio.', 'Com a bola, {J}.', '{J} procura espaço.', 'O {T} troca passes com calma.', '{J} levanta a cabeça e procura o companheiro.'],
  ataque: ['{J} avança perigosamente!', 'O {T} chega ao ataque com {J}!', '{J} entra na área!'],
  virada: ['Que jogo! O {T} vira a partida!'],
  empata: ['Tudo igual! O {T} empata!']
};
let narraEl = [], narraUlt = 0, narraTimer = 0, narraHide = 0, narraIdx = {};
const pickF = k => { const l = FR[k]; narraIdx[k] = ((narraIdx[k] == null ? Math.random() * l.length | 0 : narraIdx[k]) + 1 + (Math.random() * (l.length - 1) | 0)) % l.length; return l[narraIdx[k]] };
const nomeCurto = n => String(n || '').replace(/ \(contra\)$/, '').split(' ').slice(0, 2).join(' ');
function narraMonta(root) {
  if (!root) return;
  const alvo = root.id === 'arena' ? root : root.querySelector('.simwrap');
  if (!alvo || alvo.querySelector('.narra')) return;
  const d = document.createElement('div'); d.className = 'narra'; d.innerHTML = `<span class='tag'>${icone('microfone')}Narração</span><span class='tx'></span>`;
  alvo.appendChild(d);
}
function narraFala(txt, forte) {
  if (opts.narra === 'off') return;   // 15.0: narração só em texto (a voz do leitor do aparelho saiu)
  narraUlt = performance.now();
  document.querySelectorAll('.narra').forEach(n => { n.querySelector('.tx').textContent = txt; n.classList.add('on'); n.classList.toggle('gol', !!forte) });
  clearTimeout(narraHide); narraHide = setTimeout(() => document.querySelectorAll('.narra').forEach(n => n.classList.remove('on')), forte ? 3600 : 2800);
}
function narraEv(ev) {
  if (!eng || engMute || (eng.skipping && eng.skipping())) return;
  const M = eng.M, mine = ev.team === 0, tA = esc(teamName), tB = esc(opp ? opp.name : ''), sc = M.score;
  const f = (k, o) => pickF(k).replace(/\{(\w+)\}/g, (_, x) => ({ A: teamName, B: opp ? opp.name : '', T: ev.team == null ? '' : mine ? teamName : (opp ? opp.name : ''), s0: sc[0], s1: sc[1], ...o })[x] ?? '');
  switch (ev.type) {
    // 11.0: com a entrada em campo, a narração do começo espera o fim da cerimônia
    case 'start': if (!(eng && eng.emEntrada && eng.emEntrada())) narraFala(f('start')); break;
    case 'entradaFim': narraFala(f('start')); break;
    case 'goal': {
      const s = ev.score || sc, viro = (mine && s[0] === s[1] + 1 && s[0] >= 2 && M._antes && M._antes < 0) || (!mine && s[1] === s[0] + 1 && s[1] >= 2 && M._antes > 0);
      const t = ev.own ? f('golContra', { J: nomeCurto(ev.name) }) : f('goal', { J: nomeCurto(ev.name) });
      narraFala(t + (s[0] === s[1] ? ' ' + f('empata') : viro ? ' ' + f('virada') : '') + ` ${teamName} ${s[0]} x ${s[1]} ${opp ? opp.name : ''}.`, true);
      M._antes = s[0] - s[1]; break;
    }
    case 'save': narraFala(f('save', { G: nomeCurto(ev.gk), J: nomeCurto(ev.shooter) })); break;
    case 'post': narraFala(f('post')); break;
    case 'wide': narraFala(f('wide', { J: nomeCurto(ev.name) })); break;
    case 'shot': if (performance.now() - narraUlt > 1200) narraFala(f('shot', { J: nomeCurto(ev.name) })); break;
    case 'tackle': if (performance.now() - narraUlt > 4000 && Math.random() < .5) narraFala(f('tackle')); break;
    case 'intercept': case 'deflect': if (performance.now() - narraUlt > 3000 && Math.random() < .6) narraFala(f(ev.type).replace('{n}', (ev.name || '').split(' ')[0])); break;
    case 'thru': if (performance.now() - narraUlt > 2500) narraFala(f('thru')); break;
    case 'half': narraFala(f('half')); break;
    case 'end': narraFala(f('end'), true); break;
    case 'corner': narraFala(f('corner')); break;
    case 'goalkick': if (performance.now() - narraUlt > 3000) narraFala(f('goalkick')); break;
    case 'falta': narraFala(f('falta')); break;
    case 'penalti': narraFala(f('penalti')); break;
    case 'throw': if (performance.now() - narraUlt > 4000 && Math.random() < .5) narraFala(f('throw')); break;
    case 'cross': if (performance.now() - narraUlt > 1500) narraFala(f('cross', { J: nomeCurto(ev.name) })); break;
  }
}
// sem lance importante por alguns segundos: comenta a posse de bola
setInterval(() => {
  if (!eng || !eng.M || eng.isPaused() || engMute || (eng.skipping && eng.skipping()) || eng.M.state !== 'play' || !document.querySelector('.narra')) return;
  if (performance.now() - narraUlt < 5200) return;
  const o = eng.M.ball.owner; if (!o) return;
  const mine = o.t.side === 0, fwdX = mine ? eng.M.ball.x : 105 - eng.M.ball.x;
  const k = fwdX > 75 ? 'ataque' : 'posse';
  narraFala(pickF(k).replace('{J}', nomeCurto(o.name)).replace('{T}', mine ? teamName : opp.name));
}, 1000);
{
  const _es = engSounds;
  engSounds = function (ev, mine) { _es(ev, mine); try { narraEv(ev) } catch (e) { } };
  const _sl = showLive;
  showLive = function () { _sl(); narraMonta($('#sheet')); narraUlt = 0; try { narraEv({ type: 'start' }) } catch (e) { } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && window.speechSynthesis) try { speechSynthesis.cancel() } catch (e) { } });
  const _so = stopEngine;
  stopEngine = function () { _so(); if (window.speechSynthesis) try { speechSynthesis.cancel() } catch (e) { } };
}

/* =====================================================================
   O REI: carta lendária com aviso especial (só no modo Draft)
   ===================================================================== */
let reiVistos = null;
{ const _ed = entrarDraft; entrarDraft = function () { reiVistos = null; _ed() }; $('#modeDraft').onclick = entrarDraft }
function lendaFx(p, txt) {
  if (MODO !== 'draft' || !p) return;
  const o = document.querySelector('.lendafx'); if (o) o.remove();
  const d = document.createElement('div'); d.className = 'lendafx';
  d.innerHTML = `<div class='raios'></div><h3>${icone('coroa')} CARTA LENDÁRIA</h3><div class='pc t6'><span class='r'>${p.role}</span><span class='ic'>${face(p, kit)}</span><span class='n'>${esc(p.name)}</span><span class='st'>${stars(p.s)}</span></div><p>${txt}</p><p style='font-weight:600;font-size:.74rem;color:#86efac'>Toque para continuar</p>`;
  d.onclick = () => { d.remove(); SFX.click() };
  document.body.appendChild(d);
  SFX.goal(true); setTimeout(() => SFX.crowd(), 600);
  setTimeout(() => { if (d.isConnected) d.remove() }, 6000);
}
{
  // pacote com O Rei: aviso depois que as cartas viram
  const _cp = comprarPacote;
  comprarPacote = function (id) {
    const antes = new Set(colecao);
    _cp(id);
    const rei = colecao.map(byId).find(p => p && p.s >= 6 && !antes.has(p.id));
    if (rei) setTimeout(() => lendaFx(rei, 'Você conquistou <b>O Rei</b>! Ele já está na sua coleção.'), 1300);
  };
  // O Rei escalado (pela coleção, pelo sorteio do administrador ou carregando time): aviso também
  const _r = render;
  render = function () {
    _r();
    if (MODO !== 'draft' || mgST) return;
    const ag = new Set([...Object.values(lineup), ...Object.values(bench)].filter(id => byId(id) && byId(id).s >= 6));
    if (reiVistos) ag.forEach(id => { if (!reiVistos.has(id)) setTimeout(() => lendaFx(byId(id), '<b>O Rei</b> entrou no seu time! Carta lendária escalada.'), 250) });
    reiVistos = ag;
  };
}

/* =====================================================================
   NOVIDADES DA VERSÃO (botão na tela inicial)
   ===================================================================== */
const NOVIDADES = [
  { v: 'Beta 15.2', d: '03/12/2026', s: [
    ['Goleiro de frente para a bola', ['Ao se reposicionar o goleiro virava para onde andava e voltava para o gol de costas para a bola. Agora ele fica sempre de frente para ela e recua andando de costas (as pernas andam para trás de verdade). Só vira de costas para correr atrás de uma bola que já passou por ele.']],
    ['Pulo para a esquerda e para a direita', ['Com o celular deitado o mergulho saía na diagonal. Agora ele pula reto para o lado da bola: para baixo da tela o corpo cai de frente para a câmera e se estica para baixo; para cima, salta, voa e cai deitado para o fundo. Uma sombra comprida no chão mostra o corpo deitado.', 'O pulo ficou explosivo: ele firma os pés, dá um passinho para o lado e só pula perto de a bola chegar (antes pulava cedo e voava devagar por quase 1 segundo). O voo agora sempre sai do chão.']]
  ] },
  { v: 'Beta 15.1', d: '03/12/2026', s: [
    ['Goleiro de verdade', ['Achamos por que o goleiro pulava para o lado errado: o giro do corpo no mergulho era calculado pelo lado do campo, não pelo lado da tela. Com o celular em pé, o goleiro de cima caía para o lado contrário ao da bola; com o celular deitado, parecia cair para trás. Agora ele mergulha sempre para o lado da bola, na tela.', 'O mergulho ficou de verdade: ele espera o tempo de reação, agacha, empurra o chão e o corpo voa até a bola (antes quase não saía do lugar e levantava num quadro só). Depois fica um instante no chão e levanta.', 'Mais decisão: ele lê o trajeto da bola (inclusive a curva) e escolhe entre dar o passo e agarrar em pé ou mergulhar. No 1 contra 1 ele encurta até a bola e se joga nos pés do atacante; dá certo conforme a qualidade e a envergadura dele e o seu drible. Se errar, fica no chão e você passa.', 'Cada goleiro tem uma altura e envergadura: goleiro alto alcança mais longe.']],
    ['Defesa com as mãos', ['Antes a bola "teletransportava" para o goleiro e ficava na altura da cintura, sem as mãos nela. Agora a bola vai até as luvas e fica entre elas em todas as poses: agachando, no peito, no alto, deitado no mergulho e armando a reposição, com a luva da frente por cima da bola.']],
    ['Chute colocado', ['Arraste o botão CHUTE para a esquerda (aparece a setinha, como no PASSE): o botão mostra COLOCADO e a bola sai com menos força, mais precisão e faz uma curva em arco para o canto (com o analógico você escolhe o canto; solto, vai no canto mais longe). Segure para dar força, como no chute normal.', 'No teclado: U. No controle: R1 (dá para trocar em Botões do controle).', 'O goleiro tenta prever a curva, mas o que decide a defesa é a envergadura e a qualidade dele. Os atacantes do computador também batem colocado de vez em quando.']]
  ] },
  { v: 'Beta 15.0', d: '03/12/2026', s: [
    ['Manager abrindo outra tela: corrigido', ['Causa 1 · controle "fantasma": quando o controle desliga, dorme ou perde o Bluetooth, o Android não avisa que os botões e o analógico foram soltos. O jogo ficava com o último estado preso para sempre (analógico empurrado, botão apertado): o foco andava sozinho e confirmava, abrindo Amistoso, Carreira ou Arena no lugar do que você tocou. Agora o app avisa o jogo quando o controle sai (e quando o app vai para o fundo) e tudo é zerado.', 'Além disso, tocar na tela "desarma" o controle até tudo estar solto: um botão ou analógico preso nunca mais navega nem confirma por cima do seu toque.', 'Causa 2 · tela compartilhada: todos os modos usam a mesma tela; se um deles falhasse ao abrir, aparecia o último modo visitado. Agora a tela é limpa antes de abrir cada modo e, se algo der errado, aparece um aviso com o motivo (nunca mais outro modo).', 'Tela inicial em celulares de tela mais baixa: os cartões Draft, Manager e Carreira ficavam cortados para fora do topo. Agora tudo aparece (e rola se não couber).']],
    ['Polimento', ['A narração por voz saiu (o aparelho não tem voz de narrador). A narração continua em texto na tela, e dá para desligar em Opções.', 'Novo em Opções: "Erros recentes", que guarda qualquer erro que aconteça no jogo para os desenvolvedores corrigirem (só aparece se houver algum).', 'Varredura com milhares de toques aleatórios em todos os modos, temporadas inteiras do Manager e da Carreira, copas, calendário, Draft, saves das versões 12.0 a 14.2 e controles: sem erros.']]
  ] },
  { v: 'Beta 14.3', d: '03/12/2026', s: [
    ['Fim dos jogadores "andando duros"', ['Achamos a causa: cada pose do boneco é desenhada uma vez e guardada. No começo da partida, no fundo da tela inicial e no Manager essa memória ainda está vazia, e o jogo só podia desenhar 2 poses novas por quadro. Quem ficava sem desenho repetia a imagem anterior (às vezes a pose "parado") e deslizava pelo campo com as pernas travadas por até 1,5 segundo.', 'Agora o desenho dos bonecos usa o tempo livre de cada quadro (em vez de um número fixo), e quando a pose exata ainda não está pronta o jogador usa a pose pronta mais próxima da mesma passada: as pernas nunca param de mexer.', 'As poses são preparadas de antemão o tempo todo (na entrada em campo, na saída de bola, durante o jogo e no fundo da tela inicial), primeiro um ciclo curto de cada passada para todos os uniformes e depois o resto.', 'Em celulares com pouca memória para tantas cores de uniforme e pele, o jogo usa uma pose sim, outra não, para nada ficar sendo jogado fora e redesenhado (a 60 FPS a diferença não aparece).']]
  ] },
  { v: 'Beta 14.2', d: '01/12/2026', s: [
    ['Controles físicos de verdade (Bluetooth e cabo)', ['Achamos o motivo de os controles não funcionarem direito: o app roda o jogo dentro do WebView do Android, que não entrega os controles para o jogo (os analógicos nem chegavam, e os botões chegavam como teclas sem nome; por isso alguns faziam a coisa errada e o mapeamento não funcionava).', 'Agora o próprio app (parte nativa, em Java) recebe os botões, os analógicos, os gatilhos e o direcional de qualquer controle (Xbox, PlayStation, Switch e controles paralelos, como o BSP-D3) e entrega ao jogo como um controle padrão. Menus, partida, mapeamento de botões e o assistente de reconhecimento passam a funcionar.', 'Novo em Opções → Botões do controle: "Teste do controle", que mostra ao vivo cada botão e analógico que o seu controle manda.']]
  ] },
  { v: 'Beta 14.1', d: '01/12/2026', s: [
    ['Controle de Xbox e reconhecimento automático', ['O jogo agora descobre sozinho o modelo do controle (Xbox, PlayStation, Switch ou outro) e mostra os nomes dos botões dele: A/B/X/Y, LB/RB e LT/RT no Xbox; X/Bolinha/Quadrado/Triângulo no PlayStation; B/A/Y/X no Switch.', 'Correção: alguns controles (o de Xbox por Bluetooth, principalmente) mandam os botões numa ordem diferente da padrão, e por isso o RB abria as Opções. Quando o controle não chega na ordem padrão, o assistente "Reconhecer meus botões" abre sozinho (fora da partida): é só apertar cada botão pedido uma vez. A tradução fica salva para aquele controle.', 'Em Opções → Botões do controle aparecem o modelo reconhecido, o último botão apertado (para testar) e o botão do assistente. Dá para escolher o modelo na mão se quiser.']]
  ] },
  { v: 'Beta 14.0', d: '01/12/2026', s: [
    ['Coleção nova no Draft', ['O botão Coleção agora abre um painel ao lado do campo, com todas as suas cartas que não estão no time (titulares e banco não aparecem), como no eFootball. Filtre por posição e ordene por estrelas, posição ou nome.', 'Arraste uma carta direto para uma posição do campo ou do banco. Se a posição estiver ocupada, quem estava lá volta para a coleção. Também dá para tocar na carta e depois na posição (assim funciona com o controle e com o celular em pé). O modo Apagar troca cartas por moedas.']],
    ['Lenda: a coisa mais rara do jogo', ['Os pacotes ficaram mais caros (Bronze 300, Prata 900, Ouro 2.400) e a Lenda só sai no Pacote Ouro, com 0,02% por carta: em média, uma a cada mil pacotes Ouro. Apagar uma Lenda vale 25.000 moedas.', 'E a Lenda ganhou um buff de verdade em campo: mais rápida, quase não erra passe nem chute, dribla e desarma como ninguém e ganha as divididas.']],
    ['Controle', ['Correção: com o controle não dava para chegar nos não relacionados do Elenco do Manager. Agora dá, e nas cartas da Coleção do Draft também. A borda do controle não aparece mais por cima da barra superior quando o botão rola para baixo dela.']],
    ['Tela inicial', ['Com uma cor de tema, todos os cartões dos modos ficam na mesma cor. Os nomes dos desenvolvedores ficam na cor do tema.']]
  ] },
  { v: 'Beta 13.3', d: '01/12/2026', s: [
    ['Escudo novo no menu', ['O menu inicial ganhou escudo novo: um emblema redondo com SOCCERDRAFT em arco, a bola redesenhada, o 27 e estrelas. O anel, o 27 e as estrelas ficam na cor do tema escolhido, com brilho neon (no Clássico, verde).']]
  ] },
  { v: 'Beta 13.2', d: '01/12/2026', s: [
    ['Correção: jogadores andando duros', ['Duas causas: quem andava devagar (abaixo de 0,9 m/s) deslizava sem mexer as pernas, e em celulares com menos memória as imagens dos bonecos não cabiam e eles repetiam a mesma pose. Agora a passada começa a 0,35 m/s, as poses de caminhada também são preparadas antes do jogo, e se a memória lotar o jogo passa sozinho para uma pose sim, outra não (as pernas continuam mexendo).']],
    ['Correção: borda do controle', ['A borda azul não fica mais presa num botão de outra tela (aparecia no canto vazio ao sair de um modo, ou por cima de uma janela aberta). Ao abrir uma janela ou trocar de tela, o foco vai sozinho para a tela nova.']],
    ['Controle: navegação em 360°', ['O analógico agora navega em qualquer direção, inclusive nas diagonais (o direcional também, apertando dois botões). E a escolha do próximo botão ficou mais precisa: ela mede a distância até a borda de cada botão, então botões de tamanhos diferentes (como TÉCNICO) são acertados de primeira.']],
    ['Tela inicial na cor do tema', ['Com uma cor de tema escolhida, os cartões dos modos (Draft, Manager, Carreira, Amistoso e Arena) e os ícones dos botões ficam na cor do tema, cada cartão num tom. No tema Clássico voltam as cores originais.']]
  ] },
  { v: 'Beta 13.1', d: '01/12/2026', s: [
    ['Ícone novo', ['O SoccerDraft 27 ganhou ícone novo: o campo visto de cima, com uma bola redesenhada (gomos, volume e brilho) no círculo central e "SD27" embaixo. Funciona no formato redondo, no quadrado e no adaptável do Android.']]
  ] },
  { v: 'Beta 13.0', d: '01/12/2026', s: [
    ['Tudo na cor do tema', ['O que era verde na interface agora segue a cor do tema: o cartão do Draft na tela inicial, as barras de atributos e de XP da Carreira e o volume nas Opções (a parte cheia na cor do tema e a vazia em preto, para destacar).']],
    ['Tela inicial', ['O fundo da tela inicial ficou transparente: agora dá para ver a partida que rola atrás do menu.']]
  ] },
  { v: 'Beta 12.3', d: '01/12/2026', s: [
    ['Cores do tema', ['Novo em Opções → Cor do tema: Clássico, Azul, Ciano, Verde, Roxo, Rosa, Vermelho, Laranja, Amarelo e Branco. A cor escolhida vira um neon na interface (botões ativos, abas, destaques e a borda do controle). O campo e os uniformes não mudam. Funciona com o tema escuro e com o claro.']],
    ['Controle nos menus', ['A borda que mostra onde você está agora é azul (ou da cor do tema), com brilho neon, e contorna o botão inteiro, inclusive os botões inclinados (antes ela aparecia só em parte).', 'Correção: depois de apertar um botão (por exemplo a aba Torneios), o foco voltava para a casinha. Agora ele fica no mesmo botão.', 'L1 e R1 trocam de aba no Manager e na Carreira. No Calendário, L1 e R1 passam os meses (no último mês, R1 vai para a próxima aba).']]
  ] },
  { v: 'Beta 12.2', d: '01/12/2026', s: [
    ['Controle físico (Bluetooth e cabo)', ['Novo padrão: X passe, Quadrado chute (segure para força; sem a bola, carrinho), Bolinha cruzamento, Triângulo bola enfiada, R2 correr, L1 trocar de jogador e Options pausa. Na Carreira, sem a bola, o L1 pede a bola.', 'Mapeie do seu jeito em Opções → Botões do controle → Mapear botões: toque em "Mudar" e aperte o botão que quiser. Se ele já era de outra ação, as duas trocam. Dá para voltar ao padrão.']],
    ['Funções (Manager)', ['Nova aba Funções dentro de Táticas: escolha o capitão, o batedor de faltas e o batedor de pênaltis. O batedor de faltas cobra as faltas perigosas, perto da área; o de pênaltis cobra os pênaltis no jogo e é o primeiro na disputa de pênaltis. Nas cartas do elenco aparecem as marcas ©, F e P.']],
    ['Setinha da bola enfiada', ['O botão PASSE agora mostra também uma setinha para a esquerda, como a do cruzamento (para cima): arraste para a esquerda para a bola enfiada.']],
    ['60 FPS', ['A partida agora desenha 60 quadros por segundo em qualquer tela (em telas de 90 e 120 Hz antes ela tentava desenhar mais e perdia resolução). A qualidade automática mira os 60: se o aparelho não segura, ela baixa a resolução um pouco e, no limite, desliga o escurecido das bordas.']],
    ['Nomes completos', ['Nada mais de nomes cortados com reticências: no Amistoso, nas tabelas, nos jogos das copas, no calendário, nas propostas e nos prêmios o nome aparece inteiro (quebrando linha se precisar). Nas cartinhas pequenas do campo e do banco, nome comprido vira inicial e sobrenome (ex.: V. Pinheiro).', 'No placar da partida aparecem as siglas oficiais dos clubes do mundo.']]
  ] },
  { v: 'Beta 12.1', d: '01/12/2026', s: [
    ['Calendário (Manager e Carreira)', ['Nova aba Calendário, no estilo dos jogos de futebol de console: o mês em grade, com os seus jogos marcados (escudo do adversário, C casa, F fora, N neutro) e o resultado dos que já foram, em verde, cinza ou vermelho. A liga joga aos sábados e as copas às quartas, de agosto em diante.', 'Toque num dia para ver o jogo. No próximo jogo dá para jogar, assistir ou simular; num jogo mais à frente, "Simular até este jogo" simula todos os seus jogos até ali. Também há "Simular o próximo jogo" e "Simular até o fim da temporada".', 'A simulação pelo calendário vale igual a um jogo simulado: prêmios, cartinhas de treino, recorde do técnico, nota e XP do jogador.']],
    ['Aba Torneios', ['Copas continentais e ligas do mundo agora ficam juntas na aba Torneios. O calendário que ficava embaixo da aba Liga saiu de lá e foi para a aba Calendário.']],
    ['Clubes do mundo no Amistoso e no Draft', ['O Amistoso ganhou os 226 clubes do mundo, com filtro por país (os 12 clássicos continuam lá).', 'Os adversários do Draft (mata-mata, Liga + Copa e o amistoso) agora são clubes do mundo, com escudo e uniforme próprios e força parecida com a de antes.']]
  ] },
  { v: 'Beta 12.0', d: '01/12/2026', s: [
    ['O mundo do SoccerDraft', ['10 países e 17 ligas: Inglaterra (4 divisões), Espanha, Alemanha, França e Brasil (2 divisões cada), Portugal, Turquia, Argentina, Uruguai e Colômbia. São 226 clubes, todos com nome, escudo e uniforme próprios.', 'Todas as ligas com divisão de baixo têm acesso e rebaixamento: 3 sobem e 3 caem (entre a 3ª e a 4ª inglesas, 2). As outras ligas do mundo são simuladas em segundo plano e andam junto com a sua.', 'Formato da temporada, escolhido ao criar a carreira: curta (turno único) ou completa (turno e returno).']],
    ['Copas continentais e Supertaça Global', ['Europa: Copa Áurea Europeia (a principal) e Taça Continental Europeia. América do Sul: Copa Glória da América (a principal) e Copa do Sul. Cada uma tem 16 clubes, 4 grupos de 4 em turno único, e depois quartas, semifinal e final. No mata-mata, empate vai para os pênaltis.', 'As vagas saem da 1ª divisão de cada país (as cores na tabela mostram quem vai para qual copa). O campeão da copa secundária ganha vaga na principal do ano seguinte.', 'No fim da temporada, o campeão da Copa Áurea enfrenta o da Copa Glória na Supertaça Global, em jogo único.']],
    ['Manager: da 4ª divisão ao topo do mundo', ['O clube novo começa na 4ª divisão inglesa. Acesso e título dão dinheiro e cartinhas de treino (mais quanto mais alta a divisão); a receita por rodada também cresce. Cair de divisão diminui a receita e corta 30% do caixa para contratações.', 'Reputação do técnico (0 a 100): sobe com títulos, acessos e copas e cai com rebaixamento. Com reputação alta chegam propostas de clubes maiores para você treinar.', 'Novas abas: Copas (grupos, chaveamento e artilharia) e Mundo (escolha o país e a divisão para ver tabela, última rodada e artilharia). A aba Liga ganhou calendário da temporada, tabela com zonas de acesso, copa e rebaixamento e resumo do fim de temporada. No Clube aparecem sala de troféus e histórico.']],
    ['Manager: elenco igual ao Draft', ['A tela de Elenco agora é como a do Draft: o campo com as cartas, o banco de 9 logo abaixo e, embaixo do banco, os não relacionados. Toque em dois jogadores para trocar de lugar. O banco que você monta é o que vai para o jogo.', 'Todo clube tem pelo menos 23 jogadores (11 titulares, 9 no banco e 3 não relacionados) e ninguém vende abaixo disso, para as transferências não travarem. Clubes novos nascem com 25; o máximo agora é 30.']],
    ['Carreira: rumo ao topo', ['Ao criar o jogador você escolhe o país: ele estreia num clube pequeno da divisão mais baixa. No fim de cada temporada chegam propostas de clubes do mundo inteiro do seu nível, e você pode subir até a elite.', 'Novo quadro "Rumo ao topo", com as etapas da carreira: estrear, jogar a 1ª divisão, disputar uma copa continental, ser campeão nacional, ganhar a copa continental, a Supertaça Global e a Bola de Ouro. Os títulos do seu clube vão para a sua sala de troféus.']],
    ['Seu save continua valendo', ['Quem já tinha um clube no Manager escolhe a divisão inglesa em que ele entra (a recomendada pela força do time, ou a 4ª para subir degrau por degrau). Elenco, caixa, escudo, uniforme, tática e cartinhas vão junto, e o elenco é completado com garotos da base até 23.', 'A carreira de jogador continua com geral, atributos, visual, história e troféus: você escolhe o país e três clubes do seu nível fazem propostas.', 'Uma cópia dos saves antigos fica guardada no aparelho.']]
  ] },
  { v: 'Beta 11.3', d: '01/12/2026', s: [
    ['Correção: goleiro saindo da área', ['Quando o seu goleiro ficava com a bola, o controle passava para ele e dava para sair correndo da área e atravessar o campo com ele. Agora, com a bola e controlado por você, ele não passa da linha da área.', 'Com a bola nas mãos ele só caminha, e se você segurar por mais de 6 segundos ele mesmo faz a reposição. Passe, chute e lançamento continuam com você.']]
  ] },
  { v: 'Beta 11.2', d: '01/12/2026', s: [
    ['Animações a 60 quadros', ['Os bonecos agora trocam de pose a cada quadro: a passada tem 56 poses no trote, 36 no sprint e 46 na caminhada (antes 18, 24 e 16), e chute, passe, defesas e lançamento do goleiro têm 60 poses por segundo de duração. A respiração parado, o goleiro pronto e a comemoração também ficaram mais suaves.', 'Para isso o jogo guarda mais imagens dos bonecos, com a memória ajustada à do aparelho. Em aparelho com pouca memória (menos de 4 GB) ele usa uma pose sim, outra não (cerca de 30 por segundo), para não perder FPS.']],
    ['Cutscene dos escudos', ['Antes da entrada em campo aparece uma faixa com o escudo dos dois times, frente a frente. Time sem escudo (alguns adversários do Draft) ganha um, feito com as cores do uniforme e a sigla do nome.', 'Ordem: escudos, entrada em campo, hino, transição para a saída de bola e partida. O PULAR pula tudo de uma vez.']],
    ['Entrada em campo', ['Os jogadores saem do túnel em fila, caminhando devagar e no mesmo ritmo, até a fila do hino. Na transição para a saída de bola eles trotam.']],
    ['Correção: goleiros no hino', ['Na fila do hino os dois goleiros apareciam de lado, agachados e de pernas abertas, colados no meio de campo. A causa: parado, o goleiro sempre usava a pose de "goleiro pronto" (a do gol), e a fila era montada pela ordem dos jogadores, em que o goleiro é o primeiro, então ele ficava com o lugar mais perto do meio. Agora, fora do gol, ele fica parado como os outros e é o primeiro da fila, na ponta de fora.']],
    ['Tela limpa nas cutscenes', ['Durante as cutscenes os controles (joystick e botões) e o placar do canto somem; fica só o PULAR. Eles voltam quando a partida começa.']]
  ] },
  { v: 'Beta 11.1', d: '01/12/2026', s: [
    ['Faltas e pênaltis', ['Agora existem faltas: parte dos botes (bem mais quando é por trás) e carrinhos que pegam o jogador em vez da bola. Apito, o jogador cai e vem a cobrança. Falta dentro da área é pênalti.', 'Falta perto do gol: barreira a 9,15 m cobrindo a primeira trave e o goleiro do outro lado. Quando a cobrança é sua, a câmera gira para as costas do cobrador e você DESENHA o chute com o dedo (ou o mouse): a curva da linha vira efeito na bola e o tamanho do traço vira força. Se a linha passa por cima da barreira, a bola sobe; forte demais, vai por cima do gol. PASSE toca curto.', 'Pênalti seu: mesma câmera, mira com o direcional e força segurando CHUTE.']],
    ['Substituições só com a bola parada', ['A troca pode ser pedida a qualquer momento, mas fica esperando a próxima parada (lateral, escanteio, tiro de meta, falta, gol ou intervalo). Um aviso no alto do campo mostra a troca pendente, com um ✕ para cancelar. Todas as pendentes saem juntas.', 'O adversário também só troca com a bola parada.', 'Quem sai sai andando; quem entra aparece na lateral mais perto do lugar dele e vai trotando. A cobrança espera no máximo uns 2,5 s; se ele ainda não chegou, termina de chegar com o jogo rolando.']],
    ['Níveis de dificuldade', ['Cinco níveis: Extra fácil, Fácil, Médio (o jogo de antes), Difícil e Astro mundial. Eles mudam o jeito de jogar da IA adversária, não as estrelas: tempo para decidir, precisão de passe e chute, escolha da jogada, pressão, marcação, desarme, vontade de chutar e reflexo do goleiro.', 'Manager, Carreira e Amistoso: escolha em Opções, na tela antes da partida ou na pausa (vale dali em diante). Vitória em campo no Difícil dá +25% de prêmio no Manager e no Astro mundial +50%.', 'Draft: o novo Nível do Torneio (cinco níveis, travado durante o mata-mata e a liga). Também deixa os adversários mais fortes ou mais fracos. Difícil dá +50% de moedas; Astro mundial, o dobro. Nos níveis fáceis nada diminui.', 'A simulação rápida não mudou.']],
    ['Estádios', ['Três estádios, um por time da casa: Clássico (concreto, dois anéis), Arena (cadeiras azuis e cobertura) e Alçapão (pequeno, colado ao campo). Placas de publicidade na beira do campo e torcida nas cores do time da casa, com um setor do visitante, balançando de leve (mais forte no gol).', 'Na partida assistida a visão abre um pouco para mostrar a arquibancada em volta; na jogável ela aparece quando a câmera chega perto das bordas.']],
    ['Defesa mais espaçada', ['Quando um atacante conduzia a bola para o gol, a linha de defesa encolhia para uns 20 m e dois zagueiros ficavam colados em boa parte do tempo (a marcação fazia um cruzar o caminho do outro). Agora defesa e meio mantêm distância mínima entre vizinhos, ninguém cruza o caminho do companheiro e as diagonais são fechadas pelos meias. O tamanho do campo não mudou.']],
    ['Velocidade', ['A velocidade Turbo saiu (quem usava passa para Rápida) e a Rápida ficou um pouco mais lenta.']],
    ['Animações', ['Nova passada de caminhada (passo curto), usada por quem anda devagar e por quem sai na substituição.']]
  ] },
  { v: 'Beta 11.0', d: '01/12/2026', s: [
    ['Correção: rastro no alto da tela', ['No modo jogável, com a câmera perto da linha de fundo de cima, aparecia um borrão amarelado acima do campo: cabeças e cabelos dos jogadores se acumulando, como um rastro. A tela só era pintada na área do campo, e o desenho do campo desce um pouco na tela sem que a câmera descontasse isso; a faixa que sobrava nunca era apagada. Agora a tela inteira é pintada em todo quadro, em qualquer borda e tamanho de tela.']],
    ['Interceptação de passes', ['A bola não atravessa mais quem está no caminho. Antes cada marcador tinha uma única chance por passe, sorteada quando a bola ainda estava a mais de 1 m dele; se falhasse, a bola podia passar entre as pernas. Agora a chance é calculada no ponto em que a bola passa mais perto (medindo o trajeto entre um quadro e outro) e depende dessa distância, da força do passe, do desarme do jogador e de ele estar de frente. Bola que passa no corpo é dominada ou desviada. Passe longe do marcador continua passando.']],
    ['Goleiro', ['A defesa agora depende de o goleiro conseguir chegar na bola: tempo de reação (goleiro melhor reage mais rápido), quanto ele anda e o alcance do mergulho. Chute fraco e no meio do gol virou defesa quase certa; chute forte, rasteiro ou no alto do canto ainda entra.', 'Ele firma os pés quando o atacante arma o chute e sai do gol um pouco antes no mano a mano.']],
    ['Defesa', ['No máximo dois vão na bola, e o segundo só no seu terço defensivo; longe do gol, ele segura a posição.', 'Quem não está marcando ninguém fecha a linha de passe para o atacante livre mais perigoso. Perto do gol a marcação fica mais colada.', 'O meio-campo não se afasta mais de 14 m da linha de defesa quando o time está sem a bola.']],
    ['Controles', ['Botão PASSE: toque = passe; arrastar para CIMA = cruzamento (bola alta para quem está melhor na área); arrastar para a ESQUERDA = bola enfiada. Enquanto você arrasta, o botão mostra a seta e o nome da jogada.', 'Teclado: J passe, I cruzamento, L bola enfiada (o L não faz mais correr; correr é no Shift). Controle: X passe, Bolinha cruzamento, L1 bola enfiada.', 'No escanteio, o cruzamento também cobra cruzando na área.']],
    ['Entrada em campo com hino', ['Antes da partida os times saem do túnel, se alinham em frente à tribuna e param para o hino; depois trotam até as posições da saída de bola. O botão Pular (ou um toque no campo) pula tudo.', 'O hino é uma fanfarra criada no próprio jogo. Para usar o seu áudio, coloque um arquivo chamado hino.ogg na pasta sons.']],
    ['Substituições', ['A partida agora para na substituição: quem sai caminha até a lateral, quem entra sai do banco e corre até a posição, e o jogo volta exatamente de onde parou (tempo, placar e bola). Dá para pular.', 'O adversário também passa a fazer substituições: de 1 a 3 trocas entre os 60 e os 88 minutos. No Manager os reservas vêm do elenco do clube.']]
  ] },
  { v: 'Beta 10.3', d: '01/12/2026', s: [
    ['Laterais, escanteios e tiros de meta', ['Quando a bola sai, a partida agora para de verdade. O cobrador vai até a bola, os dois times se arrumam e o adversário não chega perto até a cobrança: no lateral fica a 5 m de quem cobra, no escanteio a 9,15 m da bola e no tiro de meta fora da área. Depois da cobrança tudo volta ao normal.', 'Lateral: cobrado com as mãos, com três companheiros oferecendo opção e os marcadores em cima deles. Escanteio: atacantes no primeiro pau, no segundo pau, na marca do pênalti e na entrada da área; a defesa marca cada um e um jogador cobre o primeiro pau. Tiro de meta: zagueiros abertos na área e o adversário esperando fora dela.', 'No modo jogável, quando a cobrança é do seu time: toque PASSE para cobrar (o analógico escolhe para quem vai). No escanteio, CHUTE cruza na área. Sem toque, o jogo cobra sozinho depois de alguns segundos.']],
    ['Bordas do campo', ['A bola que saía podia ser dominada por um jogador parado fora do campo antes de a saída ser marcada, e o jogo seguia. Agora a saída é conferida primeiro.', 'Os jogadores não correm mais para fora do campo atrás de uma bola que está saindo e não passam de 1 m além das linhas (antes iam até 2 m).', 'Quem conduz a bola não fica mais empurrando a bola contra a linha: perto dela, a condução vira para dentro aos poucos.']],
    ['Jogadas pela ponta', ['Perto da linha de fundo ou da lateral, a IA agora olha os companheiros: cruza para quem está bem colocado na área, toca para trás (de preferência para quem chega na entrada da área) ou, sem opção boa, vira para dentro. Não cruza para ninguém marcado de perto e não fica parada com a bola.', 'Com a bola aberta no ataque, dois ou três atacantes entram na área (primeiro pau, segundo pau e marca do pênalti) e um meia espera o passe para trás na entrada da área.', 'Quem recebe o cruzamento na área finaliza de primeira quando tem ângulo.']],
    ['IA', ['Os companheiros que dão apoio a quem está com a bola procuram o lugar mais livre, com a linha do passe limpa, em vez de um ponto fixo.', 'Quem segura a bola demais sem decidir toca na melhor opção.']],
    ['Cartinhas de treino no Manager', ['As cartinhas de treino saíram do Draft e foram para o modo Manager. As que você tinha no Draft foram transferidas para lá, sem perder nenhuma.', 'Cada vitória no Manager vale uma cartinha. Use em Elenco → Treino.', 'O treino rende pela idade: até 20 anos, muito; de 21 a 26, moderado; de 27 a 36, bem menos (mas nunca zero: a fração fica guardada e soma na próxima). No Manager a cartinha rende menos do que rendia no Draft.']],
    ['Cartas duplicadas', ['Carregar um time salvo no Draft criava cópias dos jogadores, e as cópias entravam na coleção: carregando o mesmo time três vezes, uma coleção de 18 cartas virava 72. Agora o time salvo é montado com as cartas que você já tem; quem não está mais na coleção fica de fora e a vaga é completada pela coleção.']],
    ['Animações', ['Entrada em campo: antes da saída de bola os jogadores entram trotando até as posições, com a faixa dos dois times no alto. Dura cerca de 2 segundos.', 'Substituição: quem sai caminha até a lateral e some, quem entra aparece com um anel verde e o nome, e uma placa de substituição desce no alto da tela.']]
  ] },
  { v: 'Beta 10.2', d: '27/11/2026', s: [
    ['Correções', ['Jogador deslizando no chute: a pose de perna parada (preparar o chute, chutar, passar, defesas do goleiro) aparecia enquanto o corpo seguia correndo a 6–9 m/s. Agora, no chute e nas defesas, o jogador planta o pé e a velocidade cai para menos de 1 m/s durante o golpe. Correndo com o CHUTE apertado ou passando em movimento, ele usa a animação de corrida. A corrida sozinha já tinha sido acertada na 10.0.', 'Sair do jogo no meio do torneio: a Liga + Copa agora fica salva (antes só o mata-mata) e continua de onde parou. Se o jogo for fechado no meio de uma partida de torneio, ela conta como derrota por W.O. (0 x 3, sem moedas nem cartinha). Se fechar depois do apito final, vale o placar real.', 'Liga encerrada não aparece mais como "Liga em andamento!" na tela do Draft.']],
    ['Substituições', ['Na partida jogável agora dá para substituir: na pausa, toque em Substituições. Abre a tela de tática da partida, com o banco de um lado e o time em campo na formação. Toque em quem entra, depois em quem sai: a troca acontece e o jogo volta. São 3 por partida.', 'O modo Assistir usa a mesma tela. Na Carreira e na Arena livre não aparece.']],
    ['Draft sem cansaço', ['O cansaço saiu do Draft: não há mais perda de energia depois das partidas, perda de estrelas por cansaço, barras de energia, média de estamina, botão Descansar elenco nem loja de energéticos.', 'As lesões saíram junto, porque o risco delas vinha do cansaço. Jogadores que estavam cansados ou lesionados num save antigo voltam com energia cheia e disponíveis.', 'O Manager continua como estava: lá os jogadores já entravam com energia cheia em toda partida.']]
  ] },
  { v: 'Beta 10.1', d: '26/11/2026', s: [
    ['Resolução dinâmica', ['A resolução da partida agora sai do tamanho da tela: cada celular recebe um orçamento de pixels pela capacidade dele (processador e memória). Celular pequeno usa a densidade toda; celular grande e tablet ficam um pouco abaixo, sempre perto do mesmo peso.', 'No Automático, a resolução também acompanha o desempenho em tempo real: o jogo descobre a taxa da tela (60, 90 ou 120 Hz) e mira nela, até 90 FPS. Se não alcança, a resolução desce; com folga, sobe aos poucos. Acima de 55 FPS ela não desce demais, para não borrar a imagem só para buscar 120.', 'O Alto agora usa até a densidade cheia da tela (antes parava em 2x). O Leve continua em 1x.', 'O enquadramento do campo também segue a tela: celular pequeno vê um pouco mais de perto, tablet vê mais campo, e em tela muito comprida (21:9) sempre aparecem pelo menos 26 m na vertical.']],
    ['Troca de modos', ['A partida do fundo da tela inicial agora pausa quando você entra num modo e continua de onde parou na volta. Antes ela era destruída e recriada, com os 22 jogadores desenhados de novo, e era isso que mais derrubava o FPS na volta para a tela inicial.', 'A tela inicial some na hora e para de ser processada, em vez de fazer fade com zoom por cima da tela nova.', 'A entrada do Draft ficou mais leve (antes cada um dos 11 cartões animava separado).', 'Arena livre: os rostos dos jogadores ficam guardados, a lista abre com as primeiras linhas e completa o resto nos quadros seguintes, e a busca espera você parar de digitar.']]
  ] },
  { v: 'Beta 10.0', d: '26/11/2026', s: [
    ['Corrida', ['Corrida refeita: a passada agora casa com a velocidade do jogador, então o pé de apoio anda junto com o chão em vez de patinar, mesmo na velocidade nova.', 'Dois tipos de passada: trote, com passos curtos (18 quadros), e sprint, abrindo bem a perna (24 quadros). No sprint isso dá uma pose diferente a cada quadro da tela.', 'Os bonecos agora são desenhados em partes: o corpo é compartilhado entre jogadores do mesmo time com a mesma pele e a cabeça é de cada um. Isso abriu espaço para os quadros novos sem pesar mais.', 'Celular fraco: quando o gráfico automático muda a resolução, os bonecos já desenhados continuam valendo (antes tudo era redesenhado de novo e a partida dava umas engasgadas).']],
    ['Bola e seta', ['A bola gira na medida da velocidade de quem está com ela: quanto mais rápido o jogador corre, mais rápido ela rola.', 'A seta embaixo do seu jogador segue o analógico na hora, em vez de esperar o corpo virar, e cresce um pouco quando você corre.']],
    ['Carreira', ['Penteados: toque num corte no editor e aparecem os penteados dele, cada um com a miniatura do rosto. Por exemplo: Degradê (Mid fade, Low fade, High fade, Taper e Navalhado), Cacheado (Volume, Curto, Na régua e Longo), Comprido (Solto, Repartido, Ondulado e Com franja), Curto (Clássico, Social, Franja e Arrepiado), Raspado (Máquina 2, Máquina 0, Militar e Com risquinho), Black (Clássico, Alto e Curto), Dreads (Longos, Curtos e Presos no alto), Rabo de cavalo (Baixo, Alto e Trança), Coque (Alto, Baixo e Meio coque), Topete (Clássico, Pompadour e Baixo), Moicano (Clássico, Falso moicano e Punk) e Careca (Lisa, Calvície e Sombra).']]
  ] },
  { v: 'Beta 9.3', d: '26/11/2026', s: [
    ['Bonecos', ['Visual novo, mais bonitinho: cabeça maior, contorno de desenho, olho com brilho, orelha, bochecha, chuteira com brilho e meia com listra.', 'Corpo com esqueleto: pernas, braços e tronco se mexem separados, e os pés ficam sempre no chão.', 'Tronco reto, sem barriga. Na carreira, a barriga só aparece se o peso for alto para a altura (acima do sobrepeso), e cresce aos poucos com ele.', 'Cabelos refeitos. O comprido, os dreads e o rabo de cavalo caem atrás do pescoço, sem passar por cima dele, e o cacheado virou volume de cachos em cima e atrás. No rosto da carta, o comprido e o cacheado também foram corrigidos.']],
    ['Animações a 60 FPS', ['Cada animação tem de 3 a 5 poses-chave com quadros intermediários. Chute: puxa a perna para trás, bate, a perna sobe no acompanhamento e volta. Enquanto você segura CHUTE, ele vai armando a perna.', 'A corrida tem 20 quadros por passada (antes 12). Parado, o jogador respira; o goleiro fica na posição de espera.', 'Goleiro: abaixa e pega a bola do chão, sobe para agarrar no alto, mergulha (carga, impulso, voo e queda) e arma o braço antes de repor com a mão.', 'Passe, carrinho, queda e comemoração com pulo e braços para cima.', 'A IA também prepara o chute antes de bater, então dá para chegar no bote nesse instante.']]
  ] },
  { v: 'Beta 9.2', d: '26/11/2026', s: [
    ['Goleiro', ['Posicionamento novo: o goleiro fica na bissetriz entre a bola e as duas traves, adianta quando a jogada está longe e fecha o primeiro pau quando o chute vem de lado.', 'Sai do gol para cortar bola enfiada quando chega antes, inclusive fora da área, como líbero.', 'No mano a mano ele avança para fechar o ângulo e se joga nos pés do atacante para abafar.', 'Decide entre agarrar e espalmar: chute forte e difícil vai para escanteio ou para fora, longe da área.', 'Com a bola nas mãos, repõe com a mão para um companheiro livre (de preferência um zagueiro) ou dá o chutão se ninguém estiver livre.']],
    ['Defesa', ['Companheiros e adversários marcam a linha de passe: o marcador fica entre o atacante e quem está com a bola, pronto para cortar.', 'O bote sai na hora certa: de frente, logo depois do domínio ou com um companheiro na cobertura. Por trás é mais difícil.', 'Perto da lateral a defesa encurrala o atacante, fechando o lado de dentro.']],
    ['Arena livre', ['Modo novo na tela inicial: escolha qualquer jogador do jogo (base, Draft, Amistoso ou o seu da carreira) contra qualquer goleiro. No campo ficam só os dois, a bola e o gol.', 'Treino de chutes: a bola aparece em pontos diferentes entre 17 e 28 metros do gol. O placar conta gols, defesas e chutes para fora.', 'Pênalti: mire com o direcional (setinha para a direita ou para a esquerda) e segure CHUTE para carregar a força. Pouca força vai rasteira, força média sobe, muita força vai no alto, e se passar do ponto a bola vai por cima.']],
    ['Controles', ['O botão PASSE ganhou uma setinha para cima no lugar do texto, para mostrar que dá para arrastar e dar o passe em profundidade.']]
  ] },
  { v: 'Beta 9.1', d: '25/11/2026', s: [
    ['Jogadas', ['Interceptação de verdade: quem está no caminho de um passe estica a perna e corta (bons marcadores cortam mais). Às vezes não domina, mas desvia a bola, que fica viva.', 'Passe em profundidade: arraste o botão PASSE para cima e a bola vai no espaço à frente do companheiro, que dispara atrás dela. No teclado é L; no controle, L1. A IA também usa.', 'Quando um atacante corre em direção ao gol, a defesa fecha os espaços: um pressiona, outro se coloca na frente dele, dois fecham as diagonais e a linha recua e estreita.']],
    ['Bola', ['A bola anda mais devagar (passes cerca de 30% mais lentos) e rola mais, como na grama. A opção Velocidade do jogo agora acelera só os jogadores.', 'Giro natural: a bola tem 12 gomos e rola no sentido em que anda; no ar continua girando e perde o giro aos poucos.', 'Corrigido: depois do gol a bola atravessava a rede e saía pelo fundo. Agora ela bate no fundo, nas laterais e no teto da rede e cai.']],
    ['Animações', ['Chute com preparação (enquanto você segura CHUTE), contato, perna subindo no acompanhamento e volta.', 'Goleiro: agacha para pegar a bola rasteira e sobe com ela, agarra chutes no peito ou no alto, mergulha quando a bola vai longe dele e fica com a bola nas mãos até repor. Bola nas mãos do goleiro não pode ser roubada.']],
    ['Câmera', ['Câmera no seu jogador (carreira): com a bola, ela fica em você; sem a bola, acompanha a jogada sem deixar o seu jogador sair da tela.']]
  ] },
  { v: 'Beta 9.0', d: '25/11/2026', s: [
    ['Carreira', ['Prêmios individuais todo fim de temporada: Bola de Ouro (com 2º e 3º lugares), Artilheiro, Melhor média de gols, Melhor média de atributos e Revelação.', 'A Bola de Ouro olha, nessa ordem, o geral, a nota da temporada, os títulos e os gols, e pesa muito jogar num time de elite (3,8★ a 5,0★). Quem joga num time pequeno só ganha com uma temporada absurda.', 'Sala de troféus no perfil, com os títulos de liga e os prêmios. Histórico dos prêmios na aba Temporada.', 'A liga da carreira agora tem 12 clubes, com 4 de elite. Carreiras antigas ganham 2 clubes grandes na próxima temporada.', 'Câmera na bola ou no seu jogador (no perfil, antes do jogo, ou nas Opções).', 'Seis cabelos novos: Topete, Dreads, Rabo de cavalo, Coque, Cacheado e Degradê.', 'Manga: conforme o clima, sempre comprida ou sempre curta.']],
    ['Partida', ['Clima em cada jogo (calor, ameno, frio ou chuva, com a temperatura). No frio e na chuva, muitos jogadores entram de manga comprida, e na chuva ela aparece caindo na tela.', 'Chuteira desenhada presa ao pé, acompanhando o ângulo da perna (antes parecia solta).']],
    ['Correção importante', ['Começar a 2ª temporada da carreira gravava o mundo da carreira por cima do save do Manager. Isso foi corrigido, e se o jogo encontrar um save misturado ele separa os dois sem apagar nada.']]
  ] },
  { v: 'Beta 8.3', d: '25/11/2026', s: [
    ['Partida', ['Saída de bola como na vida real: todos parados no próprio campo, o adversário fora do círculo central e o jogador da bola tocando para trás. Quando a saída é sua, aparece o aviso e o jogo só começa quando você aperta PASSE.', 'Colisão entre os jogadores refeita: quem tem a bola, quem dá carrinho e os mais fortes empurram mais, e os bonecos contornam um ao outro em vez de ficarem tremendo grudados.', 'Radar novo embaixo, no centro, com área e círculo central. Dá para esconder nas Opções.', 'Placar menor no canto superior esquerdo, com a sigla dos times e o relógio.', 'Opção Velocidade do jogo (Normal, Rápida e Turbo): acelera jogadores e bola sem encurtar a partida. O padrão agora é Rápida.']],
    ['Amistoso', ['Novo modo: escolha seu time e o adversário entre 12 times fixos (de 1,8 a 4,6 estrelas) e jogue, assista ou simule. O jogo guarda seu retrospecto contra cada um.']],
    ['Carreira', ['Atributos do jogador: velocidade, finalização, passe, drible, defesa e físico. Eles mudam o jogo de verdade (corrida, precisão do passe e do chute, desarme e drible) e formam o geral, com peso diferente para cada posição.', 'Treino da semana: um por rodada, você escolhe o que treinar e o resultado é simulado (fraco, bom ou ótimo).', 'Acessórios: cor da chuteira, faixa no cabelo, munhequeira e luvas.', 'Corrigido o cabelo do rosto no perfil: Curto, Raspado, Comprido e Black cobriam só a testa e deixavam a careca aparecendo. O moicano do boneco em campo também ficou no lugar.']],
    ['Visual', ['Botões com resposta mais rápida ao toque, leve brilho e efeito de aperto.', 'Tela inicial com os quatro modos em dois por dois.']]
  ] },
  { v: 'Beta 8.2', d: '25/11/2026', s: [
    ['Modo Carreira', ['Novo modo na tela inicial: crie seu jogador e jogue só com ele. Você escolhe nome, posição, número da camisa, cor da pele, cabelo, cor do cabelo, cor dos olhos, barba, altura e peso.', 'Altura e peso mudam o jogo: jogador alto e pesado ganha força nas divididas e perde um pouco de velocidade; baixo e leve é mais rápido.', 'Comece num clube pequeno, dispute a liga de 18 rodadas, ganhe nota a cada jogo, suba o geral com XP e receba propostas no fim da temporada.', 'Em campo, o botão TROCAR vira PEDIR: o companheiro com a bola passa para você (no controle, Triângulo; no teclado, Q).']],
    ['Animação', ['Corrida dos bonecos com o dobro de quadros, joelho subindo, braço dobrado, corpo balançando no ritmo da passada e inclinação para a frente quando acelera.', 'Número nas costas de todos os jogadores.']]
  ] },
  { v: 'Beta 8.1', d: '25/11/2026', s: [
    ['Visual', ['Cara nova de jogo de futebol de console: botões inclinados, títulos em itálico, abas sublinhadas e placar no estilo transmissão de TV.', 'Tema escuro ficou num preto acinzentado, mais confortável para a vista. O tema claro também ficou num cinza suave, sem branco estourado.', 'Botões como "Jogar a partida" e "Times salvos" não quebram mais em várias linhas.']],
    ['Por dentro', ['Código do jogo reorganizado em pastas (css, js, fontes e sons), em vez de tudo num arquivo só.', 'Funções, estilos e animações que não eram mais usados foram apagados, e trechos repetidos viraram um só. O jogo ficou mais leve para carregar.']]
  ] },
  { v: 'Beta 8.0', d: '25/11/2026', s: [
    ['Correções', ['Menos risco de o jogo fechar: os bonecos da partida ocupam menos memória de vídeo e saíram camadas gigantes que pesavam no celular (fundo animado dos menus e raios da carta lendária).', 'Riscos na tela ao abrir a coleção: filtros de sombra repetidos em dezenas de cartas foram removidos e as listas longas só desenham o que aparece na tela.', 'O botão PASSE da tela não vira mais TROCAR no meio da partida. Passar sem a bola não troca de jogador; para isso existe o botão TROCAR.']],
    ['Controle', ['Comandos no padrão PlayStation: X passe, Quadrado chute (segure para força) ou carrinho sem a bola, R1 correr, Triângulo trocar jogador, Options pausa.', 'Nos menus: X confirma e Bola volta.']],
    ['Visual', ['Botão de tema claro e tema escuro, na tela inicial e no topo da escalação.', 'Tema escuro agora é preto de verdade.', 'Fonte nova: Montserrat nos títulos e botões e Inter nos textos. Nas Opções dá para trocar por Poppins, Inter ou a fonte do aparelho.']]
  ] },
  { v: 'Beta 7.3', d: '25/11/2026', s: [
    ['Visual', ['Abertura nova em 3D, a 60 quadros por segundo, com som próprio (toque para pular).', 'Fontes novas e embutidas no jogo.', 'Ícones desenhados para o jogo no lugar dos emojis.', 'Botões e cartões mais sóbrios, sem brilho de plástico.']],
    ['Controles', ['Suporte a controle Bluetooth e com fio nas partidas, nos pênaltis e nos menus.', 'Nova opção "Modo de controle": Automático, Joystick virtual ou Controle físico. No automático, os botões da tela somem quando um controle conecta.', 'Com a bola nos pés do seu goleiro, você passa a controlar ele.']],
    ['Partidas', ['Narração dos lances: gols, defesas, chutes, trave, escanteios, intervalo e fim de jogo, além de comentários sobre a posse de bola. Aparece na tela e, se o aparelho tiver leitor de texto, também em voz.', 'Pênaltis com goleiro e batedor desenhados, com mergulho para o canto e bola em perspectiva.']],
    ['Modo Draft', ['O Rei virou carta exclusiva: verde-esmeralda com moldura em gradiente colorido girando e selo LENDA.', 'Aviso especial de carta lendária quando você tira O Rei num pacote ou coloca ele no time.', 'O time titular nunca fica com menos de 11: vagas são preenchidas com a coleção, e apagar um titular só é possível se houver substituto.', 'Com uma carta selecionada, dá para trocá-la direto por alguém da coleção.', '"Tirar todos do time" virou "Esvaziar banco" (os 11 titulares ficam).']],
    ['Correções', ['Botões "Salvar time", "Meus times" e "Técnico" não ficam mais espremidos na lateral; salvar e carregar time conferidos.', 'Modo administrador agora pode ser desligado de verdade, e ganhou a opção de moedas infinitas.']]
  ] },
  { v: 'Beta 7.2', d: '25/11/2026', s: [['Novidades', ['Pacotes Bronze, Prata e Ouro comprados com moedas, com escolha de posição.', 'Coleção salva no aparelho e descarte de jogadores em troca de moedas.', 'Pacote inicial grátis com 18 jogadores e 300 moedas.']]] },
  { v: 'Beta 7.1', d: '25/11/2026', s: [['Novidades', ['Jogadores 2D em pé com as cores do uniforme e a aparência das cartas.', 'Câmera panorâmica com traves em pé.']]] },
  { v: 'Beta 7.0', d: '25/11/2026', s: [['Novidades', ['Modos Draft (mata-mata de 3 jogos) e Manager (clube, táticas, transferências e liga).', 'Todo time com escudo, paleta de cores e uniforme.']]] },
  { v: 'Beta 6.3', d: '25/11/2026', s: [['Novidades', ['Apito mais baixo, música e torcida mais altas.', 'Menos poluição visual e versão na tela inicial.']]] },
  { v: 'Beta 6.2', d: '25/11/2026', s: [['Novidades', ['Sons refeitos do zero e controle de volume por canal.']]] }
];
function abrirNovidades() {
  const [a, ...ant] = NOVIDADES;
  const sec = x => x.s.map(([t, l]) => `<h4>${t}</h4><ul>${l.map(i => `<li>${i}</li>`).join('')}</ul>`).join('');
  $('#sheet').innerHTML = `<h2>📣 Novidades <button class='chip' id='x'>Fechar</button></h2><div class='nov'><h3>${a.v}<small>${a.d} · versão instalada</small></h3>${sec(a)}${ant.map(x => `<details><summary>${x.v} · ${x.d}</summary>${sec(x)}</details>`).join('')}</div>`;
  $('#modal').classList.add('open');
  try { localStorage.setItem('sd27_novid', VERSAO) } catch (e) { }
  marcaNov();
}
function marcaNov() {
  let visto = ''; try { visto = localStorage.getItem('sd27_novid') || '' } catch (e) { }
  const b = $('#homeNov'); if (!b) return;
  b.innerHTML = `📣 Novidades da ${VERSAO}` + (visto !== VERSAO ? `<span class='bdg'>NOVO</span>` : '');
}
$('#homeNov').onclick = () => { SFX.unlock(); SFX.click(); abrirNovidades() };
marcaNov();

/* =====================================================================
   MODO ADMINISTRADOR: ligar, desligar e moedas infinitas
   ===================================================================== */
let moedasInf = false, moedasReais = null;
const MOEDAS_INF = 999999;
try { moedasInf = admin && sessionStorage.getItem('sd27_inf') === '1' } catch (e) { }
const fmtMoedas = () => moedasInf ? '∞' : String(moedas);
{
  const _sm = salvarMoedas;
  // com moedas infinitas o saldo de verdade fica guardado e volta quando a opção é desligada
  salvarMoedas = function () { if (moedasInf) { try { localStorage.setItem('sd27_moedas', String(moedasReais == null ? 0 : moedasReais)) } catch (e) { } moedas = MOEDAS_INF; return } _sm() };
}
function infLiga(v) {
  if (v && !moedasInf) { moedasReais = moedas; moedasInf = true; moedas = MOEDAS_INF }
  else if (!v && moedasInf) { moedasInf = false; moedas = moedasReais == null ? 0 : moedasReais; moedasReais = null; salvarMoedas() }
  try { sessionStorage.setItem('sd27_inf', moedasInf ? '1' : '0') } catch (e) { }
  render();
}
if (moedasInf) { moedasReais = moedas; moedas = MOEDAS_INF }
function adminDesliga() {
  infLiga(false); admin = false;
  try { sessionStorage.removeItem('sd27_admin'); sessionStorage.removeItem('sd27_inf') } catch (e) { }
  pickLock = false; render();
}
function showCodes() {
  const box = admin ? `<div class='card2 admbox'><b>${icone('ferramenta')}Modo administrador <span class='adm-on'>ATIVO</span></b><small style='color:var(--mut)'>Toque numa posição vazia para escolher qualquer jogador. Sorteio de cartas pelo botão Admin na coleção.</small>
     <button class='chip ${moedasInf ? 'on' : ''}' data-adm73='inf'>${icone('infinito')}Moedas infinitas: ${moedasInf ? 'ligadas' : 'desligadas'}</button>
     <button class='chip' data-adm73='off'>${icone('cadeado')}Desativar modo administrador</button></div>`
    : `<div class='lbl' style='margin:0 0 8px'>Modo administrador: <b class='adm-off'>desativado</b></div>`;
  $('#sheet').innerHTML = `<h2>🔑 Códigos <button class='chip' id='x'>Fechar</button></h2>${box}<div class='tname'><input type='text' id='cdin' maxlength='40' placeholder='Digite o código' autocomplete='off' autocapitalize='off'><button class='chip on' id='cdok'>Resgatar</button></div><div id='cdmsg' class='lbl'></div>`;
  $('#modal').classList.add('open');
};
$('#modal').addEventListener('click', e => {
  const b = e.target.closest('[data-adm73]'); if (!b) return;
  SFX.click();
  if (b.dataset.adm73 === 'inf') { if (!admin) return; infLiga(!moedasInf) }
  else { adminDesliga() }
  showCodes();
  if (b.dataset.adm73 === 'off') { const m = $('#cdmsg'); m.style.color = '#fca5a5'; m.textContent = 'Modo administrador desativado.' }
});
// ao resgatar o código, a janela já mostra as opções do administrador
{
  const _rd = redeem;
  redeem = async function () { await _rd(); if (admin) { const m = $('#cdmsg').textContent; showCodes(); const n = $('#cdmsg'); n.style.color = '#4ade80'; n.textContent = m } };
}
// o saldo mostrado respeita as moedas infinitas
{
  const _r = render;
  render = function () { _r(); if (moedasInf && moedas < MOEDAS_INF / 2) moedas = MOEDAS_INF; $('#coinCount').textContent = fmtMoedas() };
  const _lp = abrirLojaPacotes; abrirLojaPacotes = function () { _lp(); if (moedasInf) { const p = $('#sheet .lbl'); if (p) p.innerHTML = p.innerHTML.replace(/\d{6,}/, '∞') } };
}

/* =====================================================================
   MODO DRAFT: o time titular nunca fica com menos de 11
   ===================================================================== */
function livresDaColecao(excl) {
  const oc = new Set([...Object.values(lineup), ...Object.values(bench)]);
  return colecao.map(byId).filter(p => p && !oc.has(p.id) && p.id !== excl);
}
// preenche vagas de titular: primeiro com quem está livre na coleção, depois com reservas
function garanteOnze() {
  if (MODO !== 'draft' || mgST || !drCarregado) return 0;
  let n = 0;
  slots(form).forEach(s => {
    if (lineup[s.k] != null) return;
    let p = livresDaColecao().sort((a, b) => (b.jogosFora > 0 ? -9 : 0) - (a.jogosFora > 0 ? -9 : 0) || effStars(b, s.role) - effStars(a, s.role))[0];
    if (!p) { const bk = Object.keys(bench).sort((a, b) => effStars(byId(bench[b]), s.role) - effStars(byId(bench[a]), s.role))[0]; if (bk) { p = byId(bench[bk]); delete bench[bk] } }
    if (p) { lineup[s.k] = p.id; n++ }
  });
  return n;
}
{
  const _r = render;
  let dentro = false;
  render = function () {
    if (!dentro && garanteOnze()) { dentro = true; try { _r() } finally { dentro = false } return }
    _r();
    // com uma carta selecionada: trocar direto por alguém da coleção
    const h = $('#swaphint');
    if (h && MODO === 'draft' && !mgST) {
      if (sel && (lineup[sel] != null || bench[sel] != null)) h.innerHTML = `Toque em outra carta para trocar, ou <button class='chip on' id='trocaCol' style='display:inline-flex;min-height:34px;padding:4px 10px;margin-left:4px'>🗂️ Trocar pela coleção</button>`;
      else h.textContent = 'Toque em duas cartas para trocar de lugar. Fora de posição o jogador perde estrelas.';
    }
  };
  document.addEventListener('click', e => {
    if (!e.target.closest('#trocaCol') || !sel) return;
    SFX.click();
    const k = sel, role = k[0] === 'B' ? BSL[+k.slice(1)] : (slots(form).find(s => s.k === k) || {}).role;
    sel = null; colFiltro = role; abrirColecao({ slot: k, role, troca: true }); render();
  });
  // escolher na coleção para uma vaga já ocupada: troca (o antigo volta para a coleção)
  const _ac = abrirColecao;
  abrirColecao = function (ctx) { _ac(ctx); if (ctx && ctx.troca) { $('#sheet').dataset.troca = '1'; const h = $('#sheet h2'); if (h && h.firstChild) h.firstChild.textContent = 'Trocar · ' + ROLE[ctx.role] + ' ' } else $('#sheet').dataset.troca = '' };
  $('#modal').addEventListener('click', e => {
    const cp = e.target.closest('[data-colpick]'); if (!cp || $('#sheet').dataset.troca !== '1') return;
    const ctx = ctxAtual(); if (!ctx) return;
    e.stopImmediatePropagation();
    SFX.card(); (ctx.slot[0] === 'B' ? bench : lineup)[ctx.slot] = +cp.dataset.colpick; justPlaced = ctx.slot; colFiltro = 'TODOS';
    $('#sheet').dataset.troca = ''; close(); render();
  }, true);
  // apagar: titular só sai se houver substituto; a coleção nunca fica com menos de 11
  const _ap = apagarJogador;
  apagarJogador = function (id, btn) {
    if (btn.classList.contains('conf')) {
      if (colecao.length <= 11) { msg('Coleção mínima', 'Você precisa manter pelo menos 11 jogadores na coleção. Abra um pacote antes de apagar.'); return }
      const tit = Object.values(lineup).includes(id);
      if (tit && !livresDaColecao(id).length && !Object.keys(bench).length) { msg('Sem substituto', 'Esse jogador é titular e não há ninguém para entrar no lugar dele. Abra um pacote antes de apagar.'); return }
    }
    _ap(id, btn);
  };
  // "Tirar todos do time" passa a esvaziar só o banco: os 11 titulares ficam
  $('#modal').addEventListener('click', e => {
    const ca = e.target.closest('[data-colac=tirar]'); if (!ca) return;
    e.stopImmediatePropagation(); SFX.click();
    if (koAtivo()) return msg('Mata-mata em andamento', 'Durante o mata-mata, troque os jogadores tocando nas cartas.');
    bench = {}; sel = null; render(); abrirColecao();
  }, true);
  $('#clear').onclick = () => { if (koAtivo()) return; SFX.click(); bench = {}; sel = null; render() };
  new MutationObserver(() => { const b = document.querySelector('[data-colac=tirar]'); if (b && !b.dataset.v73) { b.dataset.v73 = 1; b.innerHTML = '↩️ Esvaziar banco' } }).observe($('#sheet'), { childList: true, subtree: true });
}

/* =====================================================================
   PÊNALTIS: goleiro e batedor desenhados
   ===================================================================== */
function svgGoleiro(lk, cam, det) {
  const hair = lk.hs === 4 ? `<circle cx='30' cy='15' r='11' fill='${lk.hc}'/>` : '';
  const topo = [`<path d='M21.5 15.5C21 7 39 7 38.5 15.5C35 11.5 25 11.5 21.5 15.5Z' fill='${lk.hc}'/>`, `<path d='M22 13C23 8.5 37 8.5 38 13C34 11 26 11 22 13Z' fill='${lk.hc}'/>`, `<path d='M21 16C21 6 39 6 39 16C36 10 24 10 21 16Z' fill='${lk.hc}'/><path d='M21 16L20 27L23.5 24ZM39 16L40 27L36.5 24Z' fill='${lk.hc}'/>`, `<rect x='28' y='4.5' width='4' height='9' rx='2' fill='${lk.hc}'/>`, ''][lk.hs] || '';
  return `<svg viewBox='0 0 60 100'><g class='bracos-r'><path d='M17 36 L5 22' stroke='${cam}' stroke-width='6.5' stroke-linecap='round'/><path d='M43 36 L55 22' stroke='${cam}' stroke-width='6.5' stroke-linecap='round'/><circle cx='4' cy='20' r='5' fill='#f8fafc' stroke='#0006'/><circle cx='56' cy='20' r='5' fill='#f8fafc' stroke='#0006'/></g>
   <path d='M22 66 L19 90' stroke='${lk.sk}' stroke-width='6.5' stroke-linecap='round'/><path d='M38 66 L41 90' stroke='${lk.sk}' stroke-width='6.5' stroke-linecap='round'/>
   <path d='M19.5 80 L18.5 90 M40.5 80 L41.5 90' stroke='${cam}' stroke-width='7' stroke-linecap='round'/><ellipse cx='17' cy='93' rx='5' ry='2.6' fill='#111'/><ellipse cx='43' cy='93' rx='5' ry='2.6' fill='#111'/>
   <path d='M18 58 H42 L44 70 H16 Z' fill='#1f2937'/>
   <path d='M17 31 Q30 27 43 31 L44 60 H16 Z' fill='${cam}' stroke='#0005' stroke-width='1'/><path d='M17 31 Q30 27 43 31 L43 36 Q30 32 17 36 Z' fill='${det}' opacity='.5'/>
   <rect x='26.5' y='24' width='7' height='6' fill='${lk.sk}'/>${hair}<circle cx='30' cy='17' r='9' fill='${lk.sk}' stroke='#0004'/>${topo}
   <circle cx='26.5' cy='17.5' r='1.3' fill='#111'/><circle cx='33.5' cy='17.5' r='1.3' fill='#111'/><path d='M27 21.8 Q30 23.6 33 21.8' stroke='#7a1f1f' stroke-width='1.1' fill='none' stroke-linecap='round'/>${lk.bd ? `<path d='M22 19C23 27 37 27 38 19C35 24 25 24 22 19Z' fill='${lk.hc}' opacity='.85'/>` : ''}</svg>`;
}
function svgBatedor(lk, k, num) {
  const pat = k.pattern === 'listras' ? `<path d='M24 33V60M30 32V60M36 33V60' stroke='${k.b}' stroke-width='2.6'/>` : k.pattern === 'faixas' ? `<path d='M16 42H44M16 50H44' stroke='${k.b}' stroke-width='3'/>` : k.pattern === 'faixa' ? `<rect x='27' y='31' width='6' height='29' fill='${k.b}'/>` : k.pattern === 'diagonal' ? `<path d='M16 56L44 36' stroke='${k.b}' stroke-width='4'/>` : '';
  return `<svg viewBox='0 0 60 100'><path d='M22 66 L20 90' stroke='${lk.sk}' stroke-width='6.5' stroke-linecap='round'/><path d='M38 66 L42 88' stroke='${lk.sk}' stroke-width='6.5' stroke-linecap='round'/><path d='M20.5 80 L20 90 M41 79 L42 88' stroke='${k.a}' stroke-width='7' stroke-linecap='round'/><ellipse cx='20' cy='93' rx='5' ry='2.6' fill='#111'/><ellipse cx='42' cy='91' rx='5' ry='2.6' fill='#111'/>
   <path d='M18 58 H42 L44 70 H16 Z' fill='${k.b}'/><path d='M16 31 Q30 27 44 31 L45 60 H15 Z' fill='${k.a}' stroke='#0005'/><clipPath id='bt${num}'><path d='M16 31 Q30 27 44 31 L45 60 H15 Z'/></clipPath><g clip-path='url(#bt${num})'>${pat}</g>
   <text x='30' y='52' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='15' fill='${k.b}' stroke='#0006' stroke-width='.6'>${num}</text>
   <path d='M16 33 L9 52' stroke='${k.a}' stroke-width='6.5' stroke-linecap='round'/><path d='M44 33 L51 52' stroke='${k.a}' stroke-width='6.5' stroke-linecap='round'/><circle cx='8.5' cy='54' r='3.2' fill='${lk.sk}'/><circle cx='51.5' cy='54' r='3.2' fill='${lk.sk}'/>
   <rect x='26.5' y='23' width='7' height='7' fill='${lk.sk}'/><circle cx='30' cy='16' r='9' fill='${lk.hs === 3 ? lk.sk : lk.hc}'/>${lk.hs === 3 ? `<rect x='28' y='5' width='4' height='14' rx='2' fill='${lk.hc}'/>` : ''}<circle cx='21.3' cy='17' r='2' fill='${lk.sk}'/><circle cx='38.7' cy='17' r='2' fill='${lk.sk}'/></svg>`;
}
const svgBola = `<svg viewBox='0 0 32 32'><circle cx='16' cy='16' r='14' fill='#fff' stroke='#111' stroke-width='1.6'/><path d='M16 10l5 3.6-1.9 5.9h-6.2L11 13.6z' fill='#111'/><path d='M16 2.5V10M21 13.6l6.6-2.4M19.1 19.5l4 5.4M12.9 19.5l-4 5.4M11 13.6L4.4 11.2' stroke='#111' stroke-width='1.3'/></svg>`;
function drawSO() {
  const T = soTurn(), ga = sumA(SO.me), gb = sumA(SO.op);
  const dots = x => Array.from({ length: Math.max(5, x.length) }, (_, i) => `<i class='sdot ${x[i] == null ? '' : x[i] ? 'g' : 'x'}'></i>`).join('');
  const row = (n, cr, k, x, g, a) => `<div class='sorow ${a ? 'act' : ''}'>${cr ? ID.escudoSVG(cr, 'escudo vsb') : jersey(k)}<b>${esc(n)}</b><span class='dots'>${dots(x)}</span><span class='g'>${g}</span></div>`;
  const list = T === 'me' ? SO.ms : SO.os, kp = list[(T === 'me' ? SO.me.length : SO.op.length) % list.length];
  const meuGk = starters().find(p => p.role === 'GOL') || starters()[0];
  const gkP = T === 'me' ? opp.players[0] : meuGk, gkCor = T === 'me' ? '#22d3ee' : (kit.a.toLowerCase() === '#facc15' ? '#a3e635' : '#facc15');
  const kitBat = T === 'me' ? kit : kitPartida(opp.kit, kit);
  const zs = [0, 1, 2, 3, 4, 5].map(i => `<button class='zn' data-z='${i % 3},${i / 3 | 0}' aria-label='Canto'>◎</button>`).join('');
  const ins = SO.intro ? `🥅 Empate! A vaga será decidida nos pênaltis.<br><small style='color:var(--mut)'>Cobrando: escolha o canto (o goleiro aprende seus hábitos). Defendendo: escolha para onde pular (o batedor evita o que você repete).</small>` : T === 'me' ? `⚽ Sua vez: <b>${esc(kp.name)}</b> vai cobrar. Toque no canto do gol!` : `🧤 Defenda! <b>${esc(kp.name)}</b> vai cobrar. Para onde o goleiro pula?`;
  const num = (list.indexOf(kp) + 2) % 99 || 9;
  $('#sheet').innerHTML = `<h2>🥅 Disputa de pênaltis <small style='color:#fde047'>${SO.t >= 10 ? 'MORTE SÚBITA' : ''}</small></h2><div class='sog'><div class='sogL'>${row(teamName, meCrest(), kit, SO.me, ga, !SO.intro && T === 'me')}${row(opp.name, opp.crest, opp.kit, SO.op, gb, !SO.intro && T === 'op')}
   <div class='sotxt' id='somsg'>${SO.msg ? SO.msg + '<br>' : ''}${ins}</div>` + (SO.intro ? `<button class='chip on' id='sogo' style='width:100%'>▶ Começar</button>` : '') + `<button class='chip' id='soskip' style='width:100%;margin-top:8px'>⏭ Pular disputa</button></div>
   <div class='sogR'><div class='sopitch'><div class='goal'><div class='zones'>${SO.intro ? '' : zs}</div><div class='gk' id='gk' style='left:50%;top:62%'>${svgGoleiro(aparencia(gkP || { id: 1 }), gkCor, '#111')}</div><div class='ball' id='ball' style='left:50%;top:150%'>${svgBola}</div></div><div class='kicker' id='kicker'>${svgBatedor(aparencia(kp), kitBat, num)}</div></div></div></div>`;
};

/* =====================================================================
   Partida do Manager e Draft continuam iguais; só garante a narração no modo assistido
   ===================================================================== */
render();

/* ===== Beta 8.0: tema claro/escuro e ajustes ===== */
/* 12.3: cores do tema (só a interface; o campo e os uniformes não mudam). A cor vira um neon: botões ativos,
   abas, destaques e o anel de foco do controle. No "Clássico" fica o verde de sempre, com o foco em azul. */
const TEMA_CORES = [['classico', 'Clássico', '#2be07c', '#2f9bff'], ['azul', 'Azul', '#2f9bff'], ['ciano', 'Ciano', '#19e6ff'], ['verde', 'Verde', '#39ff88'], ['roxo', 'Roxo', '#b35cff'], ['rosa', 'Rosa', '#ff3ea5'], ['vermelho', 'Vermelho', '#ff3b4e'], ['laranja', 'Laranja', '#ff8a1f'], ['amarelo', 'Amarelo', '#ffd60a'], ['branco', 'Branco', '#e8eef8']];
function temaCoresHTML() {
  const c = opts.cor || 'classico';
  return `<div class='oprow'><span class='opl'>🎨 Cor do tema <small>muda só a interface, em neon</small></span><div class='temacores'>${TEMA_CORES.map(([k, n, h, f]) => `<button class='temacor ${c === k ? 'on' : ''}' data-cor='${k}' style='--tc:${h};--tf:${f || h}' title='${n}'><i></i><span>${n}</span></button>`).join('')}</div></div>`;
}
function aplicaCor() {
  const c = TEMA_CORES.find(x => x[0] === (opts.cor || 'classico')) || TEMA_CORES[0], R = document.documentElement;
  R.dataset.cor = c[0];
  if (c[0] === 'classico') { R.style.removeProperty('--acc'); R.style.removeProperty('--acc-tx'); R.style.setProperty('--foco', c[3]) }
  else {
    const h = c[2], n = parseInt(h.slice(1), 16), lum = ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255;
    R.style.setProperty('--acc', h); R.style.setProperty('--acc-tx', lum > .55 ? '#071018' : '#ffffff'); R.style.setProperty('--foco', h);
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cor]'); if (!b || !b.classList.contains('temacor')) return;
  SFX.click(); opts.cor = b.dataset.cor; saveOpts(); aplicaCor();
  document.querySelectorAll('.temacor').forEach(x => x.classList.toggle('on', x.dataset.cor === opts.cor));
});
function aplicaTema() {
  const t = opts.tema === 'claro' ? 'claro' : 'escuro';
  document.documentElement.dataset.tema = t; aplicaCor();
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'claro' ? '#ffffff' : '#000000';
  const ic = t === 'claro' ? 'lua' : 'sol', txt = t === 'claro' ? 'Tema escuro' : 'Tema claro';
  const b = $('#temaBtn'); if (b) { b.innerHTML = icone(ic); b.title = txt }
  const h = $('#homeTema'); if (h) h.innerHTML = icone(ic) + txt;
}
window.aplicaTema = aplicaTema;
function trocaTema() {
  SFX.click(); opts.tema = opts.tema === 'claro' ? 'escuro' : 'claro'; saveOpts(); aplicaTema();
  if ($('#sheet').dataset.opts === '1' && $('#modal').classList.contains('open')) openOptions();
}
$('#temaBtn').onclick = trocaTema;
$('#homeTema').onclick = () => { SFX.unlock(); trocaTema() };
document.documentElement.dataset.fonte = opts.fonte || 'montserrat';
aplicaTema();

/* =====================================================================
   15.0: modos blindados e registro de erros
   Todos os modos (Manager, Carreira, Amistoso, Arena) desenham na mesma tela (#mgr). Se um modo parava no meio
   do desenho, a tela abria com o que estava lá antes: tocar em Manager mostrava o Amistoso, a Carreira ou a Arena.
   Agora a tela é limpa antes de cada modo; se der erro, aparece um aviso com o motivo e o erro fica guardado
   (Opções → Erros recentes) para ser corrigido.
   ===================================================================== */
const ERR_KEY = 'sd27_erros';
function regErro(m) {
  try { const l = JSON.parse(localStorage.getItem(ERR_KEY) || '[]'); l.unshift({ t: Date.now(), v: VERSAO, m: String(m).slice(0, 300) }); localStorage.setItem(ERR_KEY, JSON.stringify(l.slice(0, 15))) } catch (e) { }
}
window.addEventListener('error', e => regErro((e.message || 'erro') + ' @ ' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => regErro('promise: ' + ((e.reason && e.reason.message) || e.reason)));
function blindaModo(fn, rotulo) {
  return function () {
    const M = $('#mgr'); M.innerHTML = ''; M.classList.remove('open'); delete M.dataset.tab;
    try { fn.apply(this, arguments) }
    catch (e) {
      regErro(rotulo + ': ' + e.message + ' @ ' + String((e.stack || '').split('\n')[1] || '').trim());
      $('#home').classList.add('hide'); M.classList.add('open');
      M.innerHTML = `<div class='lgw'><div class='card2' style='max-width:520px;margin:30px auto;text-align:center'><div class='pnome'>Não deu para abrir: ${esc(rotulo)}</div>
        <p class='lbl'>Algo no salvamento deste modo não abriu direito. Seu progresso não foi apagado. Mande um print desta tela para os desenvolvedores.</p>
        <p class='lbl' style='font-family:monospace;font-size:.7rem;opacity:.8'>${esc(e.message)}</p><button class='btn-play' id='errVolta'>🏠 Voltar ao início</button></div></div>`;
      $('#errVolta').onclick = () => { M.classList.remove('open'); M.innerHTML = ''; showHome() };
      return;
    }
    // o modo não abriu a tela dele (ex.: aviso de carregamento): volta para o início em vez de deixar a tela vazia
    if (!M.classList.contains('open') && !$('#lg').classList.contains('open') && !$('#arena').classList.contains('open')) $('#home').classList.remove('hide');
  };
}
entrarManager = blindaModo(entrarManager, 'Manager'); $('#modeMgr').onclick = entrarManager;
entrarCarreira = blindaModo(entrarCarreira, 'Carreira'); $('#modeCar').onclick = entrarCarreira;
entrarAmistoso = blindaModo(entrarAmistoso, 'Amistoso'); $('#modeAmi').onclick = entrarAmistoso;
entrarArena = blindaModo(entrarArena, 'Arena livre'); $('#modeArena').onclick = entrarArena;
function errosHTML() {
  let l = []; try { l = JSON.parse(localStorage.getItem(ERR_KEY) || '[]') } catch (e) { }
  if (!l.length) return '';
  return `<div class='lbl' style='margin-top:10px'>Erros recentes (para os desenvolvedores)</div><div class='padteste'>${l.slice(0, 6).map(x => `<div style='font-family:monospace;font-size:.68rem'>${new Date(x.t).toLocaleString('pt-BR')} · ${esc(x.v)} · ${esc(x.m)}</div>`).join('')}<button class='chip' id='errLimpa' style='margin-top:6px'>Limpar</button></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('#errLimpa')) { try { localStorage.removeItem(ERR_KEY) } catch (_) { } const d = e.target.closest('.padteste'); if (d) d.remove() } });
