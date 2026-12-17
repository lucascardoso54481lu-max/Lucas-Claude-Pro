'use strict';
/* =====================================================================
 * personagens.js — sistema de personagens estilo MUGEN.
 * Cada personagem é uma pasta em www/personagens/<id>/ com um
 * personagem.json (e opcionalmente spritesheet/retrato PNG). A lista é
 * montada por ferramentas/gerar_lista.js em js/lista_personagens.js.
 *
 * Aqui saem os atributos FINAIS de uma unidade na partida:
 * base do JSON × nível × trait × evolução (0 a 4).
 * ===================================================================== */
(function (AWL) {
  const lista = AWL.LISTA_PERSONAGENS || [];
  const porId = Object.fromEntries(lista.map((d) => [d.id, d]));
  /* formas EVOLUÍDAS dos Míticos (Máquina de Craft): entradas virtuais "<id>_evo" com nome ★, visual novo,
   * dano rebalanceado e 2 níveis de upgrade a mais na partida. A instância guarda só inst.evoluido = true. */
  for (const id in AWL.EVO_MITICA || {}) {
    const b = porId[id], ev = AWL.EVO_MITICA[id];
    if (!b) continue;
    const d = JSON.parse(JSON.stringify(b));
    d.id = id + '_evo'; d.base = id; d.evoluido = true; d.virtual = true; d.nome = b.nome + ' ★';
    d.aparencia = Object.assign({}, b.aparencia, ev.aparencia);
    d.atributos.dano = Math.round(b.atributos.dano * ev.dano);
    d.evolucoes = b.evolucoes.concat(AWL.EVO_EXTRA.map((x) => ({ custo: Math.round(b.atributos.custo * x.custo), dano: x.dano, alcance: x.alcance, vel: x.vel })));
    if (ev.buff && d.buff) Object.assign(d.buff, ev.buff);
    if (ev.especial) Object.assign(d.especial, ev.especial); // o especial muda ao ascender (ex.: Requiem)
    lista.push(d); porId[d.id] = d;
  }

  /* SOMBRAS DO SUNG: entradas virtuais "sombra_<id>" (versão escura, menor, olhos azuis brilhando) */
  for (const k in AWL.SOMBRAS_SUNG || {}) {
    const b = porId[k], c = AWL.SOMBRAS_SUNG[k];
    if (!b) continue;
    const d = JSON.parse(JSON.stringify(b));
    Object.assign(d, { id: 'sombra_' + k, base: k, virtual: true, sombraSung: k, nome: 'Sombra: ' + c.nome, raridade: 'lendario', tipo: c.tipo, aoe: c.aoe,
      evolucoes: [], buff: null, farm: false, renda: 0, exclusivo: 'sombra_sung',
      especial: { nome: '—', tipo: 'nenhum', recarga: 9999, cor: '#4dd0ff' } });
    d.atributos = { dano: c.dano, alcance: c.alcance, recarga: c.recarga, custo: 0 };
    const ap = b.aparencia;
    d.aparencia = Object.assign({}, ap, { pele: '#141022', roupa: '#1a1430', calca: '#0e0b1a', sapato: '#07060b', camisa: '#1d1640',
      corCabelo: ap.corCabelo === '#000' ? '#000' : '#0b0a12', faixa: '#5b3df0', olhos: '#4dd0ff', escala: (ap.escala || 1) * c.escala });
    lista.push(d); porId[d.id] = d;
  }

  /* SKINS (Evento): cópia rasa dos dados com skinId (o desenho troca a paleta; atributos iguais) */
  const skins = {};
  function comSkin(d, sk) {
    const S = AWL.SKINS || {};
    if (!d || !sk || !S[sk] || S[sk].base !== (d.base || d.id)) return d;
    const k = d.id + '@' + sk;
    return skins[k] || (skins[k] = Object.assign({}, d, { skinId: k, skin: sk }));
  }
  AWL.personagens = {
    lista,
    porId: (id) => porId[id],
    // inimigos (monstros dos Gates) não são colecionáveis; exclusivos (Raid/Orbe) não saem no summon
    daRaridade: (r) => lista.filter((d) => d.raridade === r && !d.inimigo && !d.virtual),
    colecionaveis: () => lista.filter((d) => !d.inimigo && !d.virtual),
    /** escondido (a Sombra): só aparece depois de revelado */
    visivel: (d) => !d.escondido || !!(AWL.save.dados && AWL.save.dados.sombraRevelada),
    /** dados de uma instância da coleção (forma evoluída se inst.evoluido) */
    deInst: (inst) => comSkin((inst.evoluido && porId[inst.id + '_evo']) || porId[inst.id], inst.skin),
    comSkin: (d, sk) => comSkin(d, sk),
    doAnime: (a) => lista.filter((d) => d.anime === a),

    /** efeito da trait (objeto vazio se não tiver) */
    efeitoTrait: (traitId) => (traitId && AWL.TRAITS[traitId] && AWL.TRAITS[traitId].efeito) || {},
    /** efeito do título equipado no perfil (vale para todas as unidades) */
    efeitoTitulo() {
      const td = AWL.td, co = td && td.ativa && td.coop; // co-op: o título de quem é a unidade
      if (co) { const k = co.titulos[td.ator], tc = k && AWL.TITULOS[k]; return (tc && tc.efeito) || {}; }
      const s = AWL.save && AWL.save.dados, t = s && s.titulo && AWL.TITULOS[s.titulo];
      return (t && t.efeito) || {};
    },
    tipo: (d) => d.tipo || 'terrestre',

    /**
     * atributos na partida.
     * dano por golpe • alcance em tiles • recarga em segundos • custo em ¥
     * renda (farms) por wave • espRecarga em segundos
     */
    atributos(id, nivel = 1, traitId = null, evo = 0) {
      const d = porId[id], a = d.atributos, e = this.efeitoTrait(traitId), t = this.efeitoTitulo();
      let dano = a.dano * AWL.bonusNivel(nivel) * (1 + (e.dano || 0) + (t.dano || 0));
      let alcance = a.alcance * (1 + (e.alcance || 0) + (t.alcance || 0));
      let vel = 1 + (e.vel || 0) + (t.vel || 0);
      let renda = (d.renda || 0) * (1 + (nivel - 1) * 0.01) * (1 + (e.renda || 0) + (t.renda || 0));
      for (let i = 0; i < evo && i < d.evolucoes.length; i++) {
        const v = d.evolucoes[i];
        if (v.dano) dano *= v.dano;
        if (v.alcance) alcance *= v.alcance;
        if (v.vel) vel *= v.vel;
        if (v.renda) renda *= v.renda;
      }
      const custo = Math.round(a.custo * (1 - (d.farm ? 0 : e.custo || 0)) * (1 - (t.custo || 0)));
      return {
        dano: Math.round(dano),
        alcance: Math.round(alcance * 100) / 100,
        recarga: a.recarga ? a.recarga / vel : 0,
        custo,
        renda: Math.round(renda),
        espRecarga: d.especial.recarga * (1 - (e.especial || 0)) * (1 - (t.especial || 0)),
        tipo: this.tipo(d),
        aoe: d.aoe,
        farm: !!d.farm,
      };
    },
    /** custo da próxima evolução (null se já está no máximo) */
    custoEvolucao(id, evo, traitId) {
      const d = porId[id], v = d.evolucoes[evo];
      if (!v) return null;
      const e = this.efeitoTrait(traitId), t = this.efeitoTitulo();
      return Math.round(v.custo * (1 - (d.farm ? 0 : e.custo || 0)) * (1 - (t.custo || 0)));
    },
    /** número que resume a força (para ordenar e mostrar) */
    poder(id, nivel, traitId) {
      const d = porId[id], a = this.atributos(id, nivel, traitId);
      if (d.farm) return Math.round(a.renda * 6 + AWL.RARIDADES[d.raridade].ordem * 40);
      const area = d.aoe ? (d.aoe.tipo === 'full' ? 3 : d.aoe.tipo === 'circulo' ? 1.3 : d.aoe.tipo === 'cone' ? 1.25 : 1.2) : 1;
      return Math.round((a.dano / a.recarga) * area * (0.6 + a.alcance * 0.15) * 10);
    },
  };
})(window.AWL);
