/* ===== Beta 7.3: ícones próprios =====
   Ícones de traço desenhados para o jogo (24x24, cor do texto). Os emojis dos botões, títulos e avisos
   são trocados por eles automaticamente, inclusive nas telas montadas depois. */
(function () {
  'use strict';
  const I = {
    bola: '<circle cx="12" cy="12" r="9"/><path d="M12 7.6l3.7 2.7-1.4 4.4H9.7l-1.4-4.4z"/><path d="M12 3.2v4.4M15.7 10.3l4.2-1.5M14.3 14.7l2.6 3.6M9.7 14.7l-2.6 3.6M8.3 10.3L4.1 8.8"/>',
    trofeu: '<path d="M8 4h8v5.2a4 4 0 0 1-8 0z"/><path d="M8 6H5.2a3 3 0 0 0 3 4.2M16 6h2.8a3 3 0 0 1-3 4.2M12 13.2V17M8.5 20.5h7M9.8 17h4.4"/>',
    raio: '<path d="M13.2 2.8L5.2 13.5h6.2l-1 7.7 8.2-10.8h-6.3z"/>',
    moeda: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="5.4"/><path d="M12 9.6v4.8"/>',
    tecnico: '<circle cx="9" cy="14.5" r="5.5"/><path d="M12.8 10.6L21 7.5v4.2l-6.1 1.4M9 14.5h.01M6 9.6C5 7 6.5 4.5 9.5 4"/>',
    controle: '<path d="M7.2 8h9.6a4 4 0 0 1 4 3.6l.6 4.6a2.2 2.2 0 0 1-3.8 1.8L15.4 16H8.6L6.4 18a2.2 2.2 0 0 1-3.8-1.8l.6-4.6A4 4 0 0 1 7.2 8z"/><path d="M7.5 10.8v3.4M5.8 12.5h3.4M15.6 11.4h.01M17.6 13.4h.01"/>',
    engrenagem: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.1-1.9-.6a7 7 0 0 1-2 1.2l-.4 2h-3.6l-.4-2a7 7 0 0 1-2-1.2l-1.9.6-1.8-3.1 1.6-1.2a7 7 0 0 1 0-3l-1.6-1.2 1.8-3.1 1.9.6a7 7 0 0 1 2-1.2l.4-2h3.6l.4 2a7 7 0 0 1 2 1.2l1.9-.6 1.8 3.1-1.6 1.2a7 7 0 0 1 0 3z"/>',
    tv: '<rect x="3" y="6.5" width="18" height="12" rx="2"/><path d="M8.5 3l3.5 3.5L15.5 3M10.5 10v5l4-2.5z"/>',
    dado: '<rect x="4" y="4" width="16" height="16" rx="3.6"/><path d="M8.6 8.6h.01M12 12h.01M15.4 15.4h.01M15.4 8.6h.01M8.6 15.4h.01"/>',
    carrinho: '<path d="M3 4.5h2.4l2.3 10.3h9.9l2-7.3H6.2"/><circle cx="9.2" cy="19" r="1.4"/><circle cx="16.8" cy="19" r="1.4"/>',
    halter: '<path d="M6.5 7v10M17.5 7v10M3.8 9.4v5.2M20.2 9.4v5.2M6.5 12h11"/>',
    camisa: '<path d="M8.6 3.6L4 5.9 2.8 10.2 6 11.3v9.2h12v-9.2l3.2-1.1L20 5.9l-4.6-2.3A3.6 3.6 0 0 1 12 6a3.6 3.6 0 0 1-3.4-2.4z"/>',
    medico: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.2v7.6M8.2 12h7.6"/>',
    empate: '<circle cx="12" cy="12" r="9"/><path d="M8.2 10.4h7.6M8.2 13.6h7.6"/>',
    derrota: '<circle cx="12" cy="12" r="9"/><path d="M8.8 15.6a4.6 4.6 0 0 1 6.4 0M9.2 10h.01M14.8 10h.01"/>',
    prancheta: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M8.6 10h6.8M8.6 13.5h6.8M8.6 17h4"/>',
    troca: '<path d="M4 8.5h14.5L15 5M20 15.5H5.5L9 19"/>',
    mao: '<path d="M8 13V6.2a1.5 1.5 0 0 1 3 0V11M11 10.5V4.6a1.5 1.5 0 0 1 3 0v5.9M14 10.5V5.8a1.5 1.5 0 0 1 3 0v6.4M17 10.6V9a1.5 1.5 0 0 1 3 0v4.6a7.6 7.6 0 0 1-7.6 7.6h-.6a6.6 6.6 0 0 1-5.4-2.8L4 15a1.6 1.6 0 0 1 2.6-1.8L8 15"/>',
    atleta: '<circle cx="13.5" cy="4.2" r="2"/><path d="M8.2 9.4l3.6-2 3.4 1.4 1.8 3.2M11.8 7.4l-1.4 5.4 3.4 2.6-1.2 5.4M10.4 12.8L7.6 16.2 4 16.8M17 12l2.6.8"/>',
    pincel: '<path d="M14.5 4.5l5 5L11 18l-5-5z"/><path d="M6 13l-2.2 4.8a1.6 1.6 0 0 0 2.2 2.2L10.9 18"/>',
    regua: '<path d="M4 16.5L16.5 4l3.5 3.5L7.5 20z"/><path d="M8 12.5l1.8 1.8M10.5 10l1.2 1.2M13 7.5l1.8 1.8"/>',
    olho: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    perfil: '<circle cx="12" cy="8.2" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    fechar: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    estadio: '<ellipse cx="12" cy="9" rx="9" ry="3.2"/><path d="M3 9v6.2c0 1.8 4 3.3 9 3.3s9-1.5 9-3.3V9"/><path d="M7 6.2V3.5M17 6.2V3.5M12 12.2v6.3"/>',
    som: '<path d="M4 9.4h3.6L12 5.6v12.8l-4.4-3.8H4z"/><path d="M15.4 9a4.2 4.2 0 0 1 0 6M18 6.6a7.6 7.6 0 0 1 0 10.8"/>',
    mudo: '<path d="M4 9.4h3.6L12 5.6v12.8l-4.4-3.8H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    lixeira: '<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l.9 13.5h9.2l.9-13.5M10 10.5v6M14 10.5v6"/>',
    seta: '<path d="M4.5 12h14.5M13.5 6.5L19 12l-5.5 5.5"/>',
    voltar: '<path d="M19.5 12H5M10.5 6.5L5 12l5.5 5.5"/>',
    pular: '<path d="M5 6l7 6-7 6zM12.5 6l6.5 6-6.5 6zM20 6v12"/>',
    rapido: '<path d="M4 6l7 6-7 6zM12 6l7 6-7 6z"/>',
    ferramenta: '<path d="M14.8 4.2a4.6 4.6 0 0 0-4.6 6.3L4 16.7 7.3 20l6.2-6.2a4.6 4.6 0 0 0 6.3-4.6l-2.6 1.5-2.7-1.6-.1-3.1z"/>',
    colecao: '<rect x="7.5" y="3.5" width="12" height="15" rx="2"/><path d="M4.5 6.8v11.7a2 2 0 0 0 2 2h9"/>',
    bandeira: '<path d="M5 21V3.5M5 4h12.5L15 8l2.5 4H5"/>',
    gol: '<path d="M2.5 19V6h19v13"/><path d="M2.5 10.5L6 12.5V19M21.5 10.5L18 12.5V19M6 12.5h12M9.5 6v6.5M14.5 6v6.5"/>',
    pausa: '<path d="M8.5 5v14M15.5 5v14"/>',
    play: '<path d="M7 4.6l12 7.4-12 7.4z"/>',
    ok: '<path d="M4.5 12.5l5 5L19.5 7"/>',
    joystick: '<circle cx="12" cy="6.5" r="3"/><path d="M12 9.5V16M4 18.5c0-1.4 3.6-2.5 8-2.5s8 1.1 8 2.5S16.4 21 12 21s-8-1.1-8-2.5z"/>',
    dinheiro: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.6v4.8M18 9.6v4.8"/>',
    carta_email: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7.2L12 13l8.4-5.8"/>',
    brilho: '<path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z"/><path d="M19 3.5v3M17.5 5h3"/>',
    cartas: '<rect x="8.5" y="3.5" width="11" height="16" rx="2"/><path d="M8.5 6.2L5.2 7.3a1.6 1.6 0 0 0-1 2l3.6 11.2"/><path d="M14 8.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>',
    pasta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    chave: '<circle cx="7.5" cy="12" r="4"/><path d="M11.5 12H21M18 12v3.2M15 12v2.2"/>',
    energia: '<rect x="3" y="7.5" width="15.5" height="9" rx="2"/><path d="M21 10.5v3M9.8 9.2l-2 3h3l-2 3"/>',
    ataque: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/>',
    balanca: '<path d="M12 4v16M7.5 20h9M5 7.2h14M5 7.2L2.6 13a2.4 2.4 0 0 0 4.8 0zM19 7.2L16.6 13a2.4 2.4 0 0 0 4.8 0z"/>',
    escudo: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/>',
    salvar: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    luva: '<path d="M7 12.4V6.8a1.5 1.5 0 0 1 3 0V11M10 10.2V5.2a1.5 1.5 0 0 1 3 0v5M13 10.2V6.2a1.5 1.5 0 0 1 3 0v5.8M16 11a1.5 1.5 0 0 1 3 0v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7l-2.6-4.1a1.5 1.5 0 0 1 2.4-1.8l.2.3"/>',
    medalha: '<circle cx="12" cy="15" r="5.5"/><path d="M8.6 3.5l2 6.2M15.4 3.5l-2 6.2M12 12.6v4.8"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/>',
    tatica: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6.8 8.4l2.4 2.4M9.2 8.4l-2.4 2.4M8 16.5c2.3-3.7 5.2-5.6 8.2-6M14.4 8.6l2 1.6-1.4 2.2"/><circle cx="16.2" cy="15" r="1.4"/>',
    casa: '<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    jornal: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 8.5h10M7 12h10M7 15.5h6"/>',
    estrela: '<path d="M12 3.4l2.7 5.4 6 .9-4.4 4.2 1 5.9L12 17l-5.3 2.8 1-5.9-4.3-4.2 5.9-.9z"/>',
    coroa: '<path d="M4 18L3 7.5l5 4.3 4-7.3 4 7.3 5-4.3L20 18z"/><path d="M4 21h16"/>',
    banco: '<path d="M4 11h16M4 15h16M6 15v4.5M18 15v4.5M6 11V7M18 11V7"/>',
    cadeado: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    cadeado_aberto: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.8"/>',
    alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>',
    vibrar: '<rect x="7.5" y="3.5" width="9" height="17" rx="2"/><path d="M4 8.5v7M20 8.5v7M11 17.5h2"/>',
    ajustes: '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="14" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="19" cy="15" r="2"/>',
    grafico: '<path d="M4 4v16h16M7.5 15l4-4 3 3 5-6"/>',
    relogio: '<circle cx="12" cy="13.4" r="7.6"/><path d="M12 9.4v4.2l2.6 1.8M9.5 3h5"/>',
    filme: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 8l2.6-4.2h15L18 8M8.6 3.8L6 8M14.6 3.8L12 8"/>',
    musica: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    paleta: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 1.5-2.2-.6-1.2.2-2.3 1.5-2.3h2.1a3.4 3.4 0 0 0 3.4-3.5c0-5-3.8-9-8.5-9z"/><path d="M7.6 11h.01M10 7.6h.01M14.4 7.6h.01"/>',
    camera: '<path d="M4 8h3l1.8-2.5h6.4L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
    lapis: '<path d="M15.5 4.5l4 4L8.5 19.5 4 20l.5-4.5z"/><path d="M13.5 6.5l4 4"/>',
    fogo: '<path d="M12 3.2c3.4 3.6 6.3 6.6 6.3 10.3A6.3 6.3 0 0 1 12 20a6.3 6.3 0 0 1-6.3-6.5c0-2.4 1.3-4.3 2.8-5.6.3 2 1.3 3.3 2.6 3.9-.6-2.8-.1-5.6.9-8.6z"/>',
    gelo: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.6 4.6L12 7l2.4-2.4M9.6 19.4L12 17l2.4 2.4"/>',
    proibido: '<circle cx="12" cy="12" r="8.6"/><path d="M5.9 5.9l12.2 12.2"/>',
    desfazer: '<path d="M8.5 6.5L4.5 10.5l4 4"/><path d="M4.5 10.5H15a5 5 0 0 1 0 10h-4"/>',
    presente: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 6.5h19V9h-19zM12 6.5V20M12 6.5C10.5 3.2 7 3.6 7.4 5.5S12 6.5 12 6.5zM12 6.5c1.5-3.3 5-2.9 4.6-1S12 6.5 12 6.5"/>',
    festa: '<path d="M4 20l4.5-12 7.5 7.5z"/><path d="M13 6.5c1-1.4 2.6-2 4-1.6M16.5 9.8c1.6-.4 3.2.2 4 1.6M14.2 3.4h.01M20.4 6.4h.01M19 14.6h.01"/>',
    lampada: '<path d="M9 17.5h6M10 20.5h4M8.6 14.6A6 6 0 1 1 15.4 14.6c-.6.6-.9 1.5-.9 2.4V17.5h-5V17c0-.9-.3-1.8-.9-2.4z"/>',
    alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.4M12 17.2h.01"/>',
    dev: '<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M8 20.5h8M9.5 9l-2.5 2.5L9.5 14M14.5 9l2.5 2.5-2.5 2.5"/>',
    idoso: '<circle cx="12" cy="7" r="3.2"/><path d="M5.5 20.5c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/>',
    microfone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    novidades: '<path d="M4 5.5h16v11H8l-4 3.5z"/><path d="M12 8.5v3.4M12 14h.01"/>',
    infinito: '<path d="M12 12c-1.8-2.4-3.2-3.6-5-3.6a3.6 3.6 0 0 0 0 7.2c1.8 0 3.2-1.2 5-3.6zm0 0c1.8 2.4 3.2 3.6 5 3.6a3.6 3.6 0 0 0 0-7.2c-1.8 0-3.2 1.2-5 3.6z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    lua: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    tema: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5z" fill="currentColor"/>',
    letra: '<path d="M4 19L10 5h1.5l6 14M6.6 13.5h8.3"/><path d="M17 10.5c.8-.7 1.8-1 2.8-.7 1 .3 1.2 1.1 1.2 2V19M21 15.5c-1.4-.5-4.5-.6-4.5 1.6 0 1.4 1.4 2 2.6 1.6 1-.3 1.9-1.2 1.9-2.4"/>',
    ampulheta: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.4 4.5 5.6 4.5 8.5s-4.5 4.1-4.5 8.5M16.5 3.5c0 4.4-4.5 5.6-4.5 8.5s4.5 4.1 4.5 8.5"/>'
  };
  // emoji -> ícone
  const MAPA = {
    '⚽': 'bola', '🏆': 'trofeu', '⚡': 'raio', '🪙': 'moeda', '🧢': 'tecnico', '🎮': 'controle', '⚙️': 'engrenagem', '⚙': 'engrenagem',
    '📺': 'tv', '🎲': 'dado', '🛒': 'carrinho', '🏋️': 'halter', '🏋': 'halter', '👕': 'camisa', '🚑': 'medico', '🤝': 'empate', '😕': 'derrota',
    '📋': 'prancheta', '⇄': 'troca', '🔄': 'troca', '🔁': 'troca', '✕': 'fechar', '❌': 'fechar', '🏟️': 'estadio', '🏟': 'estadio',
    '🔊': 'som', '🔉': 'som', '🔇': 'mudo', '📴': 'mudo', '🗑️': 'lixeira', '🗑': 'lixeira', '➜': 'seta', '➡': 'seta', '⬅': 'voltar',
    '⏭': 'pular', '⏩': 'rapido', '🛠️': 'ferramenta', '🛠': 'ferramenta', '🗂️': 'colecao', '🗂': 'colecao', '🏁': 'bandeira', '⛳': 'bandeira',
    '🥅': 'gol', '⏸': 'pausa', '▶': 'play', '✔': 'ok', '✅': 'ok', '🕹️': 'joystick', '🕹': 'joystick', '💸': 'dinheiro', '💰': 'dinheiro',
    '📨': 'carta_email', '✨': 'brilho', '🃏': 'cartas', '📂': 'pasta', '🔑': 'chave', '🧃': 'energia', '🥤': 'energia', '🔋': 'energia',
    '⚔️': 'ataque', '⚔': 'ataque', '⚖️': 'balanca', '⚖': 'balanca', '🛡️': 'escudo', '🛡': 'escudo', '💾': 'salvar', '🧤': 'luva',
    '🥇': 'medalha', '📅': 'calendario', '🧠': 'tatica', '🏠': 'casa', '📰': 'jornal', '⭐': 'estrela', '👑': 'coroa', '🪑': 'banco',
    '🔒': 'cadeado', '🎯': 'alvo', '📳': 'vibrar', '🎛️': 'ajustes', '🎛': 'ajustes', '📊': 'grafico', '📈': 'grafico', '⏱️': 'relogio',
    '⏱': 'relogio', '🎬': 'filme', '🎵': 'musica', '🎨': 'paleta', '📷': 'camera', '✏️': 'lapis', '✏': 'lapis', '🔥': 'fogo', '🥶': 'gelo',
    '🚫': 'proibido', '↩️': 'desfazer', '↩': 'desfazer', '↺': 'desfazer', '🎁': 'presente', '🎉': 'festa', '💡': 'lampada', '⚠️': 'alerta',
    '⚠': 'alerta', '👨‍💻': 'dev', '👴': 'idoso', '😬': 'derrota', '⇅': 'troca', '🎙️': 'microfone', '🎙': 'microfone', '📣': 'novidades', '♾️': 'infinito', '⏳': 'ampulheta', '🌓': 'tema', '🔤': 'letra', '☀️': 'sol', '🌙': 'lua', '✋': 'mao', '🏃': 'atleta', '📏': 'regua', '👁️': 'olho', '👁': 'olho', '👤': 'perfil'
  };
  const chaves = Object.keys(MAPA).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp('(' + chaves.join('|') + ')\\uFE0F?', 'g');
  const TESTE = new RegExp('(' + chaves.join('|') + ')');
  // sprite com todos os ícones
  const sp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sp.setAttribute('width', '0'); sp.setAttribute('height', '0'); sp.setAttribute('aria-hidden', 'true'); sp.style.position = 'absolute';
  sp.innerHTML = Object.entries(I).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</symbol>`).join('');
  document.body.prepend(sp);
  window.icone = (n, cls) => `<svg class="ico ${cls || ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const PULA = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|CANVAS|svg|SVG|title)$/;
  function troca(node) {
    const t = node.nodeValue;
    if (!t || !TESTE.test(t)) return;
    const p = node.parentNode; if (!p || PULA.test(p.nodeName) || p.closest && p.closest('svg,select,#fps')) return;
    const frag = document.createDocumentFragment();
    let last = 0; RE.lastIndex = 0; let m;
    while ((m = RE.exec(t))) {
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      const s = document.createElement('span'); s.className = 'icw';
      s.innerHTML = window.icone(MAPA[m[1]]);
      frag.appendChild(s);
      last = RE.lastIndex;
    }
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag, node);
  }
  function varre(root) {
    if (!root) return;
    if (root.nodeType === 3) return troca(root);
    if (root.nodeType !== 1 || PULA.test(root.nodeName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), lst = [];
    let n; while ((n = w.nextNode())) if (TESTE.test(n.nodeValue)) lst.push(n);
    lst.forEach(troca);
  }
  window.iconizar = varre;
  varre(document.body);
  const fila = new Set(); let agendado = false;
  new MutationObserver(ms => {
    ms.forEach(m => { if (m.type === 'characterData') fila.add(m.target); else m.addedNodes.forEach(n => fila.add(n)) });
    if (!agendado) { agendado = true; queueMicrotask(() => { agendado = false; const l = [...fila]; fila.clear(); l.forEach(n => { if (n.isConnected) varre(n) }) }) }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
