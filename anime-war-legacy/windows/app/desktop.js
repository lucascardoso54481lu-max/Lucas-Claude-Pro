/* Script do aplicativo, carregado antes do jogo (não muda o jogo em si):
   1. cópia do save: cada gravação do progresso vai também para um arquivo no computador; ao abrir,
      se a cópia do arquivo for mais nova que a da janela (ou a janela estiver sem save), ela volta
      antes de o jogo ler o progresso;
   2. aviso de atualização: se há versão nova, aparece um balão com "Atualizar agora". */
(function () {
  var D = window.awlDesktop;
  if (!D) return;
  window.AWL_DESKTOP = true;
  var K = 'anime-war-legacy:progresso', KT = 'anime-war-legacy:salvoEm';
  var ls;
  try { ls = window.localStorage; } catch (e) { ls = null; }
  var setOrig = window.Storage && Storage.prototype.setItem;
  if (ls && setOrig) {
    try {
      var localD = ls.getItem(K), localT = Number(ls.getItem(KT)) || 0, arq = null;
      try { arq = D.lerSave(); } catch (e) { arq = null; }
      var arqT = arq && typeof arq.dados === 'string' ? Number(arq.salvoEm) || 0 : 0;
      if (arqT > 0 && (!localD || arqT > localT)) {
        setOrig.call(ls, K, arq.dados);
        setOrig.call(ls, KT, String(arqT));
      } else if (localD && (!arqT || localT > arqT || !localT)) {
        var t0 = localT || Date.now();
        if (!localT) setOrig.call(ls, KT, String(t0));
        D.gravarSave(t0, localD);
      }
    } catch (e) {}
    Storage.prototype.setItem = function (k, v) {
      setOrig.apply(this, arguments);
      if (this === ls && k === K) {
        var t = Date.now();
        try { setOrig.call(ls, KT, String(t)); } catch (e) {}
        try { D.gravarSave(t, String(v)); } catch (e) {}
      }
    };
  }

  var fechadoEm = '';
  function balao(versao) {
    if (document.getElementById('awl-atualizacao') || fechadoEm === versao) return;
    if (!document.getElementById('awl-atualizacao-css')) {
      var css = document.createElement('style');
      css.id = 'awl-atualizacao-css';
      css.textContent = '#awl-atualizacao{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99999;' +
        'background:#14121f;border:3px solid #f5c542;box-shadow:0 0 0 3px #000,0 8px 24px rgba(0,0,0,.6);padding:12px 16px;' +
        'font:12px "Press Start 2P",monospace;color:#fff;display:flex;gap:14px;align-items:center;max-width:94vw;line-height:1.6}' +
        '#awl-atualizacao b{color:#f5c542;font-size:13px}#awl-atualizacao .txt{color:#cfd3ff;font-size:10px}' +
        '#awl-atualizacao button{font:11px "Press Start 2P",monospace;border:3px solid #000;padding:8px 12px;cursor:pointer;box-shadow:inset 0 -3px 0 rgba(0,0,0,.35)}' +
        '#awl-atualizacao .sim{background:#2fbf4a;color:#fff}#awl-atualizacao .nao{background:#4a4760;color:#fff}' +
        '#awl-atualizacao button:disabled{opacity:.5;cursor:default}';
      document.head.appendChild(css);
    }
    var d = document.createElement('div');
    d.id = 'awl-atualizacao';
    d.innerHTML = '<span>⬆️</span><span><b>Versão ' + versao + ' disponível!</b><br><span class="txt">Atualiza aqui mesmo e o save continua salvo.</span></span>' +
      '<button class="sim">Atualizar agora</button><button class="nao">Depois</button>';
    document.body.appendChild(d);
    var sim = d.querySelector('.sim'), nao = d.querySelector('.nao'), txt = d.querySelector('.txt');
    nao.onclick = function () { fechadoEm = versao; d.remove(); };
    sim.onclick = function () {
      sim.disabled = nao.disabled = true;
      txt.textContent = 'Baixando a atualização...';
      try { if (window.AWL && AWL.save && AWL.save.dados) AWL.save.salvar(); } catch (e) {}
      var acabou = false;
      D.aoProgresso(function (p) { if (!acabou) txt.textContent = 'Baixando a atualização... ' + p + '%'; });
      D.atualizar().then(function (j) {
        acabou = true;
        if (j && j.ok) { txt.textContent = 'Instalando... o jogo fecha e abre de novo sozinho.'; return; }
        txt.textContent = (j && j.erro) || 'Não deu para atualizar agora.';
        nao.disabled = false; nao.textContent = 'Fechar';
      }).catch(function () { txt.textContent = 'Não deu para atualizar agora.'; nao.disabled = false; nao.textContent = 'Fechar'; });
    };
  }
  var tentativas = 0;
  function verificar() {
    D.atualizacao().then(function (j) {
      if (j.estado === 'disponivel' && /^[0-9.]+$/.test(j.versao || '')) balao(j.versao);
      else if (j.estado === 'verificando' && ++tentativas < 10) setTimeout(verificar, 1500);
    }).catch(function () {});
  }
  window.addEventListener('load', function () {
    setTimeout(verificar, 2500);
    setInterval(verificar, 5 * 60 * 1000); // o programa procura de 30 em 30 min; o balão aparece quando achar
  });
})();
