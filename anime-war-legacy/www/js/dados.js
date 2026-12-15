'use strict';
/* =====================================================================
 * dados.js — tabelas do jogo: raridades, animes, traits, comidas,
 * poções, fases do modo história, missões e preços da loja.
 * Mexa aqui para balancear o jogo.
 * ===================================================================== */
(function (AWL) {
  // ordem = força (0 comum ... 5 secreto). mult = multiplicador dos atributos base.
  AWL.RARIDADES = {
    comum:    { nome: 'Comum',    cor: '#9aa0a6', ordem: 0, mult: 0.80, xpFuse: 300,   chance: 50 },
    raro:     { nome: 'Raro',     cor: '#3d8bff', ordem: 1, mult: 0.92, xpFuse: 1000,  chance: 30 },
    epico:    { nome: 'Épico',    cor: '#b45cff', ordem: 2, mult: 1.04, xpFuse: 3000,  chance: 13 },
    lendario: { nome: 'Lendário', cor: '#ffc93c', ordem: 3, mult: 1.18, xpFuse: 9000,  chance: 5 },
    mitico:   { nome: 'Mítico',   cor: 'arco',    ordem: 4, mult: 1.34, xpFuse: 25000, chance: 1.9 },
    secreto:  { nome: 'Secreto',  cor: '#000000', ordem: 5, mult: 1.55, xpFuse: 60000, chance: 0.1 },
  };
  AWL.ORDEM_RARIDADE = ['comum', 'raro', 'epico', 'lendario', 'mitico', 'secreto'];
  // cor usada em textos/bordas (mítico é arco-íris animado no CSS e no canvas)
  AWL.corRaridade = (r, t = performance.now()) =>
    r === 'mitico' ? `hsl(${(t / 6) % 360},100%,62%)` : r === 'secreto' ? '#c03cff' : AWL.RARIDADES[r].cor;

  AWL.ANIMES = {
    naruto:   { nome: 'Naruto',          cor: '#ff8a1f', cenario: 'folha' },
    onepiece: { nome: 'One Piece',       cor: '#e8332a', cenario: 'grandline' },
    bleach:   { nome: 'Bleach',          cor: '#3a3a3a', cenario: 'soulsociety' },
    dbz:      { nome: 'Dragon Ball Z',   cor: '#ff9f1a', cenario: 'namekusei' },
  };

  // Nível
  AWL.NIVEL_MAX = 60;
  AWL.xpParaSubir = (nv) => Math.round(120 + nv * nv * 9); // XP do nível nv para o nv+1
  AWL.bonusNivel = (nv) => 1 + (nv - 1) * 0.035;           // LV60 ≈ ×3,07

  /* ---------------- traits (1 por personagem) ----------------
   * efeito: dano, vida, vel, defesa (multiplicadores somados), roubo (fração do dano), energia (ganho). */
  AWL.TRAITS = {
    casca_grossa:  { nome: 'Casca Grossa',   raridade: 'comum',    desc: '+10% de defesa',            efeito: { defesa: 0.10 } },
    punhos:        { nome: 'Punhos de Ferro', raridade: 'comum',   desc: '+5% de dano',               efeito: { dano: 0.05 } },
    forca_bruta:   { nome: 'Força Bruta',    raridade: 'raro',     desc: '+10% de dano',              efeito: { dano: 0.10 } },
    vigor:         { nome: 'Vigor',          raridade: 'raro',     desc: '+15% de vida',              efeito: { vida: 0.15 } },
    relampago:     { nome: 'Relâmpago',      raridade: 'epico',    desc: '+15% de velocidade',        efeito: { vel: 0.15 } },
    vampiro:       { nome: 'Vampiro',        raridade: 'epico',    desc: 'Rouba 10% do dano como vida', efeito: { roubo: 0.10 } },
    ki_infinito:   { nome: 'Ki Infinito',    raridade: 'lendario', desc: 'Energia enche 60% mais rápido', efeito: { energia: 0.60 } },
    lenda_viva:    { nome: 'Lenda Viva',     raridade: 'mitico',   desc: '+12% em todos os atributos', efeito: { dano: 0.12, vida: 0.12, vel: 0.12, defesa: 0.12 } },
  };

  /* ---------------- comidas (Feed) ---------------- */
  AWL.COMIDAS = {
    onigiri: { nome: 'Onigiri',          raridade: 'comum',    xp: 400 },
    ramen:   { nome: 'Ramen',            raridade: 'raro',     xp: 1500 },
    carne:   { nome: 'Carne no Osso',    raridade: 'epico',    xp: 5000 },
    senzu:   { nome: 'Feijão Mágico',    raridade: 'lendario', xp: 18000 },
  };

  /* ---------------- poções de sorte ----------------
   * Dobram as chances de Lendário, Mítico e Secreto. */
  AWL.POCOES = {
    sorte:        { nome: 'Poção de Sorte',        raridade: 'epico',    desc: 'Chances ×2 de Lendário+ nos próximos 10 summons', summons: 10 },
    sorte_grande: { nome: 'Poção de Sorte Grande', raridade: 'lendario', desc: 'Chances ×2 de Lendário+ por 30 minutos',        minutos: 30 },
  };

  /* ---------------- summon ---------------- */
  AWL.SUMMON = { preco1: 50, preco10: 500, pity: 60 }; // lendário (ou melhor) garantido a cada 60 summons

  /* ---------------- modo história ----------------
   * Cada ato: inimigo (id do personagem) e nível. O ato 5 é o chefe (o mítico do anime). */
  AWL.FASES = [
    { id: 'naruto', nome: 'Vila da Folha', anime: 'naruto', cenario: 'folha',
      atos: [['rock_lee', 3], ['neji', 6], ['gaara', 9], ['sasuke', 13], ['madara', 17]] },
    { id: 'onepiece', nome: 'Grand Line', anime: 'onepiece', cenario: 'grandline',
      atos: [['chopper', 15], ['sanji', 18], ['zoro', 21], ['ace', 25], ['barba_branca', 29]] },
    { id: 'bleach', nome: 'Soul Society', anime: 'bleach', cenario: 'soulsociety',
      atos: [['chad', 27], ['renji', 30], ['toshiro', 33], ['byakuya', 37], ['aizen', 41]] },
    { id: 'dbz', nome: 'Namekusei', anime: 'dbz', cenario: 'namekusei',
      atos: [['tenshinhan', 39], ['piccolo', 42], ['trunks', 45], ['vegeta', 49], ['vegetto', 55]] },
  ];
  AWL.OURO_FASE = 5000;
  // dificuldade da IA (0 a 1)
  AWL.dificuldade = (fase, ato) => Math.min(0.95, 0.28 + fase * 0.16 + ato * 0.07);

  /* ---------------- missões ----------------
   * evento: o que conta progresso (AWL.missoes.registrar(evento, qtd)). */
  AWL.MISSOES = {
    diarias: [
      { id: 'd_vencer', nome: 'Vença 3 lutas', evento: 'vitoria', alvo: 3, gemas: 50 },
      { id: 'd_especial', nome: 'Use o especial 5 vezes', evento: 'especial', alvo: 5, gemas: 50 },
      { id: 'd_feed', nome: 'Faça 1 Feed', evento: 'feed', alvo: 1, gemas: 30 },
      { id: 'd_perfeito', nome: 'Complete 1 ato sem perder personagem', evento: 'atoPerfeito', alvo: 1, gemas: 60 },
      { id: 'd_summon', nome: 'Faça 1 summon', evento: 'summon', alvo: 1, gemas: 30 },
    ],
    semanais: [
      { id: 's_vencer', nome: 'Vença 20 lutas', evento: 'vitoria', alvo: 20, gemas: 300 },
      { id: 's_especial', nome: 'Use o especial 40 vezes', evento: 'especial', alvo: 40, gemas: 250 },
      { id: 's_fuse', nome: 'Faça 5 Fuses', evento: 'fuse', alvo: 5, gemas: 200 },
      { id: 's_fases', nome: 'Conclua 3 fases', evento: 'fase', alvo: 3, gemas: 400 },
    ],
    conquistas: [
      { id: 'c_naruto', nome: 'Conclua a Vila da Folha', evento: 'fase_naruto', alvo: 1, gemas: 500 },
      { id: 'c_onepiece', nome: 'Conclua a Grand Line', evento: 'fase_onepiece', alvo: 1, gemas: 500 },
      { id: 'c_bleach', nome: 'Conclua a Soul Society', evento: 'fase_bleach', alvo: 1, gemas: 500 },
      { id: 'c_dbz', nome: 'Conclua Namekusei', evento: 'fase_dbz', alvo: 1, gemas: 1000 },
      { id: 'c_mitico', nome: 'Consiga um personagem Mítico', evento: 'mitico', alvo: 1, gemas: 500 },
      { id: 'c_lv60', nome: 'Leve um personagem ao LV 60', evento: 'lv60', alvo: 1, gemas: 1000 },
      { id: 'c_summons', nome: 'Faça 100 summons', evento: 'summon', alvo: 100, gemas: 800 },
      { id: 'c_traits', nome: 'Aplique 10 traits', evento: 'trait', alvo: 10, gemas: 300 },
      { id: 'c_vitorias', nome: 'Vença 100 lutas', evento: 'vitoria', alvo: 100, gemas: 800 },
    ],
  };

  /* ---------------- loja (preços em ouro) ---------------- */
  AWL.PRECO_TRAIT = { comum: 1500, raro: 3500, epico: 9000, lendario: 22000, mitico: 48000 };
  AWL.PRECO_COMIDA = { onigiri: 300, ramen: 1000, carne: 3200, senzu: 10000 };
  AWL.PRECO_POCAO = { sorte: 6000, sorte_grande: 15000 };
  AWL.BUNDLE = {
    id: 'bundle_heroi', nome: 'Bundle do Herói do Tempo',
    conteudo: { gemas: 10000, pocoes: { sorte: 5, sorte_grande: 2 } },
    ouro: 50000, reais: 50,
  };
})(window.AWL);
