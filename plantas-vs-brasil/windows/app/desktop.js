/* Script do aplicativo, antes do jogo (não muda nada no jogo em si):
   1. cópia do save: cada gravação do progresso vai também para um arquivo no computador; ao abrir,
      se a cópia do arquivo for mais nova que a da janela (ou a janela estiver sem save), ela volta
      antes de o jogo ler o progresso;
   2. aviso de atualização: se há versão nova, aparece um balão com "Atualizar agora". */
(function () {
  var D = window.pvbDesktop;
  if (!D) return;
  var K = 'plantas-vs-brasil:progresso', KT = 'plantas-vs-brasil:salvoEm';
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
        if (arqT === 1) { var t1 = Date.now(); setOrig.call(ls, KT, String(t1)); D.gravarSave(t1, arq.dados); }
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

  function balao(versao) {
    if (document.getElementById('pvb-atualizacao')) return;
    var css = document.createElement('style');
    css.textContent = '#pvb-atualizacao{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:99999;' +
      'background:#fff6df;border:3px solid #2b1a12;border-radius:16px;box-shadow:0 6px 0 rgba(0,0,0,.25);padding:12px 16px;' +
      'font:800 16px Nunito,system-ui,sans-serif;color:#2b1a12;display:flex;gap:12px;align-items:center;max-width:92vw}' +
      '#pvb-atualizacao b{font:400 22px Chewy,system-ui,sans-serif;color:#1e8a3c}' +
      '#pvb-atualizacao button{font:400 18px Chewy,system-ui,sans-serif;border:3px solid #2b1a12;border-radius:12px;padding:6px 14px;cursor:pointer}' +
      '#pvb-atualizacao .sim{background:#3cb556;color:#fff}#pvb-atualizacao .nao{background:#e9dcc0;color:#2b1a12}' +
      '#pvb-atualizacao button:disabled{opacity:.5;cursor:default}';
    document.head.appendChild(css);
    var d = document.createElement('div');
    d.id = 'pvb-atualizacao';
    d.innerHTML = '<span><b>Versão ' + versao + ' disponível!</b><br><span class="txt">Seu progresso continua salvo.</span></span>' +
      '<button class="sim">Atualizar agora</button><button class="nao">Depois</button>';
    document.body.appendChild(d);
    var sim = d.querySelector('.sim'), nao = d.querySelector('.nao'), txt = d.querySelector('.txt');
    nao.onclick = function () { d.remove(); };
    sim.onclick = function () {
      sim.disabled = nao.disabled = true;
      txt.textContent = 'Baixando a atualização...';
      D.atualizar().then(function (j) {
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
  window.addEventListener('load', function () { setTimeout(verificar, 2500); });
})();
