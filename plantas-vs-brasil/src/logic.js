/* ============================================================
   Plantas versus Brasil — LÓGICA DO JOGO
   Regras, estado e ondas. Nada aqui toca em DOM, canvas ou som:
   tudo é testável com node:test.
   Registros: PLANTS (plantas), LEGENDS (lendas), CHAPTERS (capítulos
   com as fases descritas só por dados).
   ============================================================ */
(function (raiz) {
  'use strict';

  var COLUNAS = 9;
  var LINHAS = 5;
  var VEL_NORMAL = 0.2; // casas por segundo (~1 casa a cada 5 s)
  var X_ENTRADA = 9.4; // onde as lendas surgem (um pouco além da última casa)
  var X_CARRINHO = -0.55; // posição do carrinho de pamonha
  var X_ACIONA_CARRINHO = -0.25; // lenda que passa daqui aciona o carrinho
  var X_CASA = -0.9; // lenda que passa daqui sem carrinho invadiu a casa
  var INTERVALO_SOL_CEU = 10;
  var VALOR_SOL = 50;
  var VIDA_SOL = 10; // segundos que um solzinho fica no chão (pisca nos últimos 2)
  var PRIMEIRA_LENDA = 12; // segundos até a primeira lenda chegar
  var RESPIRO_ONDA1 = 2; // segundos entre uma lenda e a próxima na onda 1
  var CHAVE_PROGRESSO = 'plantas-vs-brasil:progresso';
  var VERSAO_PROGRESSO = 3;
  var TOTAL_FASES = 10;

  /* ================= PLANTAS ================= */
  var PLANTAS = {
    acai: {
      nome: 'Açaí Atirador', custo: 100, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20, atira: true,
      descricao: 'Atira caroço de açaí em quem vier pelo caminho. Sem granola, porque granola é para os fracos.'
    },
    ipe: {
      nome: 'Ipê-Amarelo', custo: 50, vida: 300, recarga: 7.5,
      primeiro: 7, intervalo: 24,
      descricao: 'Florido, bonito e trabalhador: faz solzinho de graça. É o único funcionário do jardim que não pede aumento.'
    },
    jaca: {
      nome: 'Jaca-Bomba', custo: 150, vida: 9999, semVida: true, recarga: 35,
      pavio: 1, dano: 1800, usoUnico: true,
      descricao: 'Cai do pé com tudo e explode numa área 3×3. Quem já levou uma jaca na cabeça sabe que não é brincadeira.'
    },
    boldo: {
      nome: 'Boldo', custo: 75, vida: 400, recarga: 15,
      intervalo: 5, cura: 50,
      descricao: 'Cura a rapaziada da ressaca: recupera as plantas em volta e deixa qualquer bêbado sóbrio. Amargo, mas funciona.'
    },
    inhame: {
      nome: 'Inhame', custo: 25, vida: 100, recarga: 30,
      arma: 15, dano: 1800,
      descricao: 'Fica enterradinho brotando por 15 s. Depois de armado, quem pisar nele leva um susto daqueles. Inhame é força!'
    },
    abobora: {
      nome: 'Abóbora Moranga', custo: 50, vida: 6000, recarga: 30,
      descricao: 'Não ataca ninguém: só fica parada segurando a lenda. Gorda, teimosa e resistente, que nem a vó no sofá.'
    },
    caju: {
      nome: 'Caju Repetidor', custo: 200, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20, rajada: 2, atira: true,
      descricao: 'Atira duas castanhas seguidas. A castanha do caju é o fruto de verdade; a parte suculenta é só o pedúnculo. Pois é!'
    },
    maracuja: {
      nome: 'Maracujá Calmante', custo: 175, vida: 300, recarga: 7.5,
      intervalo: 1.4, dano: 20, lento: 4, atira: true,
      descricao: 'Suas sementes deixam a lenda calminha e 50% mais lenta por 4 s. Suco de maracujá acalma até torcedor em final de campeonato.'
    },
    mandacaru: {
      nome: 'Mandacaru', custo: 100, vida: 9999, semVida: true, recarga: 7.5,
      dps: 20, chao: true,
      descricao: 'O cacto que floresce na seca do sertão. Fica no chão espetando o pé de quem passa. Ninguém consegue comer: só o Quibungo amassa.'
    },
    pimenta: {
      nome: 'Pimenta Malagueta', custo: 125, vida: 9999, semVida: true, recarga: 50,
      pavio: 1, dano: 1800, usoUnico: true,
      descricao: 'Uso único: arde o caminho inteiro de ponta a ponta. Quem já comeu uma malagueta escondida no acarajé entende.'
    }
  };
  // ---- plantas noturnas (Capítulo 2) ----
  PLANTAS.jabuticaba = {
    nome: 'Jabuticabinha', custo: 0, vida: 200, recarga: 7.5, noite: true,
    intervalo: 1.5, dano: 20, alcance: 3, atira: true,
    descricao: 'Atira jabuticaba de pertinho, só em quem chegar a 3 casas. Não cobra nada: trabalha de graça, igual o SamuLouco.'
  };
  PLANTAS.damaDaNoite = {
    nome: 'Dama-da-Noite', custo: 25, vida: 300, recarga: 7.5, noite: true,
    primeiro: 5, intervalo: 20, valor: 25, valorAberta: 50, desabrocha: 60,
    descricao: 'Flor que só abre de noite e perfuma a rua inteira. Faz solzinho pequeno (25); depois de 1 minuto desabrocha e faz solzinho de 50.'
  };
  PLANTAS.cabaca = {
    nome: 'Cabaça-Lamparina', custo: 50, vida: 6000, recarga: 30, noite: true,
    descricao: 'Cabaça furadinha com uma vela acesa dentro, igual lamparina de vó. Não ataca ninguém: só segura a lenda e ainda ilumina o quintal.'
  };
  // a Arruda antiga saiu do jogo: no lugar dela entrou a Arruda Siamesa (duas cabeças num pé só)
  PLANTAS.arrudaSiamesa = {
    nome: 'Arruda Siamesa', custo: 150, vida: 300, recarga: 7.5, noite: true,
    intervalo: 1.8, dano: 20, frente: 2, tras: 3, entreBaforadas: 0.18,
    descricao: 'Um pé de arruda com duas cabeças: a da frente solta 2 baforadas nas lendas que vêm vindo, e a de trás solta 3 em quem chegar por trás, como o Bicho-Papão. Cada baforada pega uma lenda.'
  };
  PLANTAS.gameleira = {
    nome: 'Gameleira-Broto', custo: 75, vida: 9999, semVida: true, recarga: 7.5, noite: true,
    abraco: 4, soNoToco: true,
    descricao: 'Só cresce em cima de toco seco. Como a gameleira de verdade, abraça a outra árvore com as raízes: em 4 s o toco some e a casa fica livre.'
  };
  PLANTAS.guarana = {
    nome: 'Guaraná Hipnótico', custo: 75, vida: 100, recarga: 30, noite: true,
    descricao: 'O fruto parece um olho, como na lenda do guaraná. Quem morder fica ligadão: vira para o outro lado e briga com as outras lendas. Não funciona em chefão. De dia ele dorme, mas funciona igual: a lenda morde e fica ligadona do mesmo jeito.'
  };
  PLANTAS.dormideira = {
    nome: 'Dormideira', custo: 25, vida: 200, recarga: 7.5, noite: true,
    intervalo: 1.5, dano: 20, atira: true, fecha: 2,
    descricao: 'Atira de longe e é baratinha. Quando uma lenda chega a 2 casas, fecha as folhas (como a de verdade quando a gente encosta) e para de atirar.'
  };
  PLANTAS.jambu = {
    nome: 'Jambu', custo: 125, vida: 9999, semVida: true, recarga: 50, noite: true,
    pavio: 1, paralisa: 4, lentoDepois: 6, usoUnico: true,
    descricao: 'Uso único: dá aquele tremor de jambu na boca de todo mundo. Todas as lendas da tela ficam paralisadas por 4 s e lentas por mais 6.'
  };
  PLANTAS.pequi = {
    nome: 'Pequi Espinhento', custo: 100, vida: 3750, recarga: 30, noite: true,
    espinho: 20,
    descricao: 'Muralha cheia de espinho, igual o caroço do pequi. Quem morde leva 20 de dano por mordida. Goiano sabe: pequi não se morde!'
  };
  // ---- plantas da beira do rio (Capítulo 3) ----
  // aquatica: só na água. soTerra: só na terra (nem em cima de vitória-régia).
  // As outras plantas de terra só entram no rio em cima de uma Vitória-régia.
  PLANTAS.vitoria = {
    nome: 'Vitória-régia', custo: 25, vida: 300, recarga: 7.5, aquatica: true, base: true,
    descricao: 'A folha redonda gigante dos rios da Amazônia, com a borda virada para cima. Aguenta até uma criança sentada! Aqui ela segura qualquer planta de terra no meio do rio.'
  };
  PLANTAS.aguape = {
    nome: 'Aguapé Agarrador', custo: 25, vida: 9999, semVida: true, recarga: 30, aquatica: true, usoUnico: true,
    descricao: 'Uso único: fica boiando de bobeira e, quando a primeira lenda chega, enrosca as raízes nela e puxa para o fundo. Com chefona não tem força.'
  };
  PLANTAS.taboa = {
    nome: 'Taboa', custo: 225, vida: 300, recarga: 7.5, aquatica: true,
    intervalo: 1.5, dano: 50, espinhos: 2, atira: true, guiado: true,
    descricao: 'Aquela espiga marrom de beira de lagoa que parece salsicha no palito. Solta 2 espinhos teleguiados que vão atrás da lenda mais perto, em qualquer caminho.'
  };
  PLANTAS.canaFacao = {
    nome: 'Cana-Facão', custo: 75, vida: 300, recarga: 7.5, soTerra: true, roca: 2,
    descricao: 'A folha da cana corta que nem facão (quem já cortou cana sabe). Enquanto está viva, roça o capim alto em volta dela e até 2 casas à frente, e deixa tudo à vista. Não ataca ninguém.'
  };
  PLANTAS.leque = {
    nome: 'Leque de Buriti', custo: 100, vida: 9999, semVida: true, recarga: 30, soTerra: true, usoUnico: true,
    pavio: 0.5, deita: 10, empurra: 1,
    descricao: 'Uso único: a folha do buriti abre igual leque e dá uma abanada na tela inteira. O capim deita por 10 s e todas as lendas voam uma casa para trás.'
  };
  PLANTAS.mandioca = {
    nome: 'Mandioca Raizuda', custo: 50, vida: 400, recarga: 20, soTerra: true, puxa: 200,
    descricao: 'As raízes ficam debaixo da terra, igual mandioca de verdade. Se o Minhocão passar por baixo, ela agarra e ele é obrigado a sair, levando 200 de dano.'
  };
  // ---- plantas da floresta (Capítulo 4) ----
  PLANTAS.samauma = {
    nome: 'Samaúma-Broto', custo: 50, vida: 9999, semVida: true, recarga: 7.5, soNoAsfalto: true, quebra: 4,
    descricao: 'Broto da samaúma, a rainha da floresta, que passa dos 60 metros e tem raízes que parecem paredes. Só nasce no asfalto: em 4 s as raízes racham tudo e a casa volta a ser de terra.'
  };
  PLANTAS.castanheira = {
    nome: 'Castanheira Catapulta', custo: 125, vida: 300, recarga: 7.5, atira: true, arco: true,
    intervalo: 2, dano: 60, voandoX: 2,
    descricao: 'O ouriço da castanha-do-pará é tão duro que só a cutia abre. Ela lança um ouriço em arco que passa por cima de muralha, escudo e chapéu. Mira primeiro em quem está voando, e nessas o ouriço dá dano em dobro.'
  };
  PLANTAS.seringueira = {
    nome: 'Seringueira', custo: 75, vida: 300, recarga: 20, gruda: LATEX_GRUDA, usos: LATEX_USOS,
    descricao: 'A árvore da borracha: o seringueiro corta a casca e sai látex. Ela pinga uma poça grudenta na casa da frente que prende cada lenda por 3 s, até grudar 3.'
  };
  PLANTAS.jatoba = {
    nome: 'Jatobá Blindado', custo: 125, vida: 10000, recarga: 30,
    descricao: 'A vagem do jatobá é tão dura que precisa de martelo. Muralha alta: segura a lenda e ninguém pula nem se teletransporta por cima dela.'
  };
  PLANTAS.pauBrasil = {
    nome: 'Pau-Brasil', custo: 250, vida: 300, recarga: 7.5, atira: true,
    intervalo: 2, dano: 60, atravessa: 2,
    descricao: 'A árvore que deu nome ao país, de madeira vermelha como brasa. Atira uma lasca pesada que atravessa até 2 lendas.'
  };
  // ---- plantas da Loja (compradas com moedinhas) ----
  PLANTAS.arrudaTurbinada = {
    nome: 'Arruda Siamesa Turbinada', custo: 125, vida: 300, recarga: 30, noite: true, loja: true, sobre: 'arrudaSiamesa',
    intervalo: 1.8, dano: 20, frente: 4, tras: 3, entreBaforadas: 0.1,
    descricao: 'Melhoria: só nasce em cima de uma Arruda Siamesa. A cabeça da frente virou soldado de capacete e solta 4 bolinhas por tiro, uma por cano. A de trás continua morrendo de medo, mas soltando as 3 dela.'
  };
  PLANTAS.cafezinho = {
    nome: 'Cafezinho', custo: 25, vida: 9999, semVida: true, recarga: 50, loja: true, usoUnico: true, acorda: true, pavio: 1,
    descricao: 'Uso único: vai em cima de uma planta da noite dormindo de dia e acorda ela na hora. Funciona igual ao cafezinho passado na hora da vó: ninguém resiste.'
  };
  PLANTAS.ipeSiames = {
    nome: 'Ipê Amarelo Siamês', custo: 75, vida: 300, recarga: 7.5, loja: true, primeiro: 7, intervalo: 24, sois: 2,
    descricao: 'Dois ipês num pé só, cada copa faz o seu solzinho: rende o dobro do Ipê comum. Trabalham em dupla e ainda dividem o cafezinho.'
  };
  PLANTAS.canhaoPequi = {
    nome: 'Canhão de Pequi', custo: 275, vida: 300, recarga: 50, loja: true, duasCasas: true, carga: 35, dano: 1800,
    voo: 1.2, espinhoDps: 20, espinhoDura: 6,
    descricao: 'Ocupa duas casas lado a lado. Quando carrega, toque nele e depois em qualquer lugar: lá vai um pequi gigante que explode numa área 3×3 e deixa espinhos no chão por alguns segundos. Recarrega devagar, que pequi desse tamanho não dá todo dia.'
  };
  PLANTAS.cogumeloSol = {
    nome: 'Cogumelo-do-Sol', custo: 175, vida: 9999, semVida: true, recarga: 50, loja: true, noite: true, acordado: true, usoUnico: true,
    pavio: 1, dano: 2000,
    descricao: 'Uso único: cogumelo de pavio curto que nem precisa de cafezinho para trabalhar de dia. Cresce, brilha que nem o sol nascendo e explode numa faixa de 5 caminhos de altura por 2 casas: a dele e a da frente.'
  };
  var ORDEM_LOJA = ['arrudaTurbinada', 'cafezinho', 'ipeSiames', 'canhaoPequi', 'cogumeloSol'];
  var MOEDA_VALOR = 50, MOEDA_CHANCE = 0.06, MOEDA_MAX = 3, MOEDAS_CARRINHO = 100, MOEDAS_PRESENTE_RIO = 1000;
  // itens da Loja: preço em moedinhas e onde liberam (cap/fase alcançada)
  var LOJA = [
    { id: 'arrudaTurbinada', planta: 'arrudaTurbinada', preco: 3500, cap: 2, fase: 6, onde: 'Libera na fase 2-5' },
    { id: 'cafezinho', planta: 'cafezinho', preco: 2500, cap: 3, fase: 1, onde: 'Libera na Beira do Rio' },
    { id: 'ipeSiames', planta: 'ipeSiames', preco: 4000, cap: 3, fase: 1, onde: 'Libera na Beira do Rio' },
    { id: 'canoa', planta: null, preco: 1000, cap: 3, fase: 1, onde: 'Libera na Beira do Rio',
      nome: 'Canoa de Pamonha', descricao: 'Uma canoa com o vendedor de pamonha em cada caminho do rio, em todas as fases. Funciona igual ao carrinho: desce o rio levando as lendas. Canoa que sobra vale 100 moedinhas.' },
    { id: 'canhaoPequi', planta: 'canhaoPequi', preco: 5500, cap: 3, fase: 5, onde: 'Libera na fase 3-5' },
    { id: 'cogumeloSol', planta: 'cogumeloSol', preco: 6250, cap: 4, fase: 1, onde: 'Libera na Floresta' }
  ];
  var ORDEM_PLANTAS = ['acai', 'ipe', 'inhame', 'jaca', 'boldo', 'abobora', 'caju', 'maracuja', 'mandacaru', 'pimenta'];
  var ORDEM_NOITE = ['jabuticaba', 'damaDaNoite', 'cabaca', 'arrudaSiamesa', 'gameleira', 'guarana', 'dormideira', 'jambu', 'pequi'];
  var ORDEM_RIO = ['vitoria', 'aguape', 'taboa', 'canaFacao', 'leque', 'mandioca'];
  var ATE_NOITE = ORDEM_PLANTAS.concat(ORDEM_NOITE);
  var ORDEM_FLORESTA = ['samauma', 'castanheira', 'seringueira', 'jatoba', 'pauBrasil'];
  var ATE_RIO = ATE_NOITE.concat(ORDEM_RIO);
  var TODAS_PLANTAS = ATE_RIO.concat(ORDEM_FLORESTA, ORDEM_LOJA);
  var EXPLOSIVAS = ['jaca', 'inhame', 'pimenta'];

  /* ================= LENDAS =================
     capitulo: em que capítulo a lenda aparece. As dos capítulos 2–4 ficam
     no registro (com modelo e comportamento), mas não entram no Capítulo 1. */
  var INIMIGOS = {
    curupira: { nome: 'Curupira', vida: 200, vel: VEL_NORMAL, capitulo: 1,
      descricao: 'Guardião das matas: tem cabelo de fogo e os pés virados para trás, para enganar caçador com pegadas ao contrário. Aqui ele só quer pisar na sua horta.' },
    saci: { nome: 'Saci', vida: 120, vel: VEL_NORMAL * 2, capitulo: 1,
      descricao: 'Moleque de uma perna só, gorro vermelho e cachimbo. Vive dentro de redemoinho e adora dar nó em crina de cavalo. Pula planta como quem pula amarelinha.' },
    portaBandeira: { nome: 'Porta-Bandeira', vida: 200, vel: VEL_NORMAL * 1.2, capitulo: 1,
      descricao: 'Na escola de samba, a porta-bandeira carrega o pavilhão e nunca deixa a bandeira encostar no chão. Aqui ela abre o desfile das ondas grandes.' },
    bebado: { nome: 'Bêbado', vida: 250, vel: VEL_NORMAL, capitulo: 1,
      descricao: 'Não é lenda do folclore, é lenda de boteco: todo bairro tem um. Anda em zigue-zague de caminho em caminho. Uma xícara de Boldo resolve.' },
    chibamba: { nome: 'Chibamba', vida: 200, folhas: 370, vel: VEL_NORMAL, velSemFolhas: VEL_NORMAL * 1.2, capitulo: 1,
      descricao: 'Assombração de Minas Gerais que anda coberta de folhas de bananeira, dançando e roncando feito porco. As folhas aguentam o tranco antes dele.' },
    papangu: { nome: 'Papangu', vida: 300, vel: VEL_NORMAL, capitulo: 1,
      descricao: 'Mascarado do Carnaval de Bezerros (PE). Ninguém sabe quem está debaixo da máscara! Só dá pra mirar nele de perto, mas explosão derruba a máscara.' },
    romaozinho: { nome: 'Romãozinho', vida: 200, vel: VEL_NORMAL * 1.3, capitulo: 1,
      descricao: 'Menino travesso das histórias do interior, condenado a vagar fazendo arte: quebra telha, joga pedra e some. Mira sempre na planta mais perto da casa.' },
    homemDoSaco: { nome: 'Homem do Saco', vida: 300, vel: VEL_NORMAL, capitulo: 1,
      descricao: 'O velho do saco que, segundo as avós, leva criança que não obedece. Aqui ele leva planta. Derrube antes que ele suma e a planta volta.' },
    et: { nome: 'ET de Varginha', vida: 250, vel: VEL_NORMAL * 1.1, capitulo: 1,
      descricao: 'Em 1996, gente de Varginha (MG) jurou ter visto uma criatura de pele marrom e olhos vermelhos. Ele desce de disco voador bem no meio do jardim.' },
    boiBumba: { nome: 'Boi-Bumbá', vida: 600, vel: VEL_NORMAL * 0.8, capitulo: 1,
      descricao: 'Festa do Norte e do Nordeste em que o boi morre e ressuscita ao som dos tambores. Aqui também: cai uma vez e levanta. Só explosão segura.' },
    quibungo: { nome: 'Quibungo', vida: 1500, vel: VEL_NORMAL * 0.5, capitulo: 1,
      descricao: 'Bicho-papão das histórias da Bahia, de origem africana, com uma bocarra nas costas. Vira de costas e engole planta inteira. Só ele amassa Mandacaru.' },
    saciRedemoinho: { nome: 'Saci do Redemoinho', vida: 4500, vel: VEL_NORMAL * 0.3, chefe: true, capitulo: 1,
      descricao: 'Dizem que todo redemoinho de poeira tem um Saci dentro. Este é o maior de todos: pula de caminho, troca as plantas de lugar e chama a molecada.' },
    // ---- Capítulo 2: Jardim de Noite ----
    corpoSeco: { nome: 'Corpo-Seco', vida: 200, vel: VEL_NORMAL, capitulo: 2,
      descricao: 'Diz a lenda que foi um homem tão ruim que nem a terra quis ficar com ele: secou e virou um tronco retorcido. De noite ele sai dos tocos secos.' },
    mula: { nome: 'Mula sem Cabeça', vida: 700, vel: VEL_NORMAL * 0.8, capitulo: 2,
      descricao: 'Segundo a lenda, é uma moça amaldiçoada que vira mula nas noites de quinta para sexta. Não tem cabeça, mas solta fogo pelo pescoço. A primeira planta leva um coice.' },
    bichoPapao: { nome: 'Bicho-Papão', vida: 150, vel: VEL_NORMAL * 0.8, mordida: 60, capitulo: 2, imuneTiro: true,
      descricao: 'Mora debaixo da cama. Aqui ele sai pertinho da casa e anda para a direita, pegando as plantas por trás. Tiro comum não alcança: só a cabeça de trás da Arruda Siamesa, explosão e Jambu. Antes de sair, a sombra dele aparece no caminho.' },
    pisadeira: { nome: 'Pisadeira', vida: 300, vel: VEL_NORMAL, capitulo: 2,
      descricao: 'Velha magra de unhas compridas que pisa no peito de quem dorme de barriga cheia. Pula nas plantas e elas pegam no sono. Não morde ninguém.' },
    cabraCabriola: { nome: 'Cabra-Cabriola', vida: 450, vel: VEL_NORMAL, capitulo: 2,
      descricao: 'Cabra monstruosa das histórias de assombração do Nordeste, que solta fogo pelas ventas. O fogo pega duas plantas de uma vez.' },
    labatut: { nome: 'Labatut', vida: 3000, vel: VEL_NORMAL * 0.4, capitulo: 2,
      descricao: 'Gigante do sertão do Ceará, com dentes de javali e um olho só no meio da testa. Cada pisão dele derruba uma planta na hora.' },
    boitata: { nome: 'Boitatá', vida: 300, vel: VEL_NORMAL * 1.5, capitulo: 2,
      descricao: 'Cobra de fogo que protege a mata contra quem põe fogo nela. Nome tupi: mboi (cobra) + tatá (fogo). A planta mordida fica queimando um tempão.' },
    lobisomem: { nome: 'Lobisomem', vida: 400, vel: VEL_NORMAL, capitulo: 2,
      descricao: 'Diz a lenda que o sétimo filho homem vira lobo em noite de lua cheia. Apanhando muito ele uiva, vira lobo de vez e sai correndo.' },
    cuca: { nome: 'Cuca', vida: 5000, vel: VEL_NORMAL * 0.4, chefe: true, capitulo: 2,
      descricao: 'A bruxa-jacaré das cantigas de ninar ("dorme neném que a Cuca vem pegar"). Joga poção de sono, chama os Corpos-Secos e canta para o jardim cochilar.' },
    // ---- Capítulo 3: Beira do Rio (onde: 'margem', 'rio' ou 'ambos') ----
    caboclo: { nome: 'Caboclo-d\'Água', vida: 200, vel: VEL_NORMAL, capitulo: 3, onde: 'ambos',
      descricao: 'Baixinho, peludo e esverdeado, mora no fundo do Rio São Francisco e vira canoa de quem não respeita o rio. Por isso o barqueiro pinta carranca na proa: pra espantar ele!' },
    cabecaCuia: { nome: 'Cabeça de Cuia', vida: 350, vel: VEL_NORMAL, capitulo: 3, onde: 'rio',
      descricao: 'Lenda de Teresina: o rapaz Crispim brigou com a mãe e ficou com a cabeça enorme, em forma de cuia, vagando no encontro dos rios Poti e Parnaíba. Mergulha de vez em quando e aí tiro não pega.' },
    iara: { nome: 'Iara', vida: 250, vel: VEL_NORMAL, capitulo: 3, onde: 'rio',
      descricao: 'A mãe-d\'água dos rios: metade moça, metade peixe. Seu canto encanta quem escuta. Aqui as plantas perto dela, no caminho dela e nos vizinhos, esquecem até de atirar.' },
    boto: { nome: 'Boto', vida: 300, chapeu: 300, vel: VEL_NORMAL, capitulo: 3, onde: 'rio',
      descricao: 'O boto cor-de-rosa da Amazônia que, nas festas juninas, vira moço bonito de terno branco e chapéu (pra esconder o furo na cabeça). Perdeu o chapéu, volta correndo pro rio.' },
    minhocao: { nome: 'Minhocão', vida: 600, vel: VEL_NORMAL * 0.7, capitulo: 3, onde: 'margem', imuneTiro: false,
      descricao: 'Minhoca gigante das histórias do Centro-Oeste, que derruba barranco de rio e faz a terra tremer. Anda por baixo da terra, onde tiro não chega, e sai na frente da primeira planta.' },
    barbaRuiva: { nome: 'Barba Ruiva', vida: 500, vel: VEL_NORMAL, capitulo: 3, onde: 'ambos',
      descricao: 'Lenda da Lagoa de Paranaguá, no Piauí: aparece criança de manhã, homem ao meio-dia e velho de barba ruiva à tarde. Aqui ele cresce na sua frente: criança corre, velho morde forte.' },
    cobraNorato: { nome: 'Cobra Norato', vida: 500, vel: VEL_NORMAL * 1.2, capitulo: 3, onde: 'rio',
      descricao: 'Honorato era um moço encantado em cobra grande, filho da Boiúna, nos rios do Pará. Passa nadando e dá uma rabada nas plantas dos caminhos do lado.' },
    ipupiara: { nome: 'Ipupiara', vida: 2000, vel: VEL_NORMAL * 0.4, capitulo: 3, onde: 'rio',
      descricao: 'O "homem-peixe" que os indígenas do litoral contavam aos primeiros portugueses, lá em 1564. Cheio de escama e barbatana, engole a vitória-régia inteira, com planta e tudo.' },
    boiuna: { nome: 'Boiúna', vida: 6000, vel: VEL_NORMAL * 0.3, chefe: true, capitulo: 3, onde: 'rio', duas: true,
      descricao: 'A Cobra Grande da Amazônia, mãe da Cobra Norato: tão grande que os olhos parecem faróis de barco. Ocupa o rio inteiro, engole vitória-régia, chama Caboclos e levanta onda.' },
    // ---- Capítulo 4: Floresta Amazônica (todas enfeitiçadas pelo Berrante do Coronel) ----
    caipora: { nome: 'Caipora', vida: 250, porco: 300, vel: VEL_NORMAL * 1.6, capitulo: 4,
      descricao: 'Protetora dos bichos da mata, que anda montada num porco-do-mato e faz o caçador se perder. Enfeitiçada, vinha correndo para cima das plantas; quando o porco cansa, ele foge e ela segue a pé.' },
    peDeGarrafa: { nome: 'Pé de Garrafa', vida: 400, vel: VEL_NORMAL, capitulo: 4,
      descricao: 'Bicho peludo das matas de Goiás e do Pará, com um pé só que deixa pegada redonda de fundo de garrafa. O grito dele assusta qualquer um; aqui as plantas da frente param 2 s.' },
    matinta: { nome: 'Matinta Perera', vida: 250, vel: VEL_NORMAL, capitulo: 4, voa: true,
      descricao: 'A velha do Norte que vira pássaro e assobia de madrugada ("fiiiit!") até alguém prometer tabaco. Voa por cima das plantas: tiro reto não pega. Só Castanheira, explosão, Leque e Jambu.' },
    anhanga: { nome: 'Anhangá', vida: 350, vel: VEL_NORMAL, capitulo: 4,
      descricao: 'Veado branco de olhos de fogo, protetor da caça: quem caça bicho filhote leva um susto dele. Some e reaparece 2 casas à frente, mas não passa por cima do Jatobá Blindado.' },
    fulozinha: { nome: 'Comadre Fulozinha', vida: 300, vel: VEL_NORMAL, capitulo: 4,
      descricao: 'Menina dos cabelos compridos que cuida da mata de Pernambuco e dá nó em rabo de cavalo. Gosta de mingau e de assobiar. Enrola a primeira planta em cipó por 4 s.' },
    curupiraAnciao: { nome: 'Curupira Ancião', vida: 600, vel: VEL_NORMAL * 0.8, capitulo: 4,
      descricao: 'O avô de todos os Curupiras, de barba de fogo e pés virados para trás. Confunde quem atira no caminho dele (metade dos tiros vai para o lado) e chama os netos.' },
    mapinguari: { nome: 'Mapinguari Gigante', vida: 4000, vel: VEL_NORMAL * 0.4, capitulo: 4, miniChefe: true,
      descricao: 'Gigante peludo da Amazônia com um olho só e a boca na barriga. Dizem que o fedor dele derruba gente. Virou guarda-costas do Coronel: esmaga planta e ruge.' },
    coronel: { nome: 'Coronel Asfalto', vida: 9000, vel: 0, chefe: true, capitulo: 4, tres: true,
      descricao: 'Candidato a Prefeito do Brasil Inteiro. Propostas: asfalto. Plano B: mais asfalto. Enfeitiçou as lendas com o Berrante Hipnótico e veio de Rolo-Compressor.' }
  };
  var ORDEM_LENDAS = ['curupira', 'saci', 'portaBandeira', 'bebado', 'chibamba', 'papangu', 'romaozinho',
    'homemDoSaco', 'et', 'boiBumba', 'quibungo', 'saciRedemoinho'];
  var ORDEM_LENDAS2 = ['corpoSeco', 'mula', 'bichoPapao', 'boitata', 'pisadeira', 'lobisomem', 'cabraCabriola', 'labatut', 'cuca'];
  var ORDEM_LENDAS3 = ['caboclo', 'cabecaCuia', 'iara', 'boto', 'minhocao', 'barbaRuiva', 'cobraNorato', 'ipupiara', 'boiuna'];
  var ORDEM_LENDAS4 = ['caipora', 'peDeGarrafa', 'matinta', 'anhanga', 'fulozinha', 'curupiraAnciao', 'mapinguari', 'coronel'];
  // as lendas da floresta só atacavam por causa do feitiço: na verdade cuidam da natureza
  ORDEM_LENDAS4.forEach(function (x) {
    if (x === 'coronel') return;
    var ela = x === 'caipora' || x === 'matinta' || x === 'fulozinha';
    INIMIGOS[x].descricao += x === 'caipora' ? ' Na verdade, é protetora da natureza.'
      : ' Atacava as plantas ' + (ela ? 'enfeitiçada' : 'enfeitiçado') + ' pelo Berrante, mas na verdade é ' + (ela ? 'protetora' : 'protetor') + ' da natureza.';
  });
  var LENDAS_FUTURAS = [];
  // chefão ou mini-chefão: fica fora da contagem de lendas da fase e tem barra de vida no topo
  function ehChefe(tipo) { var d = INIMIGOS[tipo]; return !!(d && (d.chefe || d.miniChefe)); }

  var DANO_MORDIDA = 100; // por segundo
  var INTERVALO_BEBADO = 4;
  var FATOR_SOBRIO = 0.6;
  var DURACAO_PULO = 0.9;
  var VEL_PROJETIL = 6;
  var VEL_CARRINHO = 7;
  var FOGO_BOITATA = 3, DANO_FOGO = 30;
  var IARA_CANTA = 3, IARA_DESCANSA = 4;
  var VEL_LOBO = VEL_NORMAL * 1.8;
  var VEL_FUGA_SACO = VEL_NORMAL * 2;
  var GOLPE_MAPINGUARI = 400, INTERVALO_GOLPE = 2;
  var CUCA_CALDEIRAO = 8, CUCA_SONO = 5, CUCA_CHAMADO = 15, VEL_CUCA_FURIOSA = VEL_NORMAL * 0.6;
  var VOO_CALDEIRAO = 0.8;
  // novas do Capítulo 1
  var PAPANGU_ALCANCE = 4; // casas
  var ROMAO_DISTANCIA = 3, ROMAO_INTERVALO = 2, ROMAO_DANO = 30, ROMAO_PEDRAS = 6, VOO_PEDRA = 0.9;
  var ET_SOMBRA = 2;
  var BOI_CAIDO = 3;
  var QUIBUNGO_VIRA = 2, QUIBUNGO_MASTIGA = 4, QUIBUNGO_MORDIDA = 400, QUIBUNGO_INTERVALO = 2;
  var CHEFE_PULO = 18, CHEFE_REDEMOINHO = 14, CHEFE_CHAMADO = 15, CHEFE_FURIOSO = 10;
  // novas do Capítulo 2
  var COICE_MULA = 200;
  var PAPAO_SOMBRA = 3; // aviso: a sombra aparece 3 s antes
  var PAPAO_INTERVALO = 15; // mínimo entre um Bicho-Papão e outro
  var PRIMEIRA_LENDA_NOITE = 20;
  var SOL_INICIAL_NOITE = 150;
  var PISA_INTERVALO = 5, PISA_SONO = 6, PISA_DURACAO = 0.6;
  var LABATUT_INTERVALO = 3, LABATUT_GOLPE_FORTE = 1000;
  var CUCA_CANTIGA = 25, CUCA_COCHILO = 3;
  var MORDIDA_SEG = 1; // uma "mordida" a cada segundo comendo
  // novas do Capítulo 3
  var LINHAS_RIO = 6, AGUA_RIO = [false, false, true, true, false, false];
  var CAPIM_COL = 5, CAPIM_VOLTA = 10;
  var CUIA_CICLO = 8, CUIA_MERGULHO = 2; // 6 s na tona, 2 s mergulhado
  var BOTO_SALTA = 7.5; // na coluna 7
  var MINHOCAO_TREMOR = 100;
  var BARBA_ADULTO = 10, BARBA_VELHO = 20;
  var BARBA = [{ vel: 1.5, mordida: 60 }, { vel: 1, mordida: 100 }, { vel: 0.6, mordida: 150 }];
  var NORATO_CHICOTE = 100;
  var IPUPIARA_MASTIGA = 3;
  var BOIUNA_ENGOLE = 12, BOIUNA_CHAMA = 15, BOIUNA_ONDA = 20, BOIUNA_DANO_ONDA = 150, BOIUNA_FURIA = 0.7;
  var CANOA_DANO_CHEFE = 1500;
  var CHEIA_AVISO = 5, CHEIA_DURA = 30, CHEIA_COLS = [4, 8], CHEIA_LINHAS = [1, 4];
  var PRIMEIRA_LENDA_RIO = 14;
  var MANDIOCA_RAIZ = 2; // as raízes da Mandioca alcançam 2 casas à frente
  // ---- Capítulo 4: Floresta Amazônica ----
  var COPA = 0.6; // a copa fechada: o céu solta solzinho com 60% da frequência
  var ASFALTO_VEL = 1.2, CHUVA_VEL = 0.8, DISCURSO_VEL = 1.5;
  var CHUVA_AVISO = 2, CHUVA_DURA = 15;
  var ROLO_OBRA_AVISO = 3, ROLO_OBRA_INTERVALO = 34, ROLO_OBRA_PRIMEIRO = 22, ROLO_OBRA_CASAS = 2;
  var PRIMEIRA_LENDA_FLORESTA = 14;
  var LATEX_GRUDA = 3, LATEX_USOS = 3, LATEX_PINGA = 1, LATEX_DE_NOVO = 12;
  var GARRAFA_GRITO = 8, SUSTO = 2;
  var ANHANGA_SALTO = 6, ANHANGA_CASAS = 2;
  var FULOZINHA_CIPO = 4;
  var ANCIAO_DESVIO = 0.5, ANCIAO_CHAMA = 15;
  var MAPINGUARI_RUGIDO = 12;
  var CORONEL_ATAQUE = 8, CORONEL_FURIOSO = 5, CORONEL_AVISO = 2, CORONEL_AVISO_ROLO = 3, CORONEL_PRIMEIRO = 24; // o primeiro ataque espera a horta começar
  var SANTINHO = 4, SANTINHO_PLANTAS = 4, CARRO_DE_SOM = 3, DISCURSO = 5, ASFALTO_QUENTE = 3;
  var ROLO_JATOBA = 2000, JAMBU_CORONEL = 2;
  var CORONEL_X = 7, CORONEL_LINHA = 1; // ocupa as colunas 7–8 dos caminhos 1, 2 e 3
  var ATAQUES_CORONEL = ['santinhos', 'carroDeSom', 'roloFrente', 'asfaltoQuente', 'discurso'];

  /* ================= FASES (só dados) ================= */
  function rngFixo(semente) {
    var s = semente | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var PESOS = {
    curupira: 4, saci: 2, portaBandeira: 0.8, bebado: 2, chibamba: 2, papangu: 1.6, romaozinho: 1.4,
    homemDoSaco: 1.2, et: 1.2, boiBumba: 1, quibungo: 0.6,
    mula: 1, boitata: 2, iara: 1.5, lobisomem: 1.5, mapinguari: 0.7,
    corpoSeco: 4, bichoPapao: 1.2, pisadeira: 1.4, cabraCabriola: 1.2, labatut: 0.5,
    caboclo: 4, cabecaCuia: 1.6, boto: 1.4, minhocao: 1.1, barbaRuiva: 1.3, cobraNorato: 1.1, ipupiara: 0.5,
    caipora: 1.5, peDeGarrafa: 1.3, matinta: 1.2, anhanga: 1.3, fulozinha: 1.3, curupiraAnciao: 0.6
  };

  /*
   * Monta as ondas de uma fase a partir de poucos números.
   *  onda1: quantas lendas vêm uma de cada vez no começo
   *  total: lendas da fase (sem o chefão)
   *  grandes: tamanhos das ondas grandes ([final] ou [meio, final])
   *  gap: [intervalo inicial, intervalo final] entre os grupos depois da onda 1
   *  porta: quantos Porta-Bandeiras abrem cada onda grande
   *  limites: máximo de cada tipo; chefe: tipo do chefão (entra depois da 1ª onda grande)
   * Resultado: { onda1: [tipos], ondas: [{ t, inimigos, grande, final, chefe }] }
   * Os tempos das ondas contam a partir do fim da onda 1.
   */
  function montarOndas(cfg) {
    var rnd = rngFixo(cfg.semente || 7);
    var contagem = {};
    function pegar(tipo) { contagem[tipo] = (contagem[tipo] || 0) + 1; return tipo; }
    // na noite os limites valem também nas ondas grandes (no dia fica como era, para não mudar as fases)
    function noLimite(tipo) { return !!cfg.foraOnda1 && cfg.limites && cfg.limites[tipo] != null && (contagem[tipo] || 0) >= cfg.limites[tipo]; }
    function sortear(excluir) {
      for (var tentativa = 0; tentativa < 60; tentativa++) {
        var soma = 0, i;
        for (i = 0; i < cfg.pool.length; i++) soma += PESOS[cfg.pool[i]];
        var r = rnd() * soma;
        for (i = 0; i < cfg.pool.length; i++) { r -= PESOS[cfg.pool[i]]; if (r <= 0) break; }
        var tipo = cfg.pool[Math.min(i, cfg.pool.length - 1)];
        if ((cfg.limites && cfg.limites[tipo] != null && (contagem[tipo] || 0) >= cfg.limites[tipo]) || (excluir && excluir.indexOf(tipo) >= 0)) continue;
        return pegar(tipo);
      }
      return pegar(cfg.pool[0]);
    }
    var novas = (cfg.novas || []).filter(function (n) { return n !== 'portaBandeira' && !ehChefe(n); });
    // lendas que nunca vêm na onda 1 (o Bicho-Papão)
    var fora1 = cfg.foraOnda1 || [];
    var novas1 = novas.filter(function (n) { return fora1.indexOf(n) < 0; });

    // onda 1: básicas e, por último, as lendas novas, uma de cada vez
    var onda1 = [];
    var nNovas = Math.min(novas1.length, cfg.onda1 - 1);
    var basicas = cfg.onda1 - nNovas;
    var basica = cfg.basica || 'curupira';
    for (var b = 0; b < basicas; b++) onda1.push(pegar(cfg.todas && b > 0 ? sortear(fora1) : basica)); // (conta dobrado como na 1.x: mantém as ondas do dia iguais)
    for (var nv = 0; nv < nNovas; nv++) onda1.push(pegar(novas1[nv]));

    var nGrandes = 0, k;
    for (k = 0; k < cfg.grandes.length; k++) nGrandes += cfg.grandes[k];
    var restantes = cfg.total - cfg.onda1 - nGrandes;
    var grupos = [], idx = 0;
    while (restantes > 0) {
      var tam = 1;
      if (idx >= 3 && idx % 2 === 1) tam = 2;
      if (cfg.total > 22 && idx >= 6 && idx % 3 === 0) tam = 3;
      tam = Math.min(tam, restantes);
      grupos.push(tam);
      restantes -= tam;
      idx++;
    }
    var ondas = [];
    var t = cfg.inicio != null ? cfg.inicio : 6;
    var meio = cfg.grandes.length > 1 ? Math.ceil(grupos.length / 2) : -1;
    var gIni = cfg.gap[0], gFim = cfg.gap[1];
    for (var g = 0; g < grupos.length; g++) {
      var frac = grupos.length > 1 ? g / (grupos.length - 1) : 1;
      if (g === meio) {
        t += gIni * 0.8;
        ondas.push(grande(cfg.grandes[0], false));
        if (cfg.chefe) { t += 5; ondas.push({ t: r1(t), inimigos: [cfg.chefe], final: false, chefe: true }); }
        t += gIni * 1.2;
      } else if (g > 0) {
        t += gIni + (gFim - gIni) * frac;
      }
      var membros = [];
      for (var m = 0; m < grupos[g]; m++) membros.push(sortear());
      ondas.push({ t: r1(t), inimigos: membros, final: false });
    }
    t += cfg.pausaFinal || gFim * 2.5;
    ondas.push(grande(cfg.grandes[cfg.grandes.length - 1], true));
    return { onda1: onda1, ondas: ondas };

    function r1(x) { return Math.round(x * 10) / 10; }
    function grande(tamanho, final) {
      var membros = [];
      for (var p = 0; p < (cfg.porta || 0); p++) membros.push(pegar('portaBandeira'));
      if (final && cfg.todas) {
        // "todas juntas": quem ainda não apareceu entra na onda final
        for (var f = 0; f < cfg.pool.length; f++) if (!contagem[cfg.pool[f]] && !noLimite(cfg.pool[f])) membros.push(pegar(cfg.pool[f]));
      }
      for (var i = membros.length; i < tamanho; i++) {
        var nova = novas[i - (cfg.porta || 0)];
        membros.push(nova && i - (cfg.porta || 0) < novas.length && !noLimite(nova) ? pegar(nova) : sortear());
      }
      return { t: r1(t), inimigos: membros, final: final, grande: true };
    }
  }

  var POOL_CAP1 = ['curupira', 'saci', 'portaBandeira', 'bebado', 'chibamba', 'papangu', 'romaozinho', 'homemDoSaco', 'et', 'boiBumba', 'quibungo'];

  // Ajustes de equilíbrio por fase (conferidos pelo robô em tools/balance.mjs):
  // total de lendas, intervalos entre grupos e multiplicador de vida das lendas.
  var AJUSTE = {
    1: { total: 6, gap: [9, 6], vida: 1 },
    2: { total: 12, gap: [9, 5.5], vida: 1 },
    3: { total: 18, gap: [9, 5], vida: 1 },
    4: { total: 20, gap: [9, 4.5], vida: 1.6, grandes: 2.5 },
    5: { total: 22, gap: [7.65, 3.82], vida: 1.6, grandes: 2.5 },
    6: { total: 24, gap: [4.95, 2.31], vida: 2, grandes: 1.5 },
    7: { total: 26, gap: [9, 4.2], vida: 2, grandes: 2.5 },
    8: { total: 28, gap: [7.65, 3.4], vida: 1.4, grandes: 2.5 },
    9: { total: 32, gap: [6.3, 2.8], vida: 1.4, grandes: 1.5 },
    10: { total: 35, gap: [9, 4], vida: 1.8, grandes: 1 }
  };

  var DEF_FASES = [
    { numero: 1, nome: 'O Quintal', caminhos: 1, novas: ['curupira'], entregues: [], premio: 'ipe',
      pool: ['curupira'], grandes: [2], onda1: 3, porta: 0 },
    { numero: 2, nome: 'A Horta', caminhos: 3, novas: ['saci', 'portaBandeira'], entregues: ['inhame'], premio: 'jaca',
      pool: ['curupira', 'saci'], grandes: [4], onda1: 3, porta: 1 },
    { numero: 3, nome: 'O Boteco da Esquina', caminhos: 3, novas: ['bebado', 'chibamba'], entregues: ['boldo', 'abobora'], premio: 'caju',
      pool: ['curupira', 'saci', 'bebado', 'chibamba'], grandes: [6], onda1: 3, porta: 1 },
    { numero: 4, nome: 'Carnaval no Quintal', caminhos: 5, novas: ['papangu'], entregues: [], premio: 'maracuja',
      pool: ['curupira', 'saci', 'bebado', 'chibamba', 'papangu'], grandes: [7], onda1: 4, porta: 1, limites: { papangu: 5 } },
    { numero: 5, nome: 'A Telha Quebrada', caminhos: 5, novas: ['romaozinho'], entregues: [], premio: 'mandacaru',
      pool: ['curupira', 'saci', 'bebado', 'chibamba', 'papangu', 'romaozinho'], grandes: [7], onda1: 4, porta: 1, limites: { romaozinho: 5 } },
    { numero: 6, nome: 'Contato Imediato', caminhos: 5, novas: ['homemDoSaco', 'et'], entregues: [], premio: 'pimenta', esteira: 'boliche',
      pool: ['curupira', 'saci', 'bebado', 'chibamba', 'papangu', 'romaozinho', 'homemDoSaco', 'et'], grandes: [8], onda1: 4, porta: 1 },
    { numero: 7, nome: 'Festa do Boi', caminhos: 5, novas: ['boiBumba'], entregues: [], premio: 'espaco', esteira: 'plantas',
      pool: ['curupira', 'saci', 'bebado', 'chibamba', 'papangu', 'romaozinho', 'homemDoSaco', 'et', 'boiBumba'], grandes: [8], onda1: 4, porta: 1, limites: { boiBumba: 4 } },
    { numero: 8, nome: 'A Boca nas Costas', caminhos: 5, novas: ['quibungo'], entregues: [], premio: 'prata',
      pool: POOL_CAP1, grandes: [6, 8], onda1: 4, porta: 1, limites: { quibungo: 3, boiBumba: 3 } },
    { numero: 9, nome: 'Sol de Meio-Dia', caminhos: 5, novas: [], entregues: [], premio: 'placa', intervaloSol: 5,
      pool: POOL_CAP1, grandes: [10, 12], onda1: 4, porta: 2, todas: true, limites: { quibungo: 3, boiBumba: 3 } },
    { numero: 10, nome: 'O Grande Redemoinho', caminhos: 5, novas: ['saciRedemoinho'], entregues: [], premio: 'trofeu', chefe: 'saciRedemoinho',
      pool: POOL_CAP1, grandes: [8, 10], onda1: 4, porta: 1, todas: true, limites: { quibungo: 3, boiBumba: 3 } }
  ];
  var CAMINHOS = { 1: [false, false, true, false, false], 3: [false, true, true, true, false], 5: [true, true, true, true, true] };

  // Capítulo 2: os 5 caminhos desde a fase 1, sem sol do céu e com tocos secos a partir da fase 3
  var POOL_CAP2 = ['corpoSeco', 'mula', 'bichoPapao', 'boitata', 'pisadeira', 'lobisomem', 'cabraCabriola', 'labatut'];
  // noite (2.2): menos lendas, primeira só aos 20 s e intervalo de ~12 s caindo até ~5 s depois da onda 1
  var AJUSTE2 = {
    1: { total: 8, gap: [12, 5], vida: 1 },
    2: { total: 10, gap: [12, 5], vida: 1 },
    3: { total: 14, gap: [12, 5], vida: 1 },
    4: { total: 16, gap: [12,5], vida: 1.6 },
    5: { total: 18, gap: [9,3.5], vida: 2.5 },
    6: { total: 20, gap: [12,5], vida: 1.75 },
    7: { total: 22, gap: [12,5], vida: 1.7 },
    8: { total: 24, gap: [12, 5], vida: 1 },
    9: { total: 28, gap: [12,4], vida: 1.4 },
    10: { total: 30, gap: [12,5], vida: 1.05 }
  };
  var DEF_FASES2 = [
    { cap: 2, numero: 1, nome: 'Boa Noite, Vizinho', novas: ['corpoSeco'], entregues: ['jabuticaba', 'damaDaNoite'], premio: 'cabaca',
      pool: ['corpoSeco'], grandes: [3], onda1: 3 },
    { cap: 2, numero: 2, nome: 'Quinta pra Sexta', novas: ['mula'], entregues: [], premio: 'arrudaSiamesa',
      pool: ['corpoSeco', 'mula'], grandes: [4], onda1: 3, limites: { mula: 4 } },
    { cap: 2, numero: 3, nome: 'Debaixo da Cama', novas: ['bichoPapao'], entregues: ['gameleira'], premio: 'guarana', tocos: [3, 4],
      pool: ['corpoSeco', 'mula', 'bichoPapao'], grandes: [5], onda1: 3, limites: { bichoPapao: 2, mula: 4 }, papao: [1, 2] },
    { cap: 2, numero: 4, nome: 'Fogo na Mata', novas: ['boitata'], entregues: [], premio: 'dormideira', tocos: [3, 5],
      pool: ['corpoSeco', 'mula', 'bichoPapao', 'boitata'], grandes: [6], onda1: 4, limites: { bichoPapao: 3 }, papao: [1, 3] },
    { cap: 2, numero: 5, nome: 'Barriga Cheia', novas: ['pisadeira'], entregues: [], premio: 'jambu', tocos: [4, 5],
      pool: ['corpoSeco', 'mula', 'bichoPapao', 'boitata', 'pisadeira'], grandes: [7], onda1: 4, limites: { bichoPapao: 3, pisadeira: 5 }, papao: [1, 3] },
    { cap: 2, numero: 6, nome: 'Lua Cheia', novas: ['lobisomem'], entregues: [], premio: 'espaco2', tocos: [4, 6],
      pool: ['corpoSeco', 'mula', 'bichoPapao', 'boitata', 'pisadeira', 'lobisomem'], grandes: [7], onda1: 4, limites: { bichoPapao: 3 }, papao: [1, 3] },
    { cap: 2, numero: 7, nome: 'Fogo pelas Ventas', novas: ['cabraCabriola'], entregues: [], premio: 'pequi', tocos: [4, 6],
      pool: ['corpoSeco', 'mula', 'bichoPapao', 'boitata', 'pisadeira', 'lobisomem', 'cabraCabriola'], grandes: [8], onda1: 4, limites: { bichoPapao: 3, cabraCabriola: 5 }, papao: [1, 3] },
    { cap: 2, numero: 8, nome: 'O Gigante do Sertão', novas: ['labatut'], entregues: [], premio: 'prataNoite', tocos: [4, 6],
      pool: POOL_CAP2, grandes: [6, 8], onda1: 4, limites: { labatut: 3, bichoPapao: 3 }, papao: [1, 3] },
    { cap: 2, numero: 9, nome: 'Meia-Noite', novas: [], entregues: [], premio: 'placaCuca', tocos: [5, 6],
      pool: POOL_CAP2, grandes: [10, 12], onda1: 4, todas: true, limites: { labatut: 3, bichoPapao: 4 }, papao: [2, 4] },
    { cap: 2, numero: 10, nome: 'Dorme, Neném', novas: ['cuca'], entregues: [], premio: 'trofeuNoite', chefe: 'cuca', tocos: [5, 6],
      pool: POOL_CAP2, grandes: [8, 10], onda1: 4, todas: true, limites: { labatut: 3, bichoPapao: 4 }, papao: [2, 4] }
  ];

  // Capítulo 3: Beira do Rio — 6 caminhos (2 e 3 são rio), de dia, capim alto a partir da fase 4
  var POOL_CAP3 = ['caboclo', 'cabecaCuia', 'iara', 'boto', 'minhocao', 'barbaRuiva', 'cobraNorato', 'ipupiara'];
  var AJUSTE3 = {
    1: { total: 10, gap: [10, 6], vida: 1 },
    2: { total: 12, gap: [10, 5.5], vida: 1 },
    3: { total: 16, gap: [10, 5], vida: 1 },
    4: { total: 18, gap: [8, 3.5], vida: 2.6 },
    5: { total: 20, gap: [8, 3.5], vida: 3.2 },
    6: { total: 22, gap: [8, 3.5], vida: 3 },
    7: { total: 24, gap: [8, 3.5], vida: 2.6 },
    8: { total: 26, gap: [8, 3.5], vida: 3.2 },
    9: { total: 30, gap: [8, 3], vida: 3.2 },
    10: { total: 32, gap: [9, 4], vida: 1 }
  };
  var DEF_FASES3 = [
    { cap: 3, numero: 1, nome: 'Casinha no Barranco', novas: ['caboclo'], entregues: ['vitoria'], premio: 'aguape',
      pool: ['caboclo'], grandes: [3], onda1: 3 },
    { cap: 3, numero: 2, nome: 'Encontro dos Rios', novas: ['cabecaCuia'], entregues: [], premio: 'taboa',
      pool: ['caboclo', 'cabecaCuia'], grandes: [4], onda1: 3, limites: { cabecaCuia: 5 } },
    { cap: 3, numero: 3, nome: 'Canto da Iara', novas: ['iara'], entregues: [], premio: 'canaFacao',
      pool: ['caboclo', 'cabecaCuia', 'iara'], grandes: [5], onda1: 3, limites: { iara: 4 } },
    { cap: 3, numero: 4, nome: 'Festa no Arraial do Rio', novas: ['boto'], entregues: [], premio: 'leque', capim: true,
      pool: ['caboclo', 'cabecaCuia', 'iara', 'boto'], grandes: [6], onda1: 4, limites: { iara: 3, boto: 5 } },
    { cap: 3, numero: 5, nome: 'Terra Tremendo', novas: ['minhocao'], entregues: [], premio: 'mandioca', capim: true,
      pool: ['caboclo', 'cabecaCuia', 'iara', 'boto', 'minhocao'], grandes: [7], onda1: 4, limites: { iara: 3, minhocao: 4 } },
    { cap: 3, numero: 6, nome: 'Lagoa de Paranaguá', novas: ['barbaRuiva'], entregues: [], premio: 'espaco3', capim: true,
      pool: ['caboclo', 'cabecaCuia', 'iara', 'boto', 'minhocao', 'barbaRuiva'], grandes: [7], onda1: 4, limites: { iara: 3, minhocao: 4, barbaRuiva: 5 } },
    { cap: 3, numero: 7, nome: 'Rabada no Rio', novas: ['cobraNorato'], entregues: [], premio: 'bronzeRio', capim: true,
      pool: ['caboclo', 'cabecaCuia', 'iara', 'boto', 'minhocao', 'barbaRuiva', 'cobraNorato'], grandes: [8], onda1: 4, limites: { iara: 3, minhocao: 4, cobraNorato: 4 } },
    { cap: 3, numero: 8, nome: 'O Homem-Peixe', novas: ['ipupiara'], entregues: [], premio: 'prataRio', capim: true,
      pool: POOL_CAP3, grandes: [6, 8], onda1: 4, limites: { iara: 3, minhocao: 4, cobraNorato: 4, ipupiara: 3 } },
    { cap: 3, numero: 9, nome: 'Cheia do Rio', novas: [], entregues: [], premio: 'placaBoiuna', capim: true, cheia: [45, 125],
      pool: POOL_CAP3, grandes: [10, 12], onda1: 4, todas: true, limites: { iara: 4, minhocao: 4, cobraNorato: 4, ipupiara: 3 } },
    { cap: 3, numero: 10, nome: 'A Cobra Grande', novas: ['boiuna'], entregues: [], premio: 'trofeuRio', chefe: 'boiuna', capim: true,
      pool: POOL_CAP3, grandes: [8, 10], onda1: 4, todas: true, limites: { iara: 4, minhocao: 4, cobraNorato: 4, ipupiara: 3 } }
  ];

  // Capítulo 4: Floresta Amazônica — 5 caminhos, de dia com a copa fechada, asfalto do Coronel desde a fase 1,
  // chuva e Rolo de obra a partir da fase 6
  var POOL_CAP4 = ['curupira', 'caipora', 'peDeGarrafa', 'matinta', 'anhanga', 'fulozinha', 'curupiraAnciao'];
  var AJUSTE4 = {
    1: { total: 12, gap: [10, 6], vida: 1 },
    2: { total: 14, gap: [10, 5.5], vida: 1 },
    3: { total: 16, gap: [10, 5], vida: 1 },
    4: { total: 18, gap: [7, 3], vida: 2.6 },
    5: { total: 20, gap: [9, 4], vida: 2.2 },
    6: { total: 22, gap: [8, 3.5], vida: 2.4 },
    7: { total: 24, gap: [8, 3.5], vida: 2.1 },
    8: { total: 26, gap: [8, 3.5], vida: 2.4 },
    9: { total: 30, gap: [7, 3], vida: 2.4 },
    10: { total: 30, gap: [13, 6.5], vida: 0.7 }
  };
  var DEF_FASES4 = [
    { cap: 4, numero: 1, nome: 'Chão Preto', novas: ['curupira'], entregues: ['samauma'], premio: 'castanheira', asfalto: [3, 3],
      pool: ['curupira'], grandes: [3], onda1: 3 },
    { cap: 4, numero: 2, nome: 'Montada no Porco', novas: ['caipora'], entregues: [], premio: 'seringueira', asfalto: [3, 4],
      pool: ['curupira', 'caipora'], grandes: [4], onda1: 3, limites: { caipora: 6 } },
    { cap: 4, numero: 3, nome: 'Pegada de Garrafa', novas: ['peDeGarrafa'], entregues: [], premio: 'jatoba', asfalto: [3, 5],
      pool: ['curupira', 'caipora', 'peDeGarrafa'], grandes: [5], onda1: 3, limites: { peDeGarrafa: 5 } },
    { cap: 4, numero: 4, nome: 'Assobio na Mata', novas: ['matinta'], entregues: [], premio: 'pauBrasil', asfalto: [4, 5],
      pool: ['curupira', 'caipora', 'peDeGarrafa', 'matinta'], grandes: [6], onda1: 4, limites: { matinta: 5, peDeGarrafa: 4 } },
    { cap: 4, numero: 5, nome: 'Olhos de Fogo', novas: ['anhanga'], entregues: [], premio: 'espaco4', asfalto: [4, 6],
      pool: ['curupira', 'caipora', 'peDeGarrafa', 'matinta', 'anhanga'], grandes: [7], onda1: 4, limites: { matinta: 4, anhanga: 5 } },
    { cap: 4, numero: 6, nome: 'Cipó Enrolado', novas: ['fulozinha'], entregues: [], premio: 'bronzeFloresta', asfalto: [4, 6], chuva: [40, 110], rolo: 1,
      pool: ['curupira', 'caipora', 'peDeGarrafa', 'matinta', 'anhanga', 'fulozinha'], grandes: [7], onda1: 4, limites: { matinta: 4, anhanga: 4, fulozinha: 5 } },
    { cap: 4, numero: 7, nome: 'Barba de Fogo', novas: ['curupiraAnciao'], entregues: [], premio: 'placaFloresta', asfalto: [5, 6], chuva: [40, 115], rolo: 1,
      pool: POOL_CAP4, grandes: [8], onda1: 4, limites: { matinta: 4, anhanga: 4, curupiraAnciao: 3 } },
    { cap: 4, numero: 8, nome: 'O Guarda-Costas', novas: ['mapinguari'], entregues: [], premio: 'prataFloresta', chefe: 'mapinguari', asfalto: [5, 6], chuva: [45, 120], rolo: 1,
      pool: POOL_CAP4, grandes: [6, 8], onda1: 4, limites: { matinta: 4, anhanga: 4, curupiraAnciao: 3 } },
    { cap: 4, numero: 9, nome: 'Tempestade Amazônica', novas: [], entregues: [], premio: 'mapaCoronel', asfalto: [6, 7], chuva: [30, 85, 140], rolo: 2,
      pool: POOL_CAP4, grandes: [10, 12], onda1: 4, todas: true, limites: { matinta: 5, anhanga: 5, curupiraAnciao: 3 } },
    { cap: 4, numero: 10, nome: 'O Coronel Asfalto', novas: ['coronel'], entregues: [], premio: 'trofeuFloresta', chefeInicio: 'coronel', asfalto: [5, 6], chuva: [50, 130], rolo: 1,
      pool: POOL_CAP4, grandes: [6, 8], onda1: 3, todas: true, limites: { matinta: 3, anhanga: 3, curupiraAnciao: 2 } }
  ];

  // 3.9: três fases sorteadas em cada capítulo ficaram difíceis (mais lendas, chegando mais rápido e mais fortes)
  var FASES_DIFICEIS = { 1: [8, 9, 10], 2: [3, 5, 6], 3: [2, 5, 7], 4: [3, 4, 6] };
  var DIFICIL = { total: 1.35, gap: 0.8, vida: 1.25 };
  function faseDificil(numero, cap) { return (FASES_DIFICEIS[cap || 1] || []).indexOf(numero) >= 0; }
  function montarFase(d) {
    var cap = d.cap || 1;
    var aj = (cap === 4 ? AJUSTE4 : cap === 3 ? AJUSTE3 : cap === 2 ? AJUSTE2 : AJUSTE)[d.numero];
    var dificil = faseDificil(d.numero, cap);
    if (dificil) {
      // na Beira do Rio as lendas já são fortes: lá a vida não aumenta e o ritmo aperta menos
      var dd = cap === 3 ? { total: 1.2, gap: 1, vida: 1 } : DIFICIL;
      aj = { total: Math.round(aj.total * dd.total), gap: [aj.gap[0] * dd.gap, aj.gap[1] * dd.gap], vida: aj.vida * dd.vida, grandes: aj.grandes };
    }
    // aj.grandes aumenta as ondas grandes sem tirar lendas dos grupos normais
    var grandes = d.grandes.map(function (g) { return Math.round(g * (aj.grandes || 1)); });
    var extra = 0;
    for (var i = 0; i < grandes.length; i++) extra += grandes[i] - d.grandes[i];
    var o = montarOndas({
      total: aj.total + extra, onda1: d.onda1, pool: d.pool, novas: d.novas, gap: aj.gap, grandes: grandes,
      porta: d.porta, todas: d.todas, limites: d.limites, chefe: d.chefe, semente: d.numero * 7 + 3 + (cap - 1) * 1000,
      basica: cap === 3 ? 'caboclo' : cap === 2 ? 'corpoSeco' : 'curupira', foraOnda1: cap === 2 ? ['bichoPapao'] : cap >= 3 ? [] : null
    });
    if (d.papao) ajustarPapoes(o, d.papao[1]);
    return {
      capitulo: cap, numero: d.numero, nome: d.nome, dificil: dificil,
      linhas: cap === 3 ? [true, true, true, true, true, true] : (cap === 2 || cap === 4) ? CAMINHOS[5].slice() : CAMINHOS[d.caminhos].slice(),
      agua: cap === 3 ? AGUA_RIO.slice() : null, capim: !!d.capim, cheia: d.cheia || null,
      solInicial: cap >= 2 ? SOL_INICIAL_NOITE : (d.numero === 1 ? 150 : 50),
      primeiraLenda: cap === 4 ? PRIMEIRA_LENDA_FLORESTA : cap === 3 ? PRIMEIRA_LENDA_RIO : cap === 2 ? PRIMEIRA_LENDA_NOITE : PRIMEIRA_LENDA,
      papaoVivos: d.papao ? d.papao[0] : 0, papaoTotal: d.papao ? d.papao[1] : 0,
      entregues: d.entregues, premio: d.premio, novas: d.novas,
      chefe: d.chefe || d.chefeInicio || null, chefeInicio: d.chefeInicio || null,
      intervaloSol: d.intervaloSol || (cap === 4 ? INTERVALO_SOL_CEU / COPA : INTERVALO_SOL_CEU), vidaMult: d.esteira === 'boliche' ? 1 : aj.vida,
      asfalto: d.asfalto || null, chuva: d.chuva || null, rolo: d.rolo || 0,
      semSolDoCeu: cap === 2, tocos: d.tocos || null, noite: cap === 2,
      esteira: d.esteira || null, onda1: o.onda1, ondas: o.ondas
    };
  }
  // deixa exatamente `alvo` Bichos-Papões na fase, espalhados pelas ondas depois da onda 1
  // (troca Corpos-Secos por Papões, ou o contrário)
  function ajustarPapoes(o, alvo) {
    var vagas = [], papoes = [];
    for (var i = 0; i < o.ondas.length; i++) {
      if (o.ondas[i].chefe) continue;
      for (var j = 0; j < o.ondas[i].inimigos.length; j++) {
        var tp = o.ondas[i].inimigos[j];
        if (tp === 'bichoPapao') papoes.push([i, j]);
        else if (tp === 'corpoSeco') vagas.push([i, j]);
      }
    }
    while (papoes.length > alvo) { var x = papoes.pop(); o.ondas[x[0]].inimigos[x[1]] = 'corpoSeco'; }
    var faltam = alvo - papoes.length;
    for (var k = 0; k < faltam && vagas.length; k++) {
      // espalhado: pega vagas em pontos iguais da lista
      var idx = Math.min(vagas.length - 1, Math.floor((k + 0.5) * vagas.length / faltam));
      var v = vagas.splice(idx, 1)[0];
      o.ondas[v[0]].inimigos[v[1]] = 'bichoPapao';
    }
  }
  var FASES = DEF_FASES.map(montarFase);
  var FASES2 = DEF_FASES2.map(montarFase);
  var FASES3 = DEF_FASES3.map(montarFase);
  var FASES4 = DEF_FASES4.map(montarFase);
  // refaz as fases depois de mexer em AJUSTE/AJUSTE2 (usado pelo robô de equilíbrio)
  function recalcularFases() {
    for (var i = 0; i < DEF_FASES.length; i++) FASES[i] = montarFase(DEF_FASES[i]);
    for (var j = 0; j < DEF_FASES2.length; j++) FASES2[j] = montarFase(DEF_FASES2[j]);
    for (var k = 0; k < DEF_FASES3.length; k++) FASES3[k] = montarFase(DEF_FASES3[k]);
    for (var m = 0; m < DEF_FASES4.length; m++) FASES4[m] = montarFase(DEF_FASES4[m]);
  }
  function listaFases(cap) { return cap === 4 ? FASES4 : cap === 3 ? FASES3 : cap === 2 ? FASES2 : FASES; }
  function faseDe(numero, cap) { return listaFases(cap || 1)[numero - 1] || null; }

  var PREMIOS = {
    espaco: { nome: '+1 Espaço de Semente', descricao: 'Agora cabem 7 plantas no time! O SamuLouco achou mais um bolso na bermuda.' },
    prata: { nome: 'Troféu de Prata', descricao: 'Prata da casa! Você segurou até o Quibungo, aquele da boca nas costas.' },
    placa: { nome: 'Placa "Cuidado com o Saci"', descricao: 'Pendure no portão. Não adianta muito, porque o Saci não sabe ler, mas fica bonito.' },
    trofeu: { nome: 'Troféu de Ouro do Capítulo 1', descricao: 'Você salvou o Jardim de Dia, até do Saci do Redemoinho! O Modo Arraial e o Jardim de Noite foram liberados.' },
    espaco2: { nome: '+1 Espaço de Semente', descricao: 'Agora cabem 8 plantas no time! O SamuLouco costurou mais um bolso no pijama.' },
    prataNoite: { nome: 'Troféu de Prata da Noite', descricao: 'Prata ao luar! Você aguentou até o Labatut, aquele gigante de um olho só.' },
    placaCuca: { nome: 'Placa "Cuidado com a Cuca"', descricao: 'Pendure na janela do quarto. Ela não lê, mas pelo menos você avisou.' },
    trofeuNoite: { nome: 'Troféu de Ouro do Capítulo 2', descricao: 'Você venceu a Cuca e salvou o Jardim de Noite! O Capítulo 3, Beira do Rio, vem aí.' },
    espaco3: { nome: '+1 Espaço de Semente', descricao: 'Agora cabem 9 plantas no time! O SamuLouco achou um bolso na boia de pneu.' },
    bronzeRio: { nome: 'Troféu de Bronze do Rio', descricao: 'Bronze molhado! Você aguentou a rabada da Cobra Norato.' },
    prataRio: { nome: 'Troféu de Prata do Rio', descricao: 'Prata de beira de rio! Nem o Ipupiara engoliu sua vitória.' },
    placaBoiuna: { nome: 'Placa "Cuidado com a Boiúna"', descricao: 'Pendure no trapiche. A Boiúna não lê, mas os pescadores agradecem.' },
    trofeuRio: { nome: 'Troféu de Ouro do Capítulo 3', descricao: 'Você venceu a Boiúna e salvou a Beira do Rio! O Capítulo 4, Floresta Amazônica, vem aí.' },
    espaco4: { nome: '+1 Espaço de Semente', descricao: 'Agora cabem 10 plantas no time! O SamuLouco achou um bolso na mochila de trilha.' },
    bronzeFloresta: { nome: 'Troféu de Bronze da Floresta', descricao: 'Bronze com cheiro de terra molhada! Nem o cipó da Comadre Fulozinha segurou você.' },
    placaFloresta: { nome: 'Placa "Proibido Cimentar"', descricao: 'Pregue na árvore mais alta da mata. O Coronel não lê placa, mas o Rolo dele empaca.' },
    prataFloresta: { nome: 'Troféu de Prata da Floresta', descricao: 'Prata no meio da mata! Você derrubou o guarda-costas do Coronel.' },
    mapaCoronel: { nome: 'Mapa do Esconderijo do Coronel', descricao: 'Um X vermelho no meio da floresta: "Comitê de Campanha (e depósito de asfalto)". Agora a gente sabe onde ele está!' },
    trofeuFloresta: { nome: 'Troféu de Ouro "Defensor do Brasil Inteiro"', descricao: 'Você venceu o Coronel Asfalto e salvou a floresta, o rio, a noite e o quintal. O Brasil inteiro agradece!' }
  };

  /* ================= CAPÍTULOS ================= */
  var CAPITULOS = [
    { id: 1, nome: 'Jardim de Dia', cenario: 'dia', bloqueado: false, regras: {}, fases: FASES },
    // o Capítulo 2 abre ao vencer a fase 10 do Capítulo 1 (veja capituloLiberado)
    { id: 2, nome: 'Jardim de Noite', cenario: 'noite', bloqueado: false, precisa: 1, regras: { semSolDoCeu: true, tocos: true }, fases: FASES2 },
    // o Capítulo 3 abre ao vencer a fase 10 do Capítulo 2
    { id: 3, nome: 'Beira do Rio', cenario: 'rio', bloqueado: false, precisa: 2, regras: { caminhosDeAgua: [2, 3], capim: 4, linhas: 6 }, fases: FASES3 },
    // o Capítulo 4 abre ao vencer a fase 10 do Capítulo 3 (é o capítulo final)
    { id: 4, nome: 'Floresta Amazônica', cenario: 'floresta', bloqueado: false, precisa: 3, regras: { asfalto: true, copa: COPA, chuva: 6 }, fases: FASES4 }
  ];

  /* ---------- aleatório determinístico (mulberry32) ---------- */
  function aleatorio(estado) {
    estado.semente = (estado.semente + 0x6D2B79F5) | 0;
    var t = estado.semente;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function escolher(estado, lista) {
    return lista[Math.floor(aleatorio(estado) * lista.length)];
  }

  function contaNaoChefe(lista) {
    var n = 0;
    for (var j = 0; j < lista.length; j++) if (!ehChefe(lista[j])) n++;
    return n;
  }
  function totalInimigos(fase) {
    var n = contaNaoChefe(fase.onda1 || []);
    for (var i = 0; i < fase.ondas.length; i++) n += contaNaoChefe(fase.ondas[i].inimigos);
    return n;
  }

  function lendasDaFase(numero, cap) {
    var f = faseDe(numero, cap), vistos = {};
    var todas = (f.onda1 || []).slice();
    for (var i = 0; i < f.ondas.length; i++) todas = todas.concat(f.ondas[i].inimigos);
    for (var j = 0; j < todas.length; j++) vistos[todas[j]] = true;
    if (vistos.saciRedemoinho) vistos.saci = true; // o chefão chama Sacis
    if (vistos.cuca || f.tocos) vistos.corpoSeco = true; // a Cuca chama e os tocos soltam Corpos-Secos
    if (vistos.boiuna) vistos.caboclo = true; // a Boiúna chama Caboclos
    if (vistos.curupiraAnciao) vistos.curupira = true; // o Ancião chama os netos
    if (f.chefeInicio) vistos[f.chefeInicio] = true;
    var ordem = f.capitulo === 4 ? ['curupira'].concat(ORDEM_LENDAS4) : f.capitulo === 3 ? ORDEM_LENDAS3 : f.capitulo === 2 ? ORDEM_LENDAS2 : ORDEM_LENDAS;
    return ordem.filter(function (x) { return vistos[x]; });
  }
  // Lendas paradas na rua durante a abertura: uma de cada tipo da fase (até 8),
  // completando com repetidas das mais comuns. Elas não entram na partida.
  function lendasDaRua(numero, cap) {
    var tipos = lendasDaFase(numero, cap);
    var f = faseDe(numero, cap);
    if (tipos.length > 8) {
      // prioridade: chefe, lendas novas, depois as outras
      var prio = tipos.filter(function (t) { return t === f.chefe; })
        .concat(tipos.filter(function (t) { return t !== f.chefe && f.novas.indexOf(t) >= 0; }))
        .concat(tipos.filter(function (t) { return t !== f.chefe && f.novas.indexOf(t) < 0; }));
      tipos = prio.slice(0, 8);
    }
    var r = tipos.slice();
    var conta = {};
    var todas = (f.onda1 || []).slice();
    for (var i = 0; i < f.ondas.length; i++) todas = todas.concat(f.ondas[i].inimigos);
    for (var j = 0; j < todas.length; j++) conta[todas[j]] = (conta[todas[j]] || 0) + 1;
    var comuns = tipos.filter(function (t) { return !ehChefe(t); }).sort(function (a, b) { return (conta[b] || 0) - (conta[a] || 0); });
    for (var k = 0; r.length < 8 && comuns.length && k < 8; k++) r.push(comuns[k % comuns.length]);
    return r;
  }

  // Posições das lendas paradas na rua (tela de sementes), em coordenadas da rua (x de 0 a 520, y = pé).
  // Grade fixa que não deixa ninguém encostar: 3 + 2 + 3 vagas, com pelo menos uma largura de
  // personagem entre as vizinhas. A caixa da lenda em destaque inclui o espaço da etiqueta "NOVA"
  // em cima da cabeça, então a etiqueta também nunca cobre ninguém.
  // Uma de cada tipo em destaque (na frente); as repetidas vão para as vagas de trás, menores.
  var VAGAS_RUA = [
    [90, 594], [250, 594], [410, 594], // frente
    [170, 458], [330, 458], // meio
    [90, 322], [250, 322], [410, 322] // fundo
  ];
  var CAIXA_DESTAQUE = [66, 135], CAIXA_REPETIDA = [50, 82], ETIQUETA_RUA = 26;
  function posicoesDaRua(numero, cap, tiposDados) {
    var tipos = tiposDados || lendasDaRua(numero, cap);
    var unicos = [], repetidas = [];
    for (var i = 0; i < tipos.length; i++) (unicos.indexOf(tipos[i]) < 0 ? unicos : repetidas).push(tipos[i]);
    var r = [];
    for (var v = 0; v < VAGAS_RUA.length; v++) {
      var destaque = v < unicos.length;
      var tipo = destaque ? unicos[v] : repetidas[v - unicos.length];
      if (!tipo) break;
      var cx = destaque ? CAIXA_DESTAQUE : CAIXA_REPETIDA;
      var pe = VAGAS_RUA[v];
      r.push({ tipo: tipo, destaque: destaque, peX: pe[0], peY: pe[1], x: pe[0] - cx[0] / 2, y: pe[1] - cx[1], w: cx[0], h: cx[1], corpo: cx[1] - (destaque ? ETIQUETA_RUA : 0) });
    }
    // de trás para a frente: quem está mais embaixo é desenhado por último
    r.sort(function (a, b) { return a.peY - b.peY || a.peX - b.peX; });
    return r;
  }

  // tipos que saíram do jogo e o que entra no lugar (saves antigos)
  var TIPOS_ANTIGOS = { arruda: 'arrudaSiamesa' };

  function linhasAtivasLista(estado) {
    var r = [];
    for (var i = 0; i < estado.linhas.length; i++) if (estado.linhas[i]) r.push(i);
    return r;
  }

  /* ---------- sementes liberadas e escolha ---------- */
  var MAX_SEMENTES = 6; // tamanho do time no começo
  var MAX_SEMENTES_PREMIO = 7; // depois do prêmio da fase 7 e no Modo Arraial
  var MAX_SEMENTES_NOITE = 8; // depois do prêmio da fase 6 do Capítulo 2
  var MAX_SEMENTES_RIO = 9; // depois do prêmio da fase 6 do Capítulo 3
  var MAX_SEMENTES_FLORESTA = 10; // depois do prêmio da fase 5 do Capítulo 4
  var FASE_ESCOLHA = 4; // a escolha de sementes começa na fase 4 (no Capítulo 2, em todas)

  // plantas que o jogador tem ao começar a fase n pela primeira vez
  function plantasNaFase(n, cap) {
    if (cap === 4) {
      // no Capítulo 4 ele já tem todas as plantas dos outros capítulos, mais as da floresta ganhas até aqui
      var r4 = ATE_RIO.slice();
      for (var k4 = 0; k4 < FASES4.length && k4 < n; k4++) {
        var f4 = FASES4[k4];
        for (var q4 = 0; q4 < f4.entregues.length; q4++) if (r4.indexOf(f4.entregues[q4]) < 0) r4.push(f4.entregues[q4]);
        if (k4 < n - 1 && PLANTAS[f4.premio] && r4.indexOf(f4.premio) < 0) r4.push(f4.premio);
      }
      return TODAS_PLANTAS.filter(function (x) { return r4.indexOf(x) >= 0; });
    }
    if (cap === 3) {
      // no Capítulo 3 ele já tem todas as do dia e da noite, mais as do rio ganhas até aqui
      var r3 = ATE_NOITE.slice();
      for (var k3 = 0; k3 < FASES3.length && k3 < n; k3++) {
        var f3 = FASES3[k3];
        for (var q3 = 0; q3 < f3.entregues.length; q3++) if (r3.indexOf(f3.entregues[q3]) < 0) r3.push(f3.entregues[q3]);
        if (k3 < n - 1 && PLANTAS[f3.premio] && r3.indexOf(f3.premio) < 0) r3.push(f3.premio);
      }
      return TODAS_PLANTAS.filter(function (x) { return r3.indexOf(x) >= 0; });
    }
    if (cap === 2) {
      // no Capítulo 2 ele já tem todas as do dia, mais as noturnas ganhas até aqui
      var rn = ORDEM_PLANTAS.slice();
      for (var k = 0; k < FASES2.length && k < n; k++) {
        var f2 = FASES2[k];
        for (var q = 0; q < f2.entregues.length; q++) if (rn.indexOf(f2.entregues[q]) < 0) rn.push(f2.entregues[q]);
        if (k < n - 1 && PLANTAS[f2.premio] && rn.indexOf(f2.premio) < 0) rn.push(f2.premio);
      }
      return ATE_NOITE.filter(function (x) { return rn.indexOf(x) >= 0; });
    }
    var r = ['acai'];
    for (var i = 0; i < FASES.length && i < n; i++) {
      var f = FASES[i];
      for (var e = 0; e < f.entregues.length; e++) if (r.indexOf(f.entregues[e]) < 0) r.push(f.entregues[e]);
      if (i < n - 1 && PLANTAS[f.premio] && r.indexOf(f.premio) < 0) r.push(f.premio);
    }
    return ORDEM_PLANTAS.filter(function (p) { return r.indexOf(p) >= 0; });
  }

  // progresso de um capítulo ({ liberadas, completo })
  function progCap(progresso, cap) {
    if (!progresso) return { liberadas: 1, completo: false };
    if (cap >= 2) return (progresso.capitulos && progresso.capitulos[cap]) || { liberadas: 1, completo: false };
    return { liberadas: progresso.liberadas, completo: !!progresso.completo };
  }
  function plantasDisponiveis(progresso, cap) {
    var base = plantasDisponiveisBase(progresso, cap);
    var compradas = plantasCompradas(progresso);
    for (var i = 0; i < compradas.length; i++) if (base.indexOf(compradas[i]) < 0) base.push(compradas[i]);
    return base;
  }
  // todas as plantas que o jogador já liberou, em qualquer capítulo (as do capítulo atual primeiro),
  // mais as compradas na Loja: valem em qualquer fase que tenha escolha de sementes
  function plantasLiberadas(progresso, cap) {
    var r = plantasDisponiveisBase(progresso, cap || 1);
    for (var c = 1; c <= CAPITULOS.length; c++) {
      if (c === (cap || 1) || !capituloLiberado(progresso, c)) continue;
      var b = plantasDisponiveisBase(progresso, c);
      for (var i = 0; i < b.length; i++) if (r.indexOf(b[i]) < 0) r.push(b[i]);
    }
    var compradas = plantasCompradas(progresso);
    for (var j = 0; j < compradas.length; j++) if (r.indexOf(compradas[j]) < 0) r.push(compradas[j]);
    return r;
  }
  function plantasCompradas(progresso) {
    var r = [];
    if (!progresso || !progresso.compras) return r;
    for (var i = 0; i < ORDEM_LOJA.length; i++) if (progresso.compras.indexOf(ORDEM_LOJA[i]) >= 0) r.push(ORDEM_LOJA[i]);
    return r;
  }
  function plantasDisponiveisBase(progresso, cap) {
    var pc = progCap(progresso, cap || 1);
    if (cap === 2) return pc.completo ? ATE_NOITE.slice() : plantasNaFase(Math.min(TOTAL_FASES, pc.liberadas), 2);
    if (cap === 3) return pc.completo ? ATE_RIO.slice() : plantasNaFase(Math.min(TOTAL_FASES, pc.liberadas), 3);
    if (cap === 4) return pc.completo ? TODAS_PLANTAS.slice() : plantasNaFase(Math.min(TOTAL_FASES, pc.liberadas), 4);
    if (pc.completo) return ORDEM_PLANTAS.slice();
    return plantasNaFase(Math.min(TOTAL_FASES, pc.liberadas));
  }

  function ganhouEspaco(progresso) {
    return !!progresso && (progresso.completo || progresso.liberadas > 7);
  }
  function ganhouEspacoNoite(progresso) {
    var pc = progCap(progresso, 2);
    return pc.completo || pc.liberadas > 6;
  }
  function ganhouEspacoRio(progresso) {
    var pc = progCap(progresso, 3);
    return pc.completo || pc.liberadas > 6;
  }
  function ganhouEspacoFloresta(progresso) {
    var pc = progCap(progresso, 4);
    return pc.completo || pc.liberadas > 5;
  }
  function limiteSementes(progresso, modo, cap) {
    if (modo === 'arraial') return MAX_SEMENTES_PREMIO;
    if (cap === 4) return ganhouEspacoFloresta(progresso) ? MAX_SEMENTES_FLORESTA : MAX_SEMENTES_RIO;
    if (cap === 3) return ganhouEspacoRio(progresso) ? MAX_SEMENTES_RIO : MAX_SEMENTES_NOITE;
    if (cap === 2) return ganhouEspacoNoite(progresso) ? MAX_SEMENTES_NOITE : MAX_SEMENTES_PREMIO;
    return ganhouEspaco(progresso) ? MAX_SEMENTES_PREMIO : MAX_SEMENTES;
  }

  // A escolha de sementes aparece a partir da fase 4 (no Capítulo 2 e no Arraial, sempre).
  // Antes disso a fase começa direto com as plantas que o jogador tem.
  function temEscolha(numero, progresso, cap) {
    if (numero === 'arraial' || cap >= 2) return true;
    return numero >= FASE_ESCOLHA && numero <= TOTAL_FASES;
  }
  // time usado quando não há escolha
  function timeAutomatico(numero, progresso, cap) {
    if (numero === 'arraial') return ORDEM_PLANTAS.slice(0, MAX_SEMENTES_PREMIO);
    var prog = progresso || progressoPadrao();
    if (cap === 2) {
      // padrão da noite: as noturnas primeiro; do dia, só a Jaca-Bomba (as outras dormem)
      var disp = plantasNaFase(numero, 2);
      var noite = disp.filter(function (x) { return PLANTAS[x].noite; });
      var dia = disp.filter(function (x) { return x === 'jaca'; });
      return noite.concat(dia).slice(0, limiteSementes(prog, 'fase', 2));
    }
    if (cap === 3) {
      // padrão do rio: as do rio primeiro, depois as do dia (as da noite dormem; o Jambu não)
      var disp3 = plantasNaFase(numero, 3);
      var rio = disp3.filter(function (x) { return ORDEM_RIO.indexOf(x) >= 0; });
      var dia3 = ['ipe', 'acai', 'caju', 'jaca', 'abobora', 'maracuja', 'pimenta', 'boldo', 'inhame', 'mandacaru'].filter(function (x) { return disp3.indexOf(x) >= 0; });
      return rio.concat(dia3).slice(0, limiteSementes(prog, 'fase', 3));
    }
    if (cap === 4) {
      // padrão da floresta: as da floresta primeiro, depois as do dia que mais ajudam (as da noite dormem)
      var disp4 = plantasNaFase(numero, 4);
      var mata = disp4.filter(function (x) { return ORDEM_FLORESTA.indexOf(x) >= 0; });
      var dia4 = ['ipe', 'acai', 'caju', 'jaca', 'abobora', 'leque', 'maracuja', 'pimenta', 'boldo', 'inhame', 'mandacaru'].filter(function (x) { return disp4.indexOf(x) >= 0; });
      return mata.concat(dia4).slice(0, limiteSementes(prog, 'fase', 4));
    }
    if (numero < FASE_ESCOLHA) return plantasNaFase(numero);
    return plantasDisponiveis(prog).slice(0, limiteSementes(prog, 'fase'));
  }

  function validarEscolha(progresso, lista, modo, cap) {
    if (!lista || !lista.length) return { ok: false, motivo: 'escolha pelo menos uma planta' };
    var lim = limiteSementes(progresso, modo, cap);
    if (lista.length > lim) return { ok: false, motivo: 'no máximo ' + lim + ' plantas' };
    var disp = plantasLiberadas(progresso, modo === 'arraial' ? 1 : cap);
    for (var i = 0; i < lista.length; i++) {
      if (disp.indexOf(lista[i]) < 0) return { ok: false, motivo: 'planta não liberada' };
      if (lista.indexOf(lista[i]) !== i) return { ok: false, motivo: 'planta repetida' };
    }
    return { ok: true, motivo: '' };
  }

  // aviso suave da tela de escolha: fase com Quibungo ou chefão e nenhuma planta explosiva
  function avisoSemExplosiva(numero, lista, cap) {
    var lendas = numero === 'arraial' ? ['quibungo'] : lendasDaFase(numero, cap);
    var grandes = ['quibungo', 'saciRedemoinho', 'labatut', 'cuca'];
    if (!lendas.some(function (x) { return grandes.indexOf(x) >= 0; })) return false;
    for (var i = 0; i < lista.length; i++) if (EXPLOSIVAS.indexOf(lista[i]) >= 0) return false;
    return true;
  }

  /* ---------- criação do estado ---------- */
  function criarEstado(numeroFase, opcoes) {
    opcoes = opcoes || {};
    var arraial = numeroFase === 'arraial';
    var cap = arraial ? 1 : (opcoes.capitulo || 1);
    var fase = arraial ? null : faseDe(numeroFase, cap);
    if (!arraial && !fase) throw new Error('Fase inexistente: ' + numeroFase);
    var linhas = (opcoes.linhas || (arraial ? [true, true, true, true, true] : fase.linhas)).slice();
    var padrao = arraial ? ORDEM_PLANTAS.slice(0, MAX_SEMENTES_PREMIO) : timeAutomatico(fase.numero, opcoes.progresso, cap);
    // a Arruda antiga virou Arruda Siamesa (times guardados de versões anteriores)
    var sementes = (opcoes.sementes || padrao).map(function (x) { return TIPOS_ANTIGOS[x] || x; })
      .filter(function (x, i, arr) { return PLANTAS[x] && arr.indexOf(x) === i; }).slice(0, MAX_SEMENTES_FLORESTA);
    var estado = {
      fase: arraial ? 0 : fase.numero,
      capitulo: cap,
      modo: arraial ? 'arraial' : 'fase',
      cenario: arraial ? 'arraial' : (cap === 4 ? 'floresta' : cap === 3 ? 'rio' : cap === 2 ? 'noite' : 'dia'),
      asfalto: {}, asfaltoVersao: 0, pocas: [], quebrando: {},
      chuva: (!arraial && fase.chuva) ? { tempos: fase.chuva.slice(), idx: 0, avisado: false, ativa: false, ate: 0, mudou: -99 } : null,
      roloObra: (!arraial && fase.rolo) ? { intervalo: ROLO_OBRA_INTERVALO / fase.rolo, proximo: ROLO_OBRA_PRIMEIRO, aviso: null, passou: -99 } : null,
      discursoAte: -1, coronelDerrotado: false,
      agua: (!arraial && fase.agua) ? fase.agua.slice() : null,
      capim: !arraial && !!fase.capim, capimVolta: {}, capimDeitado: 0,
      cheia: (!arraial && fase.cheia) ? { tempos: fase.cheia.slice(), idx: 0, avisado: false, alagado: false, ate: 0, mudou: -99 } : null,
      semSolDoCeu: !arraial && !!fase.semSolDoCeu,
      tocos: [],
      linhas: linhas,
      sol: opcoes.sol != null ? opcoes.sol : (arraial ? 150 : fase.solInicial),
      sementes: sementes.slice(),
      onda1: { lista: (opcoes.onda1 || (arraial ? ['curupira', 'curupira', 'saci', 'bebado'] : fase.onda1)).slice(), idx: 0, atual: null, proxima: (fase && fase.primeiraLenda) || PRIMEIRA_LENDA, fim: false },
      ondas: opcoes.ondas || (arraial ? [] : opcoes.minigame && opcoes.nivel > 0 ? ondasDoNivel(fase.ondas, opcoes.nivel) : fase.ondas),
      base: null, // momento em que a onda 1 terminou
      intervaloSol: opcoes.intervaloSol || (fase && fase.intervaloSol) || INTERVALO_SOL_CEU,
      vidaMult: (opcoes.vidaMult || (fase && fase.vidaMult) || 1) * (opcoes.minigame ? nivelMinigame(opcoes.nivel).vida : 1),
      recargas: {},
      plantas: [],
      inimigos: [],
      porLinha: linhas.map(function () { return []; }),
      projeteis: [],
      poolProjeteis: [],
      sois: [],
      carrinhos: [],
      moedas: 0, moedasDropadas: 0, rngMoeda: ((opcoes.semente != null ? opcoes.semente : 12345) ^ 0x5bd1e995) >>> 0,
      cafes: [], pequis: [], espinhosChao: [], gratis: !!opcoes.gratis,
      fila: [],
      caldeiroes: [],
      pedras: [],
      tempo: 0,
      proximoSolCeu: opcoes.primeiroSolCeu != null ? opcoes.primeiroSolCeu : 6,
      ondaIdx: 0,
      lancados: 0,
      total: 0,
      avisados: {},
      status: 'jogando',
      eventos: [],
      semente: (opcoes.semente != null ? opcoes.semente : 12345) | 0,
      proximoId: 1,
      ultimaMorte: null,
      chefe: null,
      papao: { vivosMax: (fase && fase.papaoVivos) || 1, ultimoT: -999, ultimaLinha: -1, surgidos: 0 },
      arraial: arraial ? { onda: 1, inicio: 0, proxima: 0, tamanho: 0 } : null
    };
    if (opcoes.semOnda1) { estado.onda1.lista = []; }
    // asfalto do Coronel: de 3 a 7 casas nas colunas 5–8
    if (opcoes.asfalto) opcoes.asfalto.forEach(function (a) { estado.asfalto[a.linha * COLUNAS + a.col] = true; });
    else if (fase && fase.asfalto) espalharAsfalto(estado, fase.asfalto);
    if (estado.semSolDoCeu) estado.proximoSolCeu = Infinity;
    if (opcoes.tocos) estado.tocos = opcoes.tocos.map(function (t) { return { linha: t.linha, col: t.col }; });
    else if (fase && fase.tocos) espalharTocos(estado, fase.tocos);
    estado.total = contaNaoChefe(estado.onda1.lista);
    for (var o = 0; o < estado.ondas.length; o++) estado.total += contaNaoChefe(estado.ondas[o].inimigos);
    if (!estado.onda1.lista.length) { estado.onda1.fim = true; estado.base = 0; }
    for (var s = 0; s < estado.sementes.length; s++) estado.recargas[estado.sementes[s]] = 0;
    // o Coronel chega no começo da fase 10 e fica até o fim
    if (fase && fase.chefeInicio && !opcoes.semChefe) criarInimigo(estado, fase.chefeInicio, CORONEL_LINHA, CORONEL_X);
    // margens têm carrinho de pamonha; os caminhos do rio têm canoa (comprada na Loja)
    for (var l = 0; l < linhas.length; l++) {
      var rio = estado.agua && estado.agua[l];
      // a canoa de pamonha só existe depois de comprada na Loja
      if (linhas[l] && (!rio || opcoes.canoa)) estado.carrinhos.push({ linha: l, x: X_CARRINHO, estado: 'pronto', tipo: rio ? 'canoa' : 'pamonha' });
    }
    // 3.9: fases e minigames de esteira (Boliche de Abóbora ou plantas da fase vindo pela esteira)
    var tipoEsteira = opcoes.esteira !== undefined ? opcoes.esteira : (fase && fase.esteira) || null;
    if (tipoEsteira) iniciarEsteira(estado, tipoEsteira, fase);
    if (opcoes.minigame) { estado.modo = 'minigame'; estado.minigame = opcoes.minigame; }
    return estado;
  }

  /* ---------- 3.9: esteira ---------- */
  var ESTEIRA = { intervalo: 4.4, max: 8, primeiro: 1.5 }; // 3.9.2: um pouco mais demorada
  // Boliche de Abóbora: só se joga da linha vermelha para trás (colunas 0, 1 e 2)
  var BOLICHE = { vel: 2.5, dano: 250, danoGigante: 900, danoBomba: 1800, colMax: 2, moedasMax: 8,
    pesos: [['abobora', 0.72], ['aboboraBomba', 0.16], ['abobrao', 0.12]] };
  var BOLAS = {
    abobora: { nome: 'Abóbora de Boliche', descricao: 'Rola pelo caminho, derruba a primeira lenda e quica para o caminho do lado. Cada lenda a mais na mesma rolada solta uma moedinha.' },
    aboboraBomba: { nome: 'Abóbora-Bomba', descricao: 'Vermelha e de pavio curto: rola até a primeira lenda e explode numa área 3×3.' },
    abobrao: { nome: 'Abobrão', descricao: 'Uma abóbora gigante que não quica: passa por cima de todas as lendas do caminho.' }
  };
  function plantasDaEsteira(estado, fase) {
    var cap = estado.capitulo, n = fase ? fase.numero : 10;
    return plantasNaFase(n, cap).filter(function (tp) {
      var d = PLANTAS[tp];
      // sem as que fazem solzinho (não tem sol na esteira) e sem as que dependem de outra planta
      if (!d || d.sobre || d.acorda || d.valor || d.solCada || tp === 'ipe' || tp === 'damaDaNoite' || tp === 'ipeSiames') return false;
      if (d.soNoToco && !(fase && fase.tocos)) return false;
      if (d.soNoAsfalto && !(fase && fase.asfalto)) return false;
      if (plantaDorme(estado, tp)) return false;
      return true;
    });
  }
  function iniciarEsteira(estado, tipo, fase) {
    estado.esteira = { tipo: tipo, itens: [], prox: ESTEIRA.primeiro, dadas: 0, pool: tipo === 'boliche' ? null : plantasDaEsteira(estado, fase) };
    estado.bolas = [];
    estado.moedasBoliche = 0;
    estado.semSolDoCeu = true; estado.proximoSolCeu = Infinity; estado.sol = 0;
    if (tipo === 'boliche') estado.sementes = [];
    else { estado.sementes = estado.esteira.pool.slice(); estado.gratis = true; }
    for (var s = 0; s < estado.sementes.length; s++) estado.recargas[estado.sementes[s]] = 0;
  }
  function sortearDaEsteira(estado) {
    var es = estado.esteira;
    if (es.tipo === 'boliche') {
      if (es.dadas < 2) return 'abobora'; // começa sempre com duas abóboras normais
      var r = aleatorio(estado), acc = 0;
      for (var i = 0; i < BOLICHE.pesos.length; i++) { acc += BOLICHE.pesos[i][1]; if (r < acc) return BOLICHE.pesos[i][0]; }
      return 'abobora';
    }
    return es.pool.length ? es.pool[Math.floor(aleatorio(estado) * es.pool.length) % es.pool.length] : null;
  }
  function atualizarEsteira(estado, dt) {
    var es = estado.esteira;
    if (!es) return;
    es.prox -= dt;
    if (es.prox <= 0) {
      es.prox += ESTEIRA.intervalo;
      if (es.itens.length < ESTEIRA.max) {
        var tp = sortearDaEsteira(estado);
        if (tp) { es.itens.push({ id: estado.proximoId++, tipo: tp }); es.dadas++; evento(estado, 'esteira', { tipo: tp }); }
      }
    }
    if (estado.bolas.length) moverBolas(estado, dt);
  }
  function faixaDeLinhas(estado) {
    var min = -1, max = -1;
    for (var l = 0; l < estado.linhas.length; l++) if (estado.linhas[l]) { if (min < 0) min = l; max = l; }
    return [min, max];
  }
  function usarEsteira(estado, id, linha, col) {
    var es = estado.esteira;
    if (!es || estado.status !== 'jogando') return { ok: false, motivo: 'fora de jogo' };
    var idx = -1;
    for (var i = 0; i < es.itens.length; i++) if (es.itens[i].id === id) idx = i;
    if (idx < 0) return { ok: false, motivo: 'sem item' };
    var item = es.itens[idx];
    if (!(linha >= 0 && linha < estado.linhas.length && col >= 0 && col < COLUNAS) || !estado.linhas[linha]) return { ok: false, motivo: 'fora do gramado' };
    if (es.tipo === 'boliche') {
      if (col > BOLICHE.colMax) return { ok: false, motivo: 'passou da linha vermelha' };
      var b = { id: estado.proximoId++, tipo: item.tipo, x: col + 0.5, ly: linha, dy: 0, ja: {}, acertos: 0, giro: 0 };
      estado.bolas.push(b);
      es.itens.splice(idx, 1);
      evento(estado, 'bolaRolou', { bola: b });
      return { ok: true, motivo: '', bola: b };
    }
    var teste = podePlantar(estado, item.tipo, linha, col);
    if (!teste.ok) return teste;
    var pl = plantar(estado, item.tipo, linha, col);
    if (!pl) return { ok: false, motivo: 'não dá' };
    es.itens.splice(idx, 1);
    return { ok: true, motivo: '', planta: pl };
  }
  function moverBolas(estado, dt) {
    var fx = faixaDeLinhas(estado);
    for (var j = estado.bolas.length - 1; j >= 0; j--) {
      var b = estado.bolas[j];
      var passo = BOLICHE.vel * dt;
      b.x += passo; b.giro += passo;
      if (b.dy) {
        b.ly += b.dy * passo;
        if (b.ly <= fx[0]) { b.ly = fx[0]; b.dy = 1; }
        else if (b.ly >= fx[1]) { b.ly = fx[1]; b.dy = -1; }
      }
      if (b.x > COLUNAS + 0.8) { estado.bolas.splice(j, 1); continue; }
      var gigante = b.tipo === 'abobrao';
      var alvo = null;
      for (var k = 0; k < estado.inimigos.length; k++) {
        var e = estado.inimigos[k];
        if (!atingivel(e) || e.voando || e.cavando || b.ja[e.id] || e.x > COLUNAS + 0.1) continue;
        if (Math.abs(e.linha - b.ly) < (gigante ? 0.45 : 0.32) && Math.abs(e.x - b.x) < (gigante ? 0.55 : 0.42)) { alvo = e; break; }
      }
      if (!alvo) continue;
      if (b.tipo === 'aboboraBomba') {
        var lc = Math.round(b.ly), cc = Math.max(0, Math.min(COLUNAS - 1, Math.floor(b.x)));
        for (var q = 0; q < estado.inimigos.length; q++) {
          var o = estado.inimigos[q];
          if (atingivel(o) && dentroDaArea(lc, cc, o.linha, o.x)) ferir(estado, o, BOLICHE.danoBomba, false, true);
        }
        evento(estado, 'explosao', { linha: lc, col: cc, area: area3x3(lc, cc, estado.linhas.length), bola: true });
        estado.bolas.splice(j, 1);
        continue;
      }
      b.ja[alvo.id] = true;
      b.acertos++;
      ferir(estado, alvo, gigante ? BOLICHE.danoGigante : BOLICHE.dano, false, true);
      evento(estado, 'bolaQuicou', { bola: b, inimigo: alvo, linha: alvo.linha, x: b.x, acertos: b.acertos });
      // a partir da 2ª lenda na mesma rolada, cai uma moedinha
      if (b.acertos >= 2 && estado.moedasBoliche < BOLICHE.moedasMax && estado.modo !== 'minigame') {
        estado.moedasBoliche++;
        var sm = criarSol(estado, Math.min(COLUNAS - 0.3, b.x), Math.round(b.ly) + 0.2, Math.round(b.ly) + 0.6, 'moeda', MOEDA_VALOR);
        sm.moeda = true;
      }
      if (!gigante) {
        // quica para o caminho do lado (na beirada, volta para dentro)
        var li = Math.round(b.ly);
        if (!b.dy) b.dy = li <= fx[0] ? 1 : li >= fx[1] ? -1 : (aleatorio(estado) < 0.5 ? -1 : 1);
        else b.dy = -b.dy;
        if (fx[0] === fx[1]) b.dy = 0;
        b.ly = li;
      }
    }
  }

  // tocos secos: de min a max, nas colunas 4–8, sem repetir casa
  function espalharTocos(estado, faixa) {
    var n = faixa[0] + Math.floor(aleatorio(estado) * (faixa[1] - faixa[0] + 1));
    for (var tent = 0; estado.tocos.length < n && tent < 80; tent++) {
      var l = Math.floor(aleatorio(estado) * estado.linhas.length), c = 4 + Math.floor(aleatorio(estado) * 5);
      if (!estado.linhas[l] || tocoEm(estado, l, c)) continue;
      estado.tocos.push({ linha: l, col: c });
    }
  }
  function espalharAsfalto(estado, faixa) {
    var n = faixa[0] + Math.floor(aleatorio(estado) * (faixa[1] - faixa[0] + 1));
    for (var tent = 0; contaAsfalto(estado) < n && tent < 100; tent++) {
      var l = Math.floor(aleatorio(estado) * estado.linhas.length), c = 5 + Math.floor(aleatorio(estado) * 4);
      if (estado.linhas[l]) estado.asfalto[l * COLUNAS + c] = true;
    }
    estado.asfaltoVersao++;
  }
  function contaAsfalto(estado) { var n = 0; for (var k in estado.asfalto) if (estado.asfalto[k]) n++; return n; }
  function asfaltoEm(estado, linha, col) { return !!(estado.asfalto && estado.asfalto[linha * COLUNAS + col]); }
  function tocoEm(estado, linha, col) {
    for (var i = 0; i < estado.tocos.length; i++) if (estado.tocos[i].linha === linha && estado.tocos[i].col === col) return estado.tocos[i];
    return null;
  }

  function evento(estado, tipo, dados) {
    var e = dados || {};
    e.tipo = tipo;
    estado.eventos.push(e);
    return e;
  }

  /* ---------- plantar / remover ---------- */
  // a planta da casa (se houver uma em cima da vitória-régia, é ela)
  function plantaEm(estado, linha, col) {
    var base = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha === linha && (p.col === col || (p.duas && p.col + 1 === col))) { if (p.tipo !== 'vitoria') return p; base = p; }
    }
    return base;
  }
  function vitoriaEm(estado, linha, col) {
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.tipo === 'vitoria' && p.linha === linha && p.col === col) return p;
    }
    return null;
  }

  /* ---------- rio, capim e cheia (Capítulo 3) ---------- */
  function ehRio(estado, l) { return !!(estado.agua && estado.agua[l]); }
  function ehCheiaLinha(l) { return l === CHEIA_LINHAS[0] || l === CHEIA_LINHAS[1]; }
  // casa da margem coberta pela cheia (fase 9)
  function alagadaCasa(estado, l, c) {
    return !!(estado.cheia && estado.cheia.alagado) && ehCheiaLinha(l) && c >= CHEIA_COLS[0] && c <= CHEIA_COLS[1];
  }
  // caminhos onde a lenda pode andar
  function linhasDaLenda(estado, tipo) {
    var ativas = linhasAtivasLista(estado);
    var onde = INIMIGOS[tipo] && INIMIGOS[tipo].onde;
    if (!estado.agua || !onde || onde === 'ambos') return ativas;
    var r = ativas.filter(function (l) { return onde === 'rio' ? ehRio(estado, l) : !ehRio(estado, l); });
    // na cheia, as lendas da água também sobem nas margens alagadas
    if (onde === 'rio' && estado.cheia && estado.cheia.alagado) r = r.concat(CHEIA_LINHAS);
    return r.length ? r : ativas;
  }
  function rioVizinho(l) { return l <= 2 ? 2 : 3; }
  function margemVizinha(l) { return l === 2 ? 1 : 4; }
  // capim alto: a partir da fase 4, colunas 5–8 das 4 linhas de margem
  function capimNaturalEm(estado, l, c) {
    return !!estado.capim && !ehRio(estado, l) && c >= CAPIM_COL && c < COLUNAS && l >= 0 && l < estado.linhas.length;
  }
  // área roçada pela Cana-Facão: a linha dela e as vizinhas, da casa de trás até 'roca' casas à frente
  function naRocada(p, l, c) {
    return Math.abs(p.linha - l) <= 1 && c - p.col >= -1 && c - p.col <= (PLANTAS[p.tipo].roca || 1);
  }
  function rocadaPorCana(estado, l, c) {
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.tipo === 'canaFacao' && naRocada(p, l, c)) return true;
    }
    return false;
  }
  function capimEm(estado, l, c) {
    if (!capimNaturalEm(estado, l, c)) return false;
    if (estado.capimDeitado > estado.tempo) return false; // abanada do Leque de Buriti
    if (alagadaCasa(estado, l, c)) return false; // a cheia cobre o capim
    if ((estado.capimVolta[l * COLUNAS + c] || 0) > estado.tempo) return false; // ainda crescendo de novo
    return !rocadaPorCana(estado, l, c);
  }
  // lenda escondida no capim (não é desenhada; só o capim balança)
  function escondida(estado, e) {
    if (!estado.capim || !vivo(e) || INIMIGOS[e.tipo].chefe || e.x >= COLUNAS || e.x < 0) return false;
    return capimEm(estado, e.linha, Math.floor(e.x));
  }

  function podePlantar(estado, tipo, linha, col) {
    var def = PLANTAS[tipo];
    if (!def) return { ok: false, motivo: 'planta desconhecida' };
    if (estado.status !== 'jogando') return { ok: false, motivo: 'fora de jogo' };
    if (estado.sementes.indexOf(tipo) < 0) return { ok: false, motivo: 'semente não liberada' };
    if (!(linha >= 0 && linha < estado.linhas.length && col >= 0 && col < COLUNAS) ||
        Math.floor(linha) !== linha || Math.floor(col) !== col) {
      return { ok: false, motivo: 'fora do gramado' };
    }
    if (!estado.linhas[linha]) return { ok: false, motivo: 'caminho sem grama' };
    // melhoria: só em cima da planta-base
    if (def.sobre) {
      var baseP = plantaEm(estado, linha, col);
      if (!baseP || baseP.tipo !== def.sobre) return { ok: false, motivo: 'precisa de ' + PLANTAS[def.sobre].nome };
      return custoERecarga(estado, tipo, def);
    }
    // cafezinho: só em cima de planta da noite dormindo de dia
    if (def.acorda) {
      var dorme = plantaEm(estado, linha, col);
      if (!dorme || !dorme.noiteDorme || !PLANTAS[dorme.tipo].noite) return { ok: false, motivo: 'precisa de planta da noite dormindo' };
      if (estado.cafes.some(function (c) { return c.alvo === dorme.id; })) return { ok: false, motivo: 'já tem cafezinho' };
      return custoERecarga(estado, tipo, def);
    }
    var m1 = motivoCasa(estado, def, linha, col);
    if (m1) return { ok: false, motivo: m1 };
    if (def.duasCasas) {
      if (col + 1 >= COLUNAS) return { ok: false, motivo: 'precisa de duas casas livres' };
      var m2 = motivoCasa(estado, def, linha, col + 1);
      if (m2) return { ok: false, motivo: 'precisa de duas casas livres' };
    }
    return custoERecarga(estado, tipo, def);
  }
  function custoERecarga(estado, tipo, def) {
    if (estado.gratis) return { ok: true, motivo: '' };
    if (estado.sol < def.custo) return { ok: false, motivo: 'solzinho insuficiente' };
    if ((estado.recargas[tipo] || 0) > 0) return { ok: false, motivo: 'semente recarregando' };
    return { ok: true, motivo: '' };
  }
  function motivoCasa(estado, def, linha, col) {
    var ocupada = plantaEm(estado, linha, col);
    // água e terra (Capítulo 3)
    var agua = ehRio(estado, linha);
    if (def.aquatica && !agua) return 'só na água';
    if (def.soTerra && agua) return 'só na terra';
    if (agua && !def.aquatica) {
      if (!ocupada || ocupada.tipo !== 'vitoria') return ocupada ? 'casa ocupada' : 'precisa de vitória-régia';
      ocupada = null; // a vitória-régia sozinha recebe a planta de terra
    }
    if (ocupada) return 'casa ocupada';
    // asfalto (Capítulo 4): só a Samaúma-Broto nasce nele
    var asf = asfaltoEm(estado, linha, col);
    if (def.soNoAsfalto && !asf) return 'só no asfalto';
    if (!def.soNoAsfalto && asf) return 'asfalto';
    if (casaDoRolo(estado, linha, col)) return 'é o Rolo-Compressor';
    var toco = tocoEm(estado, linha, col);
    if (def.soNoToco && !toco) return 'só em toco seco';
    if (!def.soNoToco && toco) return 'toco seco';
    return '';
  }

  function plantar(estado, tipo, linha, col) {
    var teste = podePlantar(estado, tipo, linha, col);
    if (!teste.ok) return null;
    var def = PLANTAS[tipo];
    // modo adm "plantas grátis": sem custo e sem recarga
    if (!estado.gratis) { estado.sol -= def.custo; estado.recargas[tipo] = def.recarga; }
    if (def.sobre) {
      // a melhoria vira a planta de baixo (mesma casa, vida cheia)
      var b = plantaEm(estado, linha, col);
      b.tipo = tipo; b.vida = b.vidaMax = def.vida; b.ultimaAcao = estado.tempo;
      b.noiteDorme = plantaDorme(estado, tipo) && !b.acordada;
      evento(estado, 'plantou', { planta: b, melhoria: true });
      return b;
    }
    if (def.acorda) {
      var alvo = plantaEm(estado, linha, col);
      var cafe = { id: estado.proximoId++, linha: linha, col: col, alvo: alvo.id, t: def.pavio };
      estado.cafes.push(cafe);
      evento(estado, 'cafezinho', { cafe: cafe, planta: alvo });
      return cafe;
    }
    var p = {
      id: estado.proximoId++, tipo: tipo, linha: linha, col: col,
      vida: def.vida, vidaMax: def.vida, timer: 0, idade: 0, ultimaAcao: -99,
      dormindo: 0, queimando: 0, estagio: 0, armado: false, rajada: 0, rajadaT: 0
    };
    if (def.atira) p.timer = 0.6;
    if (tipo === 'ipe') p.timer = def.primeiro;
    if (tipo === 'jaca' || tipo === 'pimenta') p.timer = def.pavio;
    if (tipo === 'boldo') p.timer = def.intervalo;
    if (tipo === 'inhame') p.timer = def.arma;
    if (tipo === 'damaDaNoite') p.timer = def.primeiro;
    if (tipo === 'gameleira') p.timer = def.abraco;
    if (tipo === 'jambu') p.timer = def.pavio;
    if (tipo === 'dormideira') p.fechada = false;
    if (tipo === 'ipeSiames') p.timer = def.primeiro;
    if (tipo === 'canhaoPequi') { p.duas = true; p.carga = def.carga; }
    if (tipo === 'cogumeloSol') p.timer = def.pavio;
    if (tipo === 'arrudaSiamesa' || tipo === 'arrudaTurbinada') { p.timerF = 0.4; p.timerT = 0.4; p.rajF = 0; p.rajT = 0; p.rajFT = 0; p.rajTT = 0; p.ultimaF = -99; p.ultimaT = -99; }
    if (plantaDorme(estado, tipo)) p.noiteDorme = true;
    if (tipo !== 'vitoria' && vitoriaEm(estado, linha, col)) p.sobreVitoria = true;
    if (tipo === 'taboa') p.timer = 0.6;
    if (tipo === 'leque') p.timer = def.pavio;
    if (tipo === 'samauma') p.timer = def.quebra;
    if (tipo === 'castanheira') p.timer = 0.6;
    if (tipo === 'seringueira') p.timer = LATEX_PINGA;
    p.susto = 0; p.cipo = 0; p.santinho = 0;
    if (!def.aquatica && !p.sobreVitoria && alagadaCasa(estado, linha, col)) p.boiando = true;
    estado.plantas.push(p);
    evento(estado, 'plantou', { planta: p });
    return p;
  }

  function remover(estado, linha, col) {
    var p = plantaEm(estado, linha, col);
    if (!p || PLANTAS[p.tipo].usoUnico) return false;
    tirarPlanta(estado, p);
    evento(estado, 'removeu', { planta: p });
    return true;
  }

  /* ---------- áreas ---------- */
  function area3x3(linha, col, nLinhas) {
    var r = [], nl = nLinhas || LINHAS;
    for (var l = linha - 1; l <= linha + 1; l++) {
      for (var c = col - 1; c <= col + 1; c++) {
        if (l >= 0 && l < nl && c >= 0 && c < COLUNAS) r.push({ linha: l, col: c });
      }
    }
    return r;
  }
  function limitesX(col) {
    return { min: Math.max(0, col - 1), max: Math.min(COLUNAS - 1, col + 1) + 1 };
  }
  function dentroDaArea(linhaCentro, colCentro, linha, x) {
    if (Math.abs(linha - linhaCentro) > 1 || linha < 0) return false;
    var lim = limitesX(colCentro);
    return x >= lim.min && x < lim.max;
  }

  /* ---------- vida das lendas ---------- */
  function vivo(i) { return i.estado !== 'morrendo' && i.estado !== 'fugiu'; }
  // pode ser atingida por explosões e pelo carrinho (não está caída nem no disco voador)
  function atingivel(i) { return vivo(i) && i.estado !== 'caido' && i.estado !== 'pousando' && i.estado !== 'sombra'; }

  // Papangu mascarado só vira alvo de tiro a até 4 casas de uma planta da linha
  function papanguPerto(estado, e) {
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha === e.linha && p.col + 0.5 <= e.x && e.x - (p.col + 1) <= PAPANGU_ALCANCE) return true;
    }
    return false;
  }
  function alvoDeTiro(estado, e) {
    if (!atingivel(e)) return false;
    if (e.hipnotizado || INIMIGOS[e.tipo].imuneTiro || e.estado === 'sombra') return false;
    if (e.mergulhado || e.cavando) return false; // Cabeça de Cuia mergulhado, Minhocão debaixo da terra
    if (e.voando || e.acordada) return false; // Matinta voando (tiro reto passa por baixo); lenda que acordou do feitiço
    if (e.tipo === 'papangu' && e.mascara && !papanguPerto(estado, e)) return false;
    return true;
  }

  function ferir(estado, inim, dano, semFlash, explosao, porCima) {
    if (!atingivel(inim)) return;
    // no discurso a cabine do Coronel fica aberta: dano em dobro
    if (inim.tipo === 'coronel' && inim.discursoT > 0) dano *= 2;
    if (inim.porco > 0) {
      var tiraP = Math.min(inim.porco, dano);
      inim.porco -= tiraP;
      dano -= tiraP;
      if (inim.porco <= 0) { inim.porco = 0; inim.vel = VEL_NORMAL; evento(estado, 'porcoFugiu', { inimigo: inim }); }
    }
    if (inim.tipo === 'papangu' && inim.mascara && explosao) {
      inim.mascara = false;
      evento(estado, 'mascara', { inimigo: inim });
    }
    if (inim.chapeu > 0 && !porCima) {
      var tiraC = Math.min(inim.chapeu, dano);
      inim.chapeu -= tiraC;
      dano -= tiraC;
      if (inim.chapeu <= 0) { inim.chapeu = 0; evento(estado, 'chapeuCaiu', { inimigo: inim }); }
    }
    if (inim.folhas > 0 && !porCima) {
      var antes = inim.folhas;
      var tira = Math.min(inim.folhas, dano);
      inim.folhas -= tira;
      dano -= tira;
      var est0 = estagioFolhas(antes, inim.folhasMax), est1 = estagioFolhas(inim.folhas, inim.folhasMax);
      if (est1 !== est0) evento(estado, 'folhas', { inimigo: inim, estagio: est1 });
      if (inim.folhas <= 0) {
        inim.folhas = 0;
        inim.vel = INIMIGOS.chibamba.velSemFolhas;
      }
    }
    if (dano > 0) inim.vida -= dano;
    if (!semFlash) inim.flash = 0.12;
    if (inim.vida <= 0) {
      if (inim.tipo === 'boiBumba' && !inim.ressuscitou && !explosao) cairBoi(estado, inim);
      else matar(estado, inim, explosao);
    }
  }
  // 0: todas as folhas, 1: rasgadas, 2: quase nenhuma, 3: sem folhas
  function estagioFolhas(f, max) {
    if (f <= 0) return 3;
    if (f > max * 2 / 3) return 0;
    if (f > max / 3) return 1;
    return 2;
  }

  function cairBoi(estado, e) {
    e.vida = 0;
    e.estado = 'caido';
    e.caidoT = BOI_CAIDO;
    e.ressuscitou = true;
    evento(estado, 'boiCaiu', { inimigo: e });
  }

  function matar(estado, inim, explosao) {
    if (!vivo(inim)) return;
    inim.vida = 0;
    inim.estado = 'morrendo';
    inim.morreuEm = estado.tempo;
    inim.porExplosao = !!explosao;
    inim.morteT = INIMIGOS[inim.tipo].chefe ? 1.6 : (inim.tipo === 'quibungo' || inim.tipo === 'mapinguari' ? 1 : 0.6);
    inim.morteMax = inim.morteT;
    estado.ultimaMorte = { linha: inim.linha, x: inim.x };
    soltarMoeda(estado, inim);
    if (inim.saco) devolverPlanta(estado, inim);
    evento(estado, 'morreu', { inimigo: inim });
    if (inim.tipo === 'coronel') derrotarCoronel(estado, inim);
  }

  // de vez em quando uma lenda derrotada deixa cair uma moedinha (só no modo história)
  function soltarMoeda(estado, inim) {
    if (estado.modo !== 'fase' || estado.rngMoeda == null || ehChefe(inim.tipo) || inim.hipnotizado || estado.moedasDropadas >= MOEDA_MAX) return;
    var x = (estado.rngMoeda = (Math.imul(estado.rngMoeda, 1664525) + 1013904223) >>> 0) / 4294967296;
    if (x >= MOEDA_CHANCE) return;
    estado.moedasDropadas++;
    var xm = Math.max(0.3, Math.min(COLUNAS - 0.3, inim.x + 0.3));
    var s = criarSol(estado, xm, inim.linha + 0.2, inim.linha + 0.6, 'moeda', MOEDA_VALOR);
    s.moeda = true;
  }
  // moedinhas do fim da fase: cada carrinho (ou canoa) que sobrou vale 100
  function moedasDaFase(estado) {
    var n = 0;
    for (var i = 0; i < estado.carrinhos.length; i++) if (estado.carrinhos[i].estado === 'pronto') n++;
    return { carrinhos: n, porCarrinho: MOEDAS_CARRINHO, bonus: n * MOEDAS_CARRINHO, coletadas: estado.moedas || 0, total: n * MOEDAS_CARRINHO + (estado.moedas || 0) };
  }

  function devolverPlanta(estado, inim) {
    var p = inim.saco;
    inim.saco = null;
    if (!p || plantaEm(estado, p.linha, p.col)) return false;
    p.dormindo = 0; p.queimando = 0;
    estado.plantas.push(p);
    evento(estado, 'devolveu', { planta: p });
    return true;
  }

  function tirarPlanta(estado, p) {
    var idx = estado.plantas.indexOf(p);
    if (idx < 0) return;
    estado.plantas.splice(idx, 1);
    // a Cana-Facão saiu: o capim em volta volta a crescer 10 s depois
    if (p.tipo === 'canaFacao') {
      for (var al = 0; al < estado.linhas.length; al++) for (var ac = 0; ac < COLUNAS; ac++)
        if (naRocada(p, al, ac)) estado.capimVolta[al * COLUNAS + ac] = estado.tempo + CAPIM_VOLTA;
    }
    // a vitória-régia afundou: a planta de cima vai junto
    if (p.tipo === 'vitoria') {
      var cima = plantaEm(estado, p.linha, p.col);
      if (cima && cima !== p && cima.tipo !== 'vitoria') { tirarPlanta(estado, cima); evento(estado, 'plantaMorreu', { planta: cima }); }
    }
  }

  function explodirJaca(estado, planta) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (atingivel(e) && dentroDaArea(planta.linha, planta.col, e.linha, e.x)) {
        atingidos.push(e);
        ferir(estado, e, PLANTAS.jaca.dano, false, true);
      }
    }
    tirarPlanta(estado, planta);
    evento(estado, 'explosao', { linha: planta.linha, col: planta.col, area: area3x3(planta.linha, planta.col, estado.linhas.length) });
    return atingidos;
  }

  // Cogumelo-do-Sol: 5 caminhos de altura (2 acima, 2 abaixo) × 2 casas (a dele e a da frente)
  function areaCogumelo(linha, col, nLinhas) {
    var r = [], nl = nLinhas || LINHAS;
    for (var l = linha - 2; l <= linha + 2; l++) for (var c = col; c <= col + 1; c++) if (l >= 0 && l < nl && c >= 0 && c < COLUNAS) r.push({ linha: l, col: c });
    return r;
  }
  function dentroDoCogumelo(linha, col, el, x) {
    return Math.abs(el - linha) <= 2 && x >= col && x < Math.min(COLUNAS, col + 2);
  }
  function explodirCogumelo(estado, p) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (atingivel(e) && dentroDoCogumelo(p.linha, p.col, e.linha, e.x)) { atingidos.push(e); ferir(estado, e, PLANTAS.cogumeloSol.dano, false, true); }
    }
    tirarPlanta(estado, p);
    evento(estado, 'explosao', { linha: p.linha, col: p.col, area: areaCogumelo(p.linha, p.col, estado.linhas.length), cogumelo: true });
    return atingidos;
  }
  // Canhão de Pequi: toca no canhão carregado e depois no alvo
  function canhaoPronto(p) { return !!p && p.tipo === 'canhaoPequi' && p.carga <= 0 && !desativada(p); }
  function dispararCanhao(estado, p, linha, col) {
    if (!canhaoPronto(p) || estado.status !== 'jogando') return null;
    linha = Math.max(0, Math.min(estado.linhas.length - 1, Math.round(linha)));
    col = Math.max(0, Math.min(COLUNAS - 1, Math.floor(col)));
    p.carga = PLANTAS.canhaoPequi.carga;
    p.ultimaAcao = estado.tempo;
    var pq = { id: estado.proximoId++, linha: linha, col: col, l0: p.linha, x0: p.col + 1.2, t: PLANTAS.canhaoPequi.voo, tMax: PLANTAS.canhaoPequi.voo };
    estado.pequis.push(pq);
    evento(estado, 'canhao', { planta: p, pequi: pq });
    return pq;
  }
  function explodirPequi(estado, pq) {
    var def = PLANTAS.canhaoPequi;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (atingivel(e) && dentroDaArea(pq.linha, pq.col, e.linha, e.x)) ferir(estado, e, def.dano, false, true);
    }
    var area = area3x3(pq.linha, pq.col, estado.linhas.length);
    for (var a = 0; a < area.length; a++) estado.espinhosChao.push({ linha: area[a].linha, col: area[a].col, t: def.espinhoDura });
    evento(estado, 'explosao', { linha: pq.linha, col: pq.col, area: area, pequi: true });
  }
  function atualizarLoja(estado, dt) {
    var i;
    for (i = estado.cafes.length - 1; i >= 0; i--) {
      var c = estado.cafes[i];
      c.t -= dt;
      if (c.t > 0) continue;
      estado.cafes.splice(i, 1);
      for (var k = 0; k < estado.plantas.length; k++) {
        var pl = estado.plantas[k];
        if (pl.id === c.alvo) { pl.noiteDorme = false; pl.acordada = true; pl.ultimaAcao = estado.tempo; evento(estado, 'acordou', { planta: pl }); }
      }
    }
    for (i = estado.pequis.length - 1; i >= 0; i--) {
      var pq = estado.pequis[i];
      pq.t -= dt;
      if (pq.t <= 0) { estado.pequis.splice(i, 1); explodirPequi(estado, pq); }
    }
    for (i = estado.espinhosChao.length - 1; i >= 0; i--) {
      var es = estado.espinhosChao[i];
      es.t -= dt;
      if (es.t <= 0) { estado.espinhosChao.splice(i, 1); continue; }
      for (var j = 0; j < estado.inimigos.length; j++) {
        var e = estado.inimigos[j];
        if (atingivel(e) && !e.voando && (e.linha === es.linha || ((e.duas || e.tres) && e.linha + 1 === es.linha)) && e.x >= es.col - 0.1 && e.x <= es.col + 1) ferir(estado, e, PLANTAS.canhaoPequi.espinhoDps * dt, true);
      }
    }
  }

  function noInhame(p, e) {
    return atingivel(e) && !e.voando && e.linha === p.linha && e.x >= p.col - 0.05 && e.x <= p.col + 1.06;
  }
  function explodirInhame(estado, p) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (noInhame(p, e)) { atingidos.push(e); ferir(estado, e, PLANTAS.inhame.dano, false, true); }
    }
    tirarPlanta(estado, p);
    evento(estado, 'inhame', { linha: p.linha, col: p.col });
    return atingidos;
  }

  // Leque de Buriti: o capim deita 10 s e todas as lendas voltam uma casa
  function abanarLeque(estado, p) {
    var def = PLANTAS.leque, n = 0;
    estado.capimDeitado = estado.tempo + def.deita;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (!vivo(e) || e.estado === 'sombra' || e.x >= COLUNAS + 0.3 || e.tipo === 'coronel') continue;
      // a Matinta voando cai no chão e vira alvo comum
      if (e.voando) { e.voando = false; evento(estado, 'matintaCaiu', { inimigo: e }); }
      e.x = Math.min(e.x + def.empurra, COLUNAS + 0.3);
      if (e.estado === 'comendo') e.estado = 'andando';
      n++;
    }
    tirarPlanta(estado, p);
    evento(estado, 'leque', { linha: p.linha, col: p.col, empurradas: n });
    return n;
  }

  function queimarLinha(estado, p) {
    var atingidos = [];
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (atingivel(e) && e.linha === p.linha && e.x <= COLUNAS + 0.6) { atingidos.push(e); ferir(estado, e, PLANTAS.pimenta.dano, false, true); }
    }
    tirarPlanta(estado, p);
    evento(estado, 'pimenta', { linha: p.linha, col: p.col });
    return atingidos;
  }

  function curarBoldo(estado, boldo) {
    var curadas = [];
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (PLANTAS[p.tipo].semVida) continue;
      if (Math.abs(p.linha - boldo.linha) <= 1 && Math.abs(p.col - boldo.col) <= 1) {
        var antes = p.vida;
        p.vida = Math.min(p.vidaMax, p.vida + PLANTAS.boldo.cura);
        if (p.vida > antes) curadas.push(p);
      }
    }
    evento(estado, 'cura', { linha: boldo.linha, col: boldo.col, curadas: curadas.length });
    return curadas;
  }

  function estagioAbobora(p) {
    if (p.vida > p.vidaMax * 2 / 3) return 0;
    if (p.vida > p.vidaMax / 3) return 1;
    return 2;
  }

  /* ---------- lendas ---------- */
  function criarInimigo(estado, tipo, linha, x) {
    var def = INIMIGOS[tipo];
    var mult = def.chefe || def.miniChefe ? 1 : (estado.vidaMult || 1);
    var vida = Math.round(def.vida * mult);
    var e = {
      id: estado.proximoId++, tipo: tipo, linha: linha, linhaVisual: linha,
      x: x != null ? x : X_ENTRADA, vida: vida, vidaMax: vida, vel: def.vel,
      estado: 'andando', flash: 0, morteT: 0, morteMax: 0.6, idade: 0, atacando: 0,
      pulou: false, pulo: null, timerTroca: INTERVALO_BEBADO, sobrio: false,
      lento: 0, cantando: false, lobo: false, saco: null, fugindo: false,
      golpeT: 0.6, furiosa: false, caldeiraoT: CUCA_CALDEIRAO, chamadoT: CUCA_CHAMADO,
      folhas: 0, folhasMax: 0, mascara: tipo === 'papangu', pedras: 0, pedraT: 0.5,
      ressuscitou: false, caidoT: 0, viraT: 0, mastigaT: 0, alvo: null, pousoT: 0, reclamou: false,
      puloT: CHEFE_PULO, redemoinhoT: CHEFE_REDEMOINHO, chamadoChefeT: CHEFE_CHAMADO, morreuEm: null,
      dir: -1, hipnotizado: false, paralisado: 0, lentoDepois: 0, coiceDado: false, pisaT: PISA_INTERVALO,
      pisandoT: 0, cantigaT: CUCA_CANTIGA, mordidaT: 0, sombraT: 0
    };
    if (def.folhas) { e.folhas = Math.round(def.folhas * mult); e.folhasMax = e.folhas; }
    if (def.chapeu) { e.chapeu = Math.round(def.chapeu * mult); e.chapeuMax = e.chapeu; e.homem = false; }
    if (tipo === 'minhocao') e.cavando = true;
    if (tipo === 'barbaRuiva') { e.idadeBarba = 0; e.fase = estado.fase; aplicarIdade(e, 0); }
    if (tipo === 'cobraNorato') e.chicoteados = {};
    if (tipo === 'boiuna') { e.duas = true; e.engoleT = BOIUNA_ENGOLE; e.chamaT = BOIUNA_CHAMA; e.ondaT = BOIUNA_ONDA; }
    if (def.porco) { e.porco = Math.round(def.porco * mult); e.porcoMax = e.porco; }
    if (def.voa) e.voando = true;
    if (tipo === 'peDeGarrafa') e.gritoT = GARRAFA_GRITO;
    if (tipo === 'anhanga') e.saltoT = ANHANGA_SALTO;
    if (tipo === 'curupiraAnciao') e.chamaT = ANCIAO_CHAMA;
    if (tipo === 'mapinguari') e.rugidoT = MAPINGUARI_RUGIDO;
    if (tipo === 'coronel') {
      e.tres = true; e.linha = CORONEL_LINHA; e.linhaVisual = CORONEL_LINHA; e.x = CORONEL_X;
      e.ataqueT = CORONEL_PRIMEIRO; e.aviso = null; e.ultimoAtaque = null; e.discursoT = 0; e.avancoT = 0;
    }
    e.fatorChao = 1; e.grudadoT = 0; e.grudou = false;
    estado.inimigos.push(e);
    evento(estado, 'surgiu', { inimigo: e });
    if (def.chefe || def.miniChefe) { estado.chefe = e; evento(estado, 'chefe', { inimigo: e }); }
    return e;
  }

  // ET: escolhe uma casa vazia com grama entre as colunas 4 e 7
  function casaDoEt(estado) {
    var opcoes = [];
    for (var l = 0; l < estado.linhas.length; l++) {
      if (!estado.linhas[l]) continue;
      for (var c = 4; c <= 7; c++) if (!plantaEm(estado, l, c)) opcoes.push({ linha: l, col: c });
    }
    return opcoes.length ? escolher(estado, opcoes) : null;
  }
  function criarEt(estado, linhaPadrao) {
    var casa = casaDoEt(estado);
    if (!casa) return criarInimigo(estado, 'et', linhaPadrao, X_ENTRADA + aleatorio(estado) * 0.2);
    var e = criarInimigo(estado, 'et', casa.linha, casa.col + 0.5);
    e.estado = 'pousando';
    e.pousoT = ET_SOMBRA;
    e.casa = casa;
    evento(estado, 'disco', { inimigo: e, linha: casa.linha, col: casa.col });
    return e;
  }

  // Capítulo 2: as plantas do dia dormem (menos a Jaca-Bomba, que só cai e explode).
  // Dormindo de noite, elas não atiram, não fazem solzinho, não curam, não explodem e não seguram ninguém.
  // Capítulo 3 (de dia): as plantas da noite dormem, menos o Jambu (uso único).
  function plantaDorme(estado, tipo) {
    if (estado.modo !== 'fase' || !PLANTAS[tipo]) return false;
    if (estado.capitulo === 2) return !PLANTAS[tipo].noite && tipo !== 'jaca';
    if (estado.capitulo === 3 || estado.capitulo === 4) return !!PLANTAS[tipo].noite && tipo !== 'jambu' && !PLANTAS[tipo].acordado;
    return false;
  }
  // dormindo (noite/dia) ou boiando na cheia: não age e não segura ninguém
  function desativada(p) { return !!(p.noiteDorme || p.boiando); }
  function podeAtacar(e, p) {
    var def = PLANTAS[p.tipo];
    // a lenda passa como se a casa estivesse vazia; menos o Guaraná dormindo de dia, que ela morde igual
    if (desativada(p)) return p.tipo === 'guarana' && !p.boiando;
    if (def.usoUnico) return false; // jaca, pimenta e jambu não seguram ninguém
    if (p.tipo === 'gameleira' || p.tipo === 'samauma') return false; // abraçando o toco / quebrando o asfalto
    if (p.tipo === 'mandacaru') return e.tipo === 'quibungo' || e.tipo === 'mapinguari';
    return true;
  }

  function plantaColidindo(estado, e) {
    var melhor = null;
    if (e.cavando || e.voando || e.tipo === 'coronel') return null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if ((p.linha !== e.linha && !(e.duas && p.linha === e.linha + 1)) || !podeAtacar(e, p)) continue;
      if (e.dir > 0) {
        // andando para a direita (Bicho-Papão): pega a planta pelas costas
        if (e.x >= p.col - 0.05 && e.x <= p.col + 0.7 && (!melhor || p.col < melhor.col || (p.col === melhor.col && melhor.tipo === 'vitoria'))) melhor = p;
      } else if (e.x <= p.col + (p.duas ? 2 : 1) + 0.05 && e.x >= p.col + 0.3) {
        // a planta de cima é comida antes da vitória-régia
        if (!melhor || p.col > melhor.col || (p.col === melhor.col && melhor.tipo === 'vitoria')) melhor = p;
      }
    }
    return melhor;
  }
  // lenda "ligadona" pelo Guaraná à frente de uma lenda normal (ou o contrário)
  function brigaCom(estado, e) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var o = estado.inimigos[i];
      if (o === e || o.linha !== e.linha || !atingivel(o) || o.hipnotizado === e.hipnotizado) continue;
      if (e.hipnotizado && o.x >= e.x && o.x - e.x < 0.6) return o;
      if (!e.hipnotizado && o.x <= e.x && e.x - o.x < 0.6) return o;
    }
    return null;
  }

  function trocarLinhaBebado(estado, e) {
    if (e.tipo !== 'bebado' || e.sobrio) return false;
    var opcoes = [];
    if (e.linha - 1 >= 0 && estado.linhas[e.linha - 1]) opcoes.push(e.linha - 1);
    if (e.linha + 1 < estado.linhas.length && estado.linhas[e.linha + 1]) opcoes.push(e.linha + 1);
    if (!opcoes.length) return false;
    e.linha = escolher(estado, opcoes);
    evento(estado, 'cambaleou', { inimigo: e });
    return true;
  }

  function dentroDeBoldo(estado, e) {
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.tipo === 'boldo' && dentroDaArea(p.linha, p.col, e.linha, e.x)) return true;
    }
    return false;
  }

  function ficarSobrio(estado, e) {
    if (e.sobrio) return;
    e.sobrio = true;
    e.vel = INIMIGOS.bebado.vel * FATOR_SOBRIO;
    evento(estado, 'sobrio', { inimigo: e, fala: 'Opa... curei a ressaca!' });
  }

  function removerPlanta(estado, p) {
    tirarPlanta(estado, p);
    evento(estado, 'plantaMorreu', { planta: p });
  }

  function velocidadeDe(e) {
    return e.vel * (e.lento > 0 ? 0.5 : 1) * (e.fatorChao || 1);
  }

  function ensacar(estado, e, p) {
    tirarPlanta(estado, p);
    e.saco = p;
    e.fugindo = true;
    e.estado = 'andando';
    evento(estado, 'ensacou', { inimigo: e, planta: p });
  }

  /* --- Romãozinho --- */
  // planta à frente (a mais próxima dele, na direção da casa)
  function plantaAFrente(estado, e) {
    var melhor = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha === e.linha && p.col + 0.5 < e.x && (!melhor || p.col > melhor.col)) melhor = p;
    }
    return melhor;
  }
  // alvo da pedra: a planta mais perto da casa naquela linha (a pedra passa por cima da Abóbora)
  function alvoDaPedra(estado, linha) {
    var melhor = null, abobora = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha !== linha || PLANTAS[p.tipo].semVida) continue;
      if (p.tipo === 'abobora') { if (!abobora || p.col < abobora.col) abobora = p; continue; }
      if (!melhor || p.col < melhor.col) melhor = p;
    }
    return melhor || abobora;
  }
  function atualizarRomao(estado, e, dt) {
    if (e.pedras >= ROMAO_PEDRAS) return false;
    var frente = plantaAFrente(estado, e);
    if (e.estado !== 'jogando') {
      if (frente && e.x - (frente.col + 1) <= ROMAO_DISTANCIA && e.x <= COLUNAS) {
        e.estado = 'jogando';
        e.pedraT = 0.5;
        evento(estado, 'romaoParou', { inimigo: e });
      } else return false;
    }
    var alvo = alvoDaPedra(estado, e.linha);
    if (!alvo) { e.estado = 'andando'; return false; }
    e.pedraT -= dt;
    if (e.pedraT <= 0) {
      e.pedraT = ROMAO_INTERVALO;
      e.pedras++;
      e.atacando = 0.35;
      estado.pedras.push({ alvo: alvo, t: VOO_PEDRA, total: VOO_PEDRA, linha: e.linha, x0: e.x, x1: alvo.col + 0.5 });
      evento(estado, 'pedra', { inimigo: e, planta: alvo });
      if (e.pedras >= ROMAO_PEDRAS) { e.estado = 'andando'; evento(estado, 'romaoAndou', { inimigo: e }); }
    }
    return true;
  }
  function atualizarPedras(estado, dt) {
    for (var i = estado.pedras.length - 1; i >= 0; i--) {
      var pd = estado.pedras[i];
      pd.t -= dt;
      if (pd.t <= 0) {
        estado.pedras.splice(i, 1);
        var p = pd.alvo;
        if (estado.plantas.indexOf(p) >= 0) {
          p.vida -= ROMAO_DANO;
          evento(estado, 'pedrada', { planta: p });
          if (p.vida <= 0) removerPlanta(estado, p);
        }
      }
    }
  }

  /* --- Saci do Redemoinho (chefão) --- */
  function trocarPlantas(estado) {
    var cand = [];
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (estado.linhas[p.linha] && !PLANTAS[p.tipo].usoUnico) cand.push(p);
    }
    if (cand.length < 2) return null;
    var a = escolher(estado, cand), b = a;
    for (var k = 0; k < 10 && b === a; k++) b = escolher(estado, cand);
    if (a === b) return null;
    var l = a.linha, c = a.col;
    if (!estado.linhas[b.linha] || !estado.linhas[l]) return null;
    a.linha = b.linha; a.col = b.col;
    b.linha = l; b.col = c;
    evento(estado, 'trocou', { a: a, b: b });
    return [a, b];
  }
  function atualizarChefe(estado, e, dt) {
    if (!e.furiosa && e.vida < e.vidaMax / 2) {
      e.furiosa = true;
      e.redemoinhoT = Math.min(e.redemoinhoT, CHEFE_FURIOSO);
      e.chamadoChefeT = Math.min(e.chamadoChefeT, CHEFE_FURIOSO);
      evento(estado, 'furiosa', { inimigo: e });
    }
    if (e.x > COLUNAS - 0.2) return; // só age depois de entrar no gramado
    e.puloT -= dt;
    if (e.puloT <= 0) {
      e.puloT = CHEFE_PULO;
      var outras = linhasAtivasLista(estado).filter(function (l) { return l !== e.linha; });
      if (outras.length) { e.linha = escolher(estado, outras); e.estado = 'andando'; evento(estado, 'chefePulou', { inimigo: e }); }
    }
    e.redemoinhoT -= dt;
    if (e.redemoinhoT <= 0) {
      e.redemoinhoT = e.furiosa ? CHEFE_FURIOSO : CHEFE_REDEMOINHO;
      trocarPlantas(estado);
      evento(estado, 'redemoinhoChefe', { inimigo: e });
    }
    e.chamadoChefeT -= dt;
    if (e.chamadoChefeT <= 0) {
      e.chamadoChefeT = e.furiosa ? CHEFE_FURIOSO : CHEFE_CHAMADO;
      var ativas = linhasAtivasLista(estado);
      for (var i = 0; i < 2; i++) {
        var l = e.linha + (i === 0 ? -1 : 1);
        if (!(l >= 0 && l < estado.linhas.length && estado.linhas[l])) l = escolher(estado, ativas);
        criarInimigo(estado, 'saci', l, Math.min(COLUNAS + 0.2, e.x + 0.4));
      }
      evento(estado, 'chamado', { inimigo: e });
    }
  }

  /* --- Cuca (Capítulo 2; fica no registro) --- */
  function atualizarCuca(estado, e, dt) {
    if (!e.furiosa && e.vida < e.vidaMax / 2) {
      e.furiosa = true;
      e.vel = VEL_CUCA_FURIOSA;
      evento(estado, 'furiosa', { inimigo: e });
    }
    if (e.x > COLUNAS - 0.2) return;
    e.caldeiraoT -= dt;
    if (e.caldeiraoT <= 0) {
      e.caldeiraoT = CUCA_CALDEIRAO;
      var alvos = estado.plantas.filter(function (p) { return !PLANTAS[p.tipo].usoUnico && p.tipo !== 'mandacaru' && p.col < e.x; });
      if (alvos.length) {
        var alvo = escolher(estado, alvos);
        estado.caldeiroes.push({ alvo: alvo, t: VOO_CALDEIRAO, de: { x: e.x, linha: e.linha } });
        evento(estado, 'caldeirao', { inimigo: e, planta: alvo, duracao: VOO_CALDEIRAO });
      }
    }
    e.chamadoT -= dt;
    if (e.chamadoT <= 0) {
      e.chamadoT = CUCA_CHAMADO;
      var ativas = linhasAtivasLista(estado);
      for (var i = 0; i < 2; i++) {
        var l = e.linha + (i === 0 ? -1 : 1);
        if (!(l >= 0 && l < estado.linhas.length && estado.linhas[l])) l = escolher(estado, ativas);
        criarInimigo(estado, estado.capitulo === 2 ? 'corpoSeco' : 'curupira', l, Math.min(COLUNAS + 0.2, e.x + 0.4));
      }
      evento(estado, 'chamado', { inimigo: e });
    }
    // cantiga de ninar: as plantas de um caminho cochilam
    e.cantigaT -= dt;
    if (e.cantigaT <= 0) {
      e.cantigaT = CUCA_CANTIGA;
      var comPlanta = linhasAtivasLista(estado).filter(function (ln) {
        return estado.plantas.some(function (p) { return p.linha === ln && !PLANTAS[p.tipo].usoUnico; });
      });
      if (comPlanta.length) {
        var lc = escolher(estado, comPlanta);
        for (var k = 0; k < estado.plantas.length; k++) {
          var pk = estado.plantas[k];
          if (pk.linha === lc && !PLANTAS[pk.tipo].usoUnico) pk.dormindo = Math.max(pk.dormindo, CUCA_COCHILO);
        }
        evento(estado, 'cantiga', { inimigo: e, linha: lc });
      }
    }
  }

  function atualizarQuibungo(estado, e, alvo, dt) {
    if (alvo.tipo === 'mandacaru') {
      removerPlanta(estado, alvo);
      evento(estado, 'amassou', { inimigo: e, planta: alvo });
      return;
    }
    if (alvo.tipo === 'abobora') {
      // não consegue engolir a Abóbora: morde forte a cada 2 s
      e.estado = 'comendo';
      e.golpeT -= dt;
      if (e.golpeT <= 0) {
        e.golpeT = QUIBUNGO_INTERVALO;
        e.atacando = 0.35;
        alvo.vida -= QUIBUNGO_MORDIDA;
        evento(estado, 'golpe', { inimigo: e, planta: alvo });
        if (alvo.vida <= 0) { removerPlanta(estado, alvo); e.estado = 'andando'; }
      }
      return;
    }
    e.estado = 'virando';
    e.viraT = QUIBUNGO_VIRA;
    e.alvo = alvo;
    evento(estado, 'virando', { inimigo: e, planta: alvo });
  }

  // planta logo atrás de outra, na direção da casa (para o fogo da Cabra-Cabriola)
  function plantaAtras(estado, alvo, e) {
    var melhor = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p === alvo || p.linha !== alvo.linha || !podeAtacar(e, p) || p.col >= alvo.col) continue;
      if (!melhor || p.col > melhor.col) melhor = p;
    }
    return melhor && alvo.col - melhor.col <= 1 ? melhor : null;
  }
  function hipnotizar(estado, e, guarana) {
    removerPlanta(estado, guarana);
    e.hipnotizado = true;
    e.dir = 1;
    e.estado = 'andando';
    e.lento = 0;
    evento(estado, 'hipnotizou', { inimigo: e, planta: guarana });
  }
  // Pisadeira: não come planta; a cada 5 s pula na planta da frente e ela dorme 6 s
  function atualizarPisadeira(estado, e, dt) {
    if (e.estado === 'pisando') {
      e.pisandoT -= dt;
      if (e.pisandoT <= 0) e.estado = 'andando';
      return;
    }
    e.estado = 'andando';
    e.pisaT -= dt;
    if (e.pisaT <= 0) {
      var alvo = null;
      for (var i = 0; i < estado.plantas.length; i++) {
        var p = estado.plantas[i];
        if (p.linha !== e.linha || PLANTAS[p.tipo].usoUnico || p.tipo === 'gameleira' || desativada(p)) continue;
        // a planta em que ela está em cima ou a da frente (até 1 casa)
        if (p.col + 1.05 >= e.x - 1 && p.col <= e.x && (!alvo || p.col > alvo.col)) alvo = p;
      }
      if (alvo) {
        e.pisaT = PISA_INTERVALO;
        e.estado = 'pisando';
        e.pisandoT = PISA_DURACAO;
        e.atacando = 0.35;
        alvo.dormindo = Math.max(alvo.dormindo, PISA_SONO);
        evento(estado, 'pisou', { inimigo: e, planta: alvo });
        return;
      }
    }
    e.x -= velocidadeDe(e) * dt;
  }

  /* --- lendas do Capítulo 3 --- */
  function aplicarIdade(e, est) {
    e.etapa = est;
    e.vel = VEL_NORMAL * BARBA[est].vel;
    e.mordida = BARBA[est].mordida;
  }
  function atualizarBarba(estado, e, dt) {
    e.idadeBarba += dt;
    var est = e.idadeBarba >= BARBA_VELHO ? 2 : e.idadeBarba >= BARBA_ADULTO ? 1 : 0;
    if (est !== e.etapa) { aplicarIdade(e, est); evento(estado, 'barbaCresceu', { inimigo: e, etapa: est }); }
  }
  function atualizarCuia(estado, e) {
    var dentro = e.x < COLUNAS;
    var m = dentro && (e.idade % CUIA_CICLO) >= CUIA_CICLO - CUIA_MERGULHO;
    if (m !== !!e.mergulhado) { e.mergulhado = m; evento(estado, m ? 'mergulhou' : 'voltouTona', { inimigo: e }); }
  }
  function atualizarBoto(estado, e) {
    if (!e.homem && e.chapeu > 0 && e.x <= BOTO_SALTA && ehRio(estado, e.linha)) {
      // pula para a margem do lado e vira moço de terno branco
      e.homem = true;
      e.linha = margemVizinha(e.linha);
      e.estado = 'andando';
      evento(estado, 'botoVirou', { inimigo: e });
    } else if (e.homem && e.chapeu <= 0) {
      // caiu o chapéu: volta correndo pro rio
      e.homem = false;
      e.linha = rioVizinho(e.linha);
      e.estado = 'andando';
      evento(estado, 'botoVoltou', { inimigo: e });
    }
  }
  // Minhocão: debaixo da terra até a primeira planta; a Mandioca puxa ele antes
  function atualizarMinhocao(estado, e) {
    var raiz = null, frente = null;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.linha !== e.linha) continue;
      if (p.tipo === 'mandioca' && !desativada(p) && e.x >= p.col && e.x - (p.col + 1) <= MANDIOCA_RAIZ) raiz = p;
      if (e.x <= p.col + 1.1 && e.x >= p.col + 0.3 && (!frente || p.col > frente.col)) frente = p;
    }
    if (raiz) {
      e.cavando = false;
      e.vida -= PLANTAS.mandioca.puxa;
      e.flash = 0.12;
      evento(estado, 'puxouMinhocao', { inimigo: e, planta: raiz });
      if (e.vida <= 0) matar(estado, e);
    } else if (frente) {
      e.cavando = false;
      frente.vida -= MINHOCAO_TREMOR;
      evento(estado, 'tremor', { inimigo: e, planta: frente });
      if (frente.vida <= 0 && estado.plantas.indexOf(frente) >= 0) removerPlanta(estado, frente);
    }
    if (!e.cavando) evento(estado, 'minhocaoSaiu', { inimigo: e });
  }
  // Cobra Norato: rabada nas plantas dos caminhos do lado, na mesma coluna (uma vez cada)
  function atualizarNorato(estado, e) {
    if (e.x >= COLUNAS) return;
    for (var i = estado.plantas.length - 1; i >= 0; i--) {
      var p = estado.plantas[i];
      if (!p || Math.abs(p.linha - e.linha) !== 1 || e.chicoteados[p.id]) continue;
      if (e.x >= p.col && e.x < p.col + 1) {
        e.chicoteados[p.id] = true;
        if (PLANTAS[p.tipo].semVida) continue;
        p.vida -= NORATO_CHICOTE;
        e.atacando = 0.35;
        evento(estado, 'rabada', { inimigo: e, planta: p });
        if (p.vida <= 0) removerPlanta(estado, p);
      }
    }
  }
  // engole a vitória-régia inteira (com a planta de cima)
  function engolirVitoria(estado, e, vit) {
    var cima = plantaEm(estado, vit.linha, vit.col);
    tirarPlanta(estado, vit);
    evento(estado, 'engoliu', { inimigo: e, planta: vit, cima: cima !== vit ? cima : null });
  }
  function atualizarBoiuna(estado, e, dt) {
    if (!e.furiosa && e.vida < e.vidaMax / 2) {
      e.furiosa = true;
      e.engoleT *= BOIUNA_FURIA; e.chamaT *= BOIUNA_FURIA; e.ondaT *= BOIUNA_FURIA;
      evento(estado, 'furiosa', { inimigo: e });
    }
    if (e.x > COLUNAS - 0.2) return;
    var f = e.furiosa ? BOIUNA_FURIA : 1;
    e.engoleT -= dt;
    if (e.engoleT <= 0) {
      e.engoleT = BOIUNA_ENGOLE * f;
      var alvo = null;
      for (var i = 0; i < estado.plantas.length; i++) {
        var p = estado.plantas[i];
        if (p.tipo === 'vitoria' && (p.linha === e.linha || p.linha === e.linha + 1) && p.col < e.x && (!alvo || p.col > alvo.col)) alvo = p;
      }
      if (alvo) { e.atacando = 0.5; engolirVitoria(estado, e, alvo); }
    }
    e.chamaT -= dt;
    if (e.chamaT <= 0) {
      e.chamaT = BOIUNA_CHAMA * f;
      var margens = [margemVizinha(e.linha), margemVizinha(e.linha + 1)];
      for (var k = 0; k < 2; k++) criarInimigo(estado, 'caboclo', margens[k], Math.min(COLUNAS + 0.2, e.x + 0.4));
      evento(estado, 'chamado', { inimigo: e });
    }
    e.ondaT -= dt;
    if (e.ondaT <= 0) {
      e.ondaT = BOIUNA_ONDA * f;
      for (var j = estado.plantas.length - 1; j >= 0; j--) {
        var q = estado.plantas[j];
        if (!q || !ehRio(estado, q.linha) || PLANTAS[q.tipo].semVida) continue;
        q.vida -= BOIUNA_DANO_ONDA;
        if (q.vida <= 0 && estado.plantas.indexOf(q) >= 0) removerPlanta(estado, q);
      }
      evento(estado, 'ondaBoiuna', { inimigo: e });
    }
  }

  /* --- Capítulo 4: Floresta Amazônica --- */
  // o Rolo-Compressor do Coronel ocupa as colunas 7–8 dos caminhos 1–3
  function coronelVivo(estado) {
    var c = estado.chefe;
    return c && c.tipo === 'coronel' && vivo(c) ? c : null;
  }
  function casaDoRolo(estado, l, c) {
    var k = coronelVivo(estado);
    return !!k && l >= k.linha && l <= k.linha + 2 && c >= CORONEL_X;
  }
  function pocaEm(estado, l, c) {
    for (var i = 0; i < estado.pocas.length; i++) if (estado.pocas[i].linha === l && estado.pocas[i].col === c) return estado.pocas[i];
    return null;
  }
  // poça de látex: gruda cada lenda uma vez só, por 3 s; some depois de grudar 3
  function pisarNoLatex(estado, e) {
    if (e.grudou || e.voando || e.dir > 0 || e.hipnotizado || INIMIGOS[e.tipo].chefe || e.x >= COLUNAS) return;
    var pc = pocaEm(estado, e.linha, Math.floor(e.x));
    if (!pc) return;
    e.grudou = true;
    e.grudadoT = LATEX_GRUDA;
    if (e.estado === 'comendo') e.estado = 'andando';
    pc.usos++;
    if (pc.usos >= LATEX_USOS) estado.pocas.splice(estado.pocas.indexOf(pc), 1);
    evento(estado, 'grudou', { inimigo: e, poca: pc, acabou: pc.usos >= LATEX_USOS });
  }
  function assustar(estado, p, t) {
    if (PLANTAS[p.tipo].usoUnico || p.tipo === 'samauma') return false;
    p.susto = Math.max(p.susto || 0, t);
    return true;
  }
  // Pé de Garrafa: grito que assusta as plantas em 3×3 à frente dele
  function gritarGarrafa(estado, e, dt) {
    if (e.x >= COLUNAS) return;
    e.gritoT -= dt;
    if (e.gritoT > 0) return;
    e.gritoT = GARRAFA_GRITO;
    var c0 = Math.floor(e.x) - 1, n = 0;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (Math.abs(p.linha - e.linha) <= 1 && Math.abs(p.col - c0) <= 1 && assustar(estado, p, SUSTO)) n++;
    }
    e.atacando = 0.5;
    evento(estado, 'grito', { inimigo: e, linha: e.linha, col: c0, assustadas: n });
  }
  // Anhangá: some e aparece 2 casas à frente; não passa por cima do Jatobá Blindado
  function saltarAnhanga(estado, e, dt) {
    if (e.x >= COLUNAS - 0.2) return;
    e.saltoT -= dt;
    if (e.saltoT > 0) return;
    e.saltoT = ANHANGA_SALTO;
    var de = e.x, para = e.x - ANHANGA_CASAS;
    for (var i = 0; i < estado.plantas.length; i++) {
      var p = estado.plantas[i];
      if (p.tipo === 'jatoba' && p.linha === e.linha && p.col + 1 <= de + 0.05 && p.col + 1 > para) para = Math.max(para, p.col + 1.05);
    }
    if (para >= de - 0.1) { evento(estado, 'anhangaBarrado', { inimigo: e }); return; }
    e.x = para;
    e.estado = 'andando';
    evento(estado, 'anhangaSumiu', { inimigo: e, de: de, para: para });
  }
  // Curupira Ancião: chama 2 Curupiras a cada 15 s
  function chamarNetos(estado, e, dt) {
    if (e.x > COLUNAS - 0.2) return;
    e.chamaT -= dt;
    if (e.chamaT > 0) return;
    e.chamaT = ANCIAO_CHAMA;
    var ativas = linhasAtivasLista(estado);
    for (var i = 0; i < 2; i++) {
      var l = e.linha + (i === 0 ? -1 : 1);
      if (!(l >= 0 && l < estado.linhas.length && estado.linhas[l])) l = escolher(estado, ativas);
      criarInimigo(estado, 'curupira', l, Math.min(COLUNAS + 0.2, e.x + 0.4));
    }
    evento(estado, 'chamado', { inimigo: e });
  }
  // Curupira Ancião: tiro reto no caminho dele, na frente dele, tem 50% de chance de ir para o caminho do lado
  function desviarTiro(estado, pr, p) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (e.tipo !== 'curupiraAnciao' || !vivo(e) || e.linha !== p.linha || e.x >= COLUNAS || e.x <= p.col) continue;
      if (aleatorio(estado) >= ANCIAO_DESVIO) return false;
      var opc = [];
      if (p.linha - 1 >= 0 && estado.linhas[p.linha - 1]) opc.push(p.linha - 1);
      if (p.linha + 1 < estado.linhas.length && estado.linhas[p.linha + 1]) opc.push(p.linha + 1);
      if (!opc.length) return false;
      pr.linha = escolher(estado, opc);
      pr.y = pr.linha;
      evento(estado, 'desviou', { planta: p, inimigo: e, para: pr.linha });
      return true;
    }
    return false;
  }
  // Mapinguari Gigante: rugido que faz as plantas do caminho dele pararem 2 s
  function rugirMapinguari(estado, e, dt) {
    if (e.x >= COLUNAS) return;
    e.rugidoT -= dt;
    if (e.rugidoT > 0) return;
    e.rugidoT = MAPINGUARI_RUGIDO;
    var n = 0;
    for (var i = 0; i < estado.plantas.length; i++) if (estado.plantas[i].linha === e.linha && assustar(estado, estado.plantas[i], SUSTO)) n++;
    e.atacando = 0.6;
    evento(estado, 'rugido', { inimigo: e, linha: e.linha, assustadas: n });
  }
  // ouriço da Castanheira: arco por cima de tudo, acerta até lenda voando
  function alvoArco(e) {
    return atingivel(e) && !e.hipnotizado && !e.cavando && !e.mergulhado && !e.acordada && !INIMIGOS[e.tipo].imuneTiro && e.dir < 0;
  }
  function cobreLinha(e, l) {
    return e.linha === l || ((e.duas || e.tres) && e.linha + 1 === l) || (e.tres && e.linha + 2 === l);
  }
  function alvoDoArco(estado, l, xMin) {
    // quem está voando vem primeiro (só a Castanheira e poucas outras alcançam), depois o mais perto
    var melhor = null;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (!alvoArco(e) || !cobreLinha(e, l) || e.x < xMin || e.x >= COLUNAS + 0.1) continue;
      if (!melhor || (!!e.voando !== !!melhor.voando ? e.voando : e.x < melhor.x)) melhor = e;
    }
    return melhor;
  }
  function lancarOurico(estado, p) {
    var alvo = alvoDoArco(estado, p.linha, p.col + 0.2);
    if (!alvo) return;
    var pr = estado.poolProjeteis.length ? estado.poolProjeteis.pop() : {};
    pr.id = estado.proximoId++; pr.linha = p.linha; pr.y = p.linha; pr.tipo = p.tipo; pr.dano = PLANTAS[p.tipo].dano;
    pr.arco = true; pr.guiado = false; pr.dir = 1; pr.pegaPapao = false; pr.lento = 0; pr.restam = 1;
    pr.alvo = alvo; pr.x0 = p.col + 0.6; pr.x = pr.x0; pr.x1 = alvo.x; pr.t = 0;
    pr.total = Math.max(0.5, Math.min(1.1, 0.45 + (alvo.x - pr.x0) * 0.08)); pr.altura = 0;
    estado.projeteis.push(pr);
    p.ultimaAcao = estado.tempo;
    evento(estado, 'tiro', { planta: p, arco: true });
  }
  function moverOurico(estado, pr, dt) {
    pr.t += dt;
    var k = Math.min(1, pr.t / pr.total);
    if (pr.alvo && alvoArco(pr.alvo) && cobreLinha(pr.alvo, pr.linha)) pr.x1 = pr.alvo.x;
    pr.x = pr.x0 + (pr.x1 - pr.x0) * k;
    pr.altura = Math.sin(k * Math.PI);
    if (k < 1) return false;
    var a = pr.alvo && alvoArco(pr.alvo) && cobreLinha(pr.alvo, pr.linha) ? pr.alvo : null;
    if (!a) {
      var md = 0.6;
      for (var i = 0; i < estado.inimigos.length; i++) {
        var e = estado.inimigos[i];
        if (alvoArco(e) && cobreLinha(e, pr.linha) && Math.abs(e.x - pr.x1) < md) { md = Math.abs(e.x - pr.x1); a = e; }
      }
    }
    if (a) {
      ferir(estado, a, pr.dano * (a.voando ? (PLANTAS[pr.tipo].voandoX || 1) : 1), false, false, true);
      evento(estado, 'acerto', { inimigo: a, linha: pr.linha, x: pr.x1, projetil: pr.tipo });
    } else evento(estado, 'ouricoCaiu', { linha: pr.linha, x: pr.x1 });
    return true;
  }
  // casas vazias para o asfalto novo (sem planta, sem asfalto, fora do Rolo)
  function casasLivres(estado, c0, c1) {
    var r = [];
    for (var l = 0; l < estado.linhas.length; l++) {
      if (!estado.linhas[l]) continue;
      for (var c = c0; c <= c1; c++) {
        if (!plantaEm(estado, l, c) && !asfaltoEm(estado, l, c) && !casaDoRolo(estado, l, c) && !tocoEm(estado, l, c)) r.push({ linha: l, col: c });
      }
    }
    return r;
  }
  function sortearCasas(estado, lista, n) {
    var r = [];
    while (r.length < n && lista.length) r.push(lista.splice(Math.floor(aleatorio(estado) * lista.length), 1)[0]);
    return r;
  }
  // asfalta as casas (nunca uma casa com planta; na chuva o asfalto novo não pega)
  function asfaltar(estado, casas) {
    var feitas = [];
    if (estado.chovendo) return feitas;
    for (var i = 0; i < casas.length; i++) {
      var cs = casas[i];
      if (plantaEm(estado, cs.linha, cs.col) || asfaltoEm(estado, cs.linha, cs.col) || casaDoRolo(estado, cs.linha, cs.col)) continue;
      estado.asfalto[cs.linha * COLUNAS + cs.col] = true;
      feitas.push(cs);
    }
    if (feitas.length) estado.asfaltoVersao++;
    return feitas;
  }
  // chuva amazônica e Rolo de obra no fundo (a partir da fase 6)
  function atualizarFloresta(estado) {
    var ch = estado.chuva;
    if (ch && estado.base != null) {
      var t = estado.tempo - estado.base;
      if (!ch.ativa && ch.idx < ch.tempos.length) {
        var hora = ch.tempos[ch.idx];
        if (!ch.avisado && t >= hora - CHUVA_AVISO) { ch.avisado = true; evento(estado, 'avisoChuva', { fala: 'Lá vem chuva!' }); }
        if (t >= hora) { ch.ativa = true; ch.ate = estado.tempo + CHUVA_DURA; ch.mudou = estado.tempo; evento(estado, 'chuva', {}); }
      } else if (ch.ativa && estado.tempo >= ch.ate) {
        ch.ativa = false; ch.avisado = false; ch.idx++; ch.mudou = estado.tempo;
        evento(estado, 'estiou', {});
      }
    }
    estado.chovendo = !!(ch && ch.ativa);
    var ro = estado.roloObra;
    if (ro && estado.base != null && !estado.coronelDerrotado) {
      var t2 = estado.tempo - estado.base;
      if (!ro.aviso && t2 >= ro.proximo - ROLO_OBRA_AVISO) {
        var livres = casasLivres(estado, 4, COLUNAS - 1);
        if (livres.length < ROLO_OBRA_CASAS) livres = casasLivres(estado, 2, COLUNAS - 1);
        ro.aviso = { casas: sortearCasas(estado, livres, ROLO_OBRA_CASAS), ate: estado.base + ro.proximo };
        evento(estado, 'avisoRolo', { casas: ro.aviso.casas });
      }
      if (ro.aviso && estado.tempo >= ro.aviso.ate) {
        var feitas = asfaltar(estado, ro.aviso.casas);
        evento(estado, 'rolo', { casas: feitas, chuva: estado.chovendo });
        ro.aviso = null; ro.proximo += ro.intervalo; ro.passou = estado.tempo;
      }
    }
  }
  // o chefão final: escolhe um ataque de cada vez, com aviso antes
  function atualizarCoronel(estado, e, dt) {
    if (!e.furiosa && e.vida < e.vidaMax / 2) {
      e.furiosa = true;
      e.ataqueT = Math.min(e.ataqueT, CORONEL_FURIOSO);
      evento(estado, 'furiosa', { inimigo: e });
    }
    if (e.discursoT > 0) e.discursoT = Math.max(0, e.discursoT - dt);
    if (e.avancoT > 0) e.avancoT = Math.max(0, e.avancoT - dt);
    if (e.atacando > 0) e.atacando = Math.max(0, e.atacando - dt);
    if (e.aviso) {
      e.aviso.t -= dt;
      if (e.aviso.t <= 0) {
        var tp = e.aviso.tipo;
        e.aviso = null;
        ataqueCoronel(estado, e, tp);
        e.ataqueT = e.furiosa ? CORONEL_FURIOSO : CORONEL_ATAQUE;
      }
      return;
    }
    if (e.discursoT > 0) return;
    e.ataqueT -= dt;
    if (e.ataqueT > 0) return;
    var opc = ATAQUES_CORONEL.filter(function (a) { return a !== e.ultimoAtaque; });
    var tipo = escolher(estado, opc);
    e.ultimoAtaque = tipo;
    var dur = tipo === 'roloFrente' ? CORONEL_AVISO_ROLO : CORONEL_AVISO;
    e.aviso = { tipo: tipo, t: dur, total: dur };
    evento(estado, 'avisoCoronel', { inimigo: e, ataque: tipo });
  }
  function ataqueCoronel(estado, e, tipo) {
    var i;
    e.atacando = 0.6;
    if (tipo === 'santinhos') {
      var cand = estado.plantas.filter(function (p) { return !PLANTAS[p.tipo].usoUnico && p.tipo !== 'samauma' && !desativada(p); });
      var alvos = [];
      while (alvos.length < SANTINHO_PLANTAS && cand.length) alvos.push(cand.splice(Math.floor(aleatorio(estado) * cand.length), 1)[0]);
      for (i = 0; i < alvos.length; i++) alvos[i].santinho = SANTINHO;
      evento(estado, 'santinhos', { inimigo: e, plantas: alvos });
    } else if (tipo === 'carroDeSom') {
      var pool = POOL_CAP4, ativas = linhasAtivasLista(estado), chamadas = [];
      for (i = 0; i < CARRO_DE_SOM; i++) chamadas.push(criarInimigo(estado, escolher(estado, pool), escolher(estado, ativas), X_ENTRADA + aleatorio(estado) * 0.3));
      evento(estado, 'carroDeSom', { inimigo: e, lendas: chamadas, fala: 'Coronel, Coronel, cimenta até o céu!' });
    } else if (tipo === 'roloFrente') {
      e.avancoT = 1.6;
      var esmagadas = [];
      for (i = estado.plantas.length - 1; i >= 0; i--) {
        var p = estado.plantas[i];
        if (!p || p.linha < e.linha || p.linha > e.linha + 2 || p.col < 5 || p.col > 6) continue;
        if (p.tipo === 'jatoba') {
          // o Jatobá Blindado não é esmagado: só perde 2000 de vida
          p.vida -= ROLO_JATOBA;
          if (p.vida <= 0) { removerPlanta(estado, p); esmagadas.push(p); }
        } else if (p.tipo !== 'vitoria' || !plantaEm(estado, p.linha, p.col) || plantaEm(estado, p.linha, p.col) === p) {
          removerPlanta(estado, p); esmagadas.push(p);
        }
      }
      evento(estado, 'roloFrente', { inimigo: e, esmagadas: esmagadas });
    } else if (tipo === 'asfaltoQuente') {
      var casas = asfaltar(estado, sortearCasas(estado, casasLivres(estado, 0, COLUNAS - 1), ASFALTO_QUENTE));
      evento(estado, 'asfaltoQuente', { inimigo: e, casas: casas, chuva: estado.chovendo });
    } else if (tipo === 'discurso') {
      e.discursoT = DISCURSO;
      estado.discursoAte = estado.tempo + DISCURSO;
      evento(estado, 'discurso', { inimigo: e, fala: 'Prometo asfalto pra todos!' });
    }
  }
  // o Berrante quebrou: as lendas acordam do feitiço e voltam para a mata
  function derrotarCoronel(estado, k) {
    estado.coronelDerrotado = true;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (e === k || !vivo(e)) continue;
      e.acordada = true; e.hipnotizado = false; e.paralisado = 0; e.grudadoT = 0; e.voando = false; e.estado = 'andando'; e.dir = 1;
    }
    estado.fila.length = 0;
    estado.ondaIdx = estado.ondas.length;
    estado.onda1.fim = true;
    estado.pocas.length = 0;
    evento(estado, 'berranteQuebrou', { inimigo: k });
  }

  function atualizarInimigo(estado, e, dt) {
    e.idade += dt;
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
    if (e.estado === 'morrendo') { e.morteT -= dt; return; }
    if (e.acordada) {
      // acordou do feitiço do Berrante: volta para a mata, sem atacar ninguém
      e.estado = 'andando'; e.dir = 1;
      e.x += VEL_NORMAL * 1.5 * dt;
      if (e.x > COLUNAS + 0.8) { e.estado = 'fugiu'; e.morreuEm = estado.tempo; }
      return;
    }
    if (e.estado === 'sombra') {
      // Bicho-Papão: a sombra aparece antes, depois ele sai de debaixo da cama
      e.sombraT -= dt;
      if (e.sombraT <= 0) { e.estado = 'andando'; evento(estado, 'papaoSaiu', { inimigo: e }); }
      return;
    }
    if (e.paralisado > 0) {
      e.paralisado = Math.max(0, e.paralisado - dt);
      if (e.paralisado === 0) { e.lento = Math.max(e.lento, e.lentoDepois); e.lentoDepois = 0; }
      return;
    }
    if (e.estado === 'pousando') {
      e.pousoT -= dt;
      if (e.pousoT <= 0) { e.estado = 'andando'; evento(estado, 'pousou', { inimigo: e }); }
      return;
    }
    if (e.estado === 'caido') {
      e.caidoT -= dt;
      if (e.caidoT <= 0) {
        e.vida = Math.round(e.vidaMax * 0.5);
        e.estado = 'andando';
        evento(estado, 'ressuscitou', { inimigo: e });
      }
      return;
    }
    if (e.tipo === 'coronel') { atualizarCoronel(estado, e, dt); return; }
    if (estado.capitulo === 4) {
      // asfalto (+20%), lama da chuva (-20%) e o discurso do Coronel (+50%)
      var fc = 1;
      if (!e.voando) {
        if (asfaltoEm(estado, e.linha, Math.floor(e.x))) fc *= ASFALTO_VEL;
        if (estado.chovendo) fc *= CHUVA_VEL;
      }
      if (estado.discursoAte > estado.tempo) fc *= DISCURSO_VEL;
      e.fatorChao = fc;
      if (estado.pocas.length) pisarNoLatex(estado, e);
    }
    if (e.grudadoT > 0) { e.grudadoT = Math.max(0, e.grudadoT - dt); return; }
    if (e.lento > 0) e.lento = Math.max(0, e.lento - dt);
    if (e.atacando > 0) e.atacando = Math.max(0, e.atacando - dt);
    if (e.tipo === 'matinta' && e.voando && e.x < 1) { e.voando = false; evento(estado, 'matintaPousou', { inimigo: e }); }
    if (e.tipo === 'peDeGarrafa') gritarGarrafa(estado, e, dt);
    if (e.tipo === 'anhanga') saltarAnhanga(estado, e, dt);
    if (e.tipo === 'curupiraAnciao') chamarNetos(estado, e, dt);
    if (e.tipo === 'mapinguari') rugirMapinguari(estado, e, dt);

    if (e.tipo === 'bebado' && !e.sobrio) {
      if (dentroDeBoldo(estado, e)) {
        ficarSobrio(estado, e);
      } else {
        e.timerTroca -= dt;
        if (e.timerTroca <= 0) {
          e.timerTroca = INTERVALO_BEBADO;
          if (e.estado === 'andando') trocarLinhaBebado(estado, e);
        }
      }
    }
    if (e.tipo === 'barbaRuiva') atualizarBarba(estado, e, dt);
    if (e.tipo === 'cabecaCuia') atualizarCuia(estado, e);
    if (e.tipo === 'boto') atualizarBoto(estado, e);
    if (e.tipo === 'minhocao' && e.cavando) atualizarMinhocao(estado, e);
    if (e.tipo === 'cobraNorato') atualizarNorato(estado, e);
    if (e.tipo === 'boiuna') atualizarBoiuna(estado, e, dt);
    if (e.tipo === 'iara') {
      var ciclo = e.idade % (IARA_CANTA + IARA_DESCANSA);
      var cantava = e.cantando;
      e.cantando = e.x < COLUNAS && ciclo < IARA_CANTA;
      if (e.cantando && !cantava) evento(estado, 'canto', { inimigo: e });
    }
    if (e.tipo === 'lobisomem' && !e.lobo && e.vida < e.vidaMax / 2) {
      e.lobo = true;
      e.vel = VEL_LOBO;
      evento(estado, 'uivo', { inimigo: e });
    }
    if (e.tipo === 'cuca') atualizarCuca(estado, e, dt);
    if (e.tipo === 'saciRedemoinho') atualizarChefe(estado, e, dt);

    if (e.hipnotizado) {
      // ligadão pelo Guaraná: anda para a direita e briga com as outras lendas
      var rival = brigaCom(estado, e);
      if (rival) { e.estado = 'comendo'; ferir(estado, rival, DANO_MORDIDA * dt, true); }
      else {
        e.estado = 'andando';
        e.x += velocidadeDe(e) * dt;
        if (e.x > COLUNAS + 0.8) { e.estado = 'fugiu'; e.morreuEm = estado.tempo; evento(estado, 'fugiu', { inimigo: e }); }
      }
    } else if (e.tipo === 'pisadeira') {
      atualizarPisadeira(estado, e, dt);
    } else if (e.estado === 'virando') {
      e.viraT -= dt;
      if (e.viraT <= 0) {
        var a = e.alvo;
        e.alvo = null;
        if (a && estado.plantas.indexOf(a) >= 0 && a.linha === e.linha && Math.abs(e.x - (a.col + 0.7)) < 0.8) {
          removerPlanta(estado, a);
          evento(estado, 'engoliu', { inimigo: e, planta: a });
          e.estado = 'mastigando';
          e.mastigaT = QUIBUNGO_MASTIGA;
        } else e.estado = 'andando';
      }
    } else if (e.estado === 'mastigando') {
      e.mastigaT -= dt;
      if (e.mastigaT <= 0) e.estado = 'andando';
    } else if (e.estado === 'enrolando') {
      // Comadre Fulozinha esperando o cipó apertar
      e.enrolaT -= dt;
      if (e.enrolaT <= 0) e.estado = 'andando';
    } else if (e.tipo === 'romaozinho' && atualizarRomao(estado, e, dt)) {
      // parado jogando pedra
    } else if (e.fugindo) {
      e.x += VEL_FUGA_SACO * (e.lento > 0 ? 0.5 : 1) * dt;
      if (e.x > COLUNAS + 0.8) {
        e.estado = 'fugiu';
        e.morreuEm = estado.tempo;
        evento(estado, 'fugiu', { inimigo: e, planta: e.saco });
      }
    } else if (e.estado === 'pulando') {
      e.pulo.t += dt;
      var k = Math.min(1, e.pulo.t / DURACAO_PULO);
      e.x = e.pulo.x0 + (e.pulo.x1 - e.pulo.x0) * k;
      if (k >= 1) {
        e.estado = 'andando';
        e.pulou = true;
        e.pulo = null;
        e.vel = VEL_NORMAL;
      }
    } else {
      var alvo = plantaColidindo(estado, e);
      if (alvo) {
        if (e.tipo === 'saci' && !e.pulou && alvo.tipo !== 'jatoba') {
          e.estado = 'pulando';
          e.pulo = { t: 0, x0: e.x, x1: alvo.col + 0.2 };
          evento(estado, 'redemoinho', { inimigo: e });
        } else if (e.tipo === 'quibungo') {
          atualizarQuibungo(estado, e, alvo, dt);
        } else if (e.tipo === 'ipupiara' && ehRio(estado, alvo.linha)) {
          // engole a vitória-régia com a planta de cima e fica 3 s mastigando
          var vit = vitoriaEm(estado, alvo.linha, alvo.col);
          if (vit) engolirVitoria(estado, e, vit);
          else { removerPlanta(estado, alvo); evento(estado, 'engoliu', { inimigo: e, planta: alvo }); }
          e.estado = 'mastigando';
          e.mastigaT = IPUPIARA_MASTIGA;
        } else if (e.tipo === 'homemDoSaco' && !e.saco && alvo.tipo !== 'abobora') {
          ensacar(estado, e, alvo);
        } else if (e.tipo === 'mapinguari' && alvo.tipo === 'mandacaru') {
          removerPlanta(estado, alvo);
          evento(estado, 'amassou', { inimigo: e, planta: alvo });
        } else if (e.tipo === 'fulozinha' && !e.enrolou && !PLANTAS[alvo.tipo].usoUnico) {
          e.enrolou = true;
          alvo.cipo = Math.max(alvo.cipo || 0, FULOZINHA_CIPO);
          e.estado = 'enrolando';
          e.enrolaT = FULOZINHA_CIPO;
          evento(estado, 'cipo', { inimigo: e, planta: alvo });
        } else if (e.tipo === 'mapinguari') {
          e.estado = 'comendo';
          e.golpeT -= dt;
          if (e.golpeT <= 0) {
            e.golpeT = INTERVALO_GOLPE;
            e.atacando = 0.35;
            alvo.vida -= GOLPE_MAPINGUARI;
            evento(estado, 'golpe', { inimigo: e, planta: alvo });
            if (alvo.vida <= 0) { removerPlanta(estado, alvo); e.estado = 'andando'; }
          }
        } else if (e.tipo === 'labatut') {
          // pisão do gigante: elimina na hora (Abóbora, Cabaça e Pequi aguentam 1000)
          if (e.estado !== 'comendo') e.golpeT = Math.min(e.golpeT, 0.6);
          e.estado = 'comendo';
          e.golpeT -= dt;
          if (e.golpeT <= 0) {
            e.golpeT = LABATUT_INTERVALO;
            e.atacando = 0.35;
            if (alvo.tipo === 'abobora' || alvo.tipo === 'pequi' || alvo.tipo === 'cabaca') alvo.vida -= LABATUT_GOLPE_FORTE;
            else alvo.vida = 0;
            evento(estado, 'golpe', { inimigo: e, planta: alvo });
            if (alvo.vida <= 0) { removerPlanta(estado, alvo); e.estado = 'andando'; }
          }
        } else if (alvo.tipo === 'guarana' && !INIMIGOS[e.tipo].chefe) {
          hipnotizar(estado, e, alvo);
        } else {
          if (e.tipo === 'homemDoSaco' && !e.reclamou) {
            e.reclamou = true;
            evento(estado, 'pesada', { inimigo: e, fala: 'Pesada demais, sô!' });
          }
          if (e.tipo === 'mula' && !e.coiceDado) {
            e.coiceDado = true;
            e.atacando = 0.35;
            alvo.vida -= COICE_MULA;
            evento(estado, 'coice', { inimigo: e, planta: alvo });
          }
          if (e.estado !== 'comendo') { evento(estado, 'mordeu', { inimigo: e, planta: alvo }); e.mordidaT = 0; }
          e.estado = 'comendo';
          // cada segundo comendo conta como uma mordida (o Pequi devolve 20 por mordida)
          if (e.mordidaT <= 0) {
            e.mordidaT += MORDIDA_SEG;
            if (alvo.tipo === 'pequi') { ferir(estado, e, PLANTAS.pequi.espinho); evento(estado, 'espinho', { inimigo: e, planta: alvo }); }
          }
          e.mordidaT -= dt;
          alvo.vida -= (e.mordida || INIMIGOS[e.tipo].mordida || DANO_MORDIDA) * dt;
          if (e.tipo === 'boitata') alvo.queimando = FOGO_BOITATA;
          if (e.tipo === 'cabraCabriola') {
            // o fogo pelas ventas pega também a planta de trás
            var segunda = plantaAtras(estado, alvo, e);
            if (segunda) {
              segunda.vida -= DANO_MORDIDA * dt;
              if (segunda.vida <= 0) removerPlanta(estado, segunda);
            }
          }
          if (alvo.vida <= 0) {
            if (estado.plantas.indexOf(alvo) >= 0) removerPlanta(estado, alvo);
            e.estado = 'andando';
          }
        }
      } else {
        var rival2 = brigaCom(estado, e);
        if (rival2) {
          e.estado = 'comendo';
          ferir(estado, rival2, DANO_MORDIDA * dt, true);
        } else {
          e.estado = 'andando';
          e.golpeT = Math.min(e.golpeT, 0.6);
          e.x += e.dir * velocidadeDe(e) * dt;
          if (e.dir > 0 && e.x > COLUNAS + 0.8) { e.estado = 'fugiu'; e.morreuEm = estado.tempo; evento(estado, 'fugiu', { inimigo: e }); }
        }
      }
    }

    // animação suave da troca de caminho
    var d = e.linha - e.linhaVisual;
    var passo = (e.tipo === 'saciRedemoinho' ? 4 : 2.5) * dt;
    e.linhaVisual = Math.abs(d) <= passo ? e.linha : e.linhaVisual + Math.sign(d) * passo;
  }

  /* ---------- plantas ---------- */
  function montarLinhas(estado) {
    var pl = estado.porLinha;
    for (var l = 0; l < pl.length; l++) pl[l].length = 0;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (alvoDeTiro(estado, e) && e.linha >= 0 && e.linha < pl.length) {
        pl[e.linha].push(e);
        // a Boiúna ocupa os dois caminhos do rio; o Rolo do Coronel, três
        if ((e.duas || e.tres) && e.linha + 1 < pl.length) pl[e.linha + 1].push(e);
        if (e.tres && e.linha + 2 < pl.length) pl[e.linha + 2].push(e);
      }
    }
  }

  function temInimigoAFrente(estado, p, alcance) {
    var lista = estado.porLinha[p.linha];
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i];
      if (e.x >= p.col + 0.2 && e.x < COLUNAS + 0.1 && alvoDeTiro(estado, e) && (!alcance || e.x - (p.col + 0.5) <= alcance)) return true;
    }
    return false;
  }
  // Dormideira: alguma lenda a até 2 casas dela, no mesmo caminho?
  function lendaPerto(estado, p, casas) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (atingivel(e) && !e.hipnotizado && e.linha === p.linha && e.x >= p.col - 0.2 && e.x - (p.col + 0.5) <= casas) return true;
    }
    return false;
  }
  // Arruda Siamesa: alguma lenda à frente (cabeça da frente) ou atrás (cabeça de trás) no caminho?
  function lendaNaFrente(estado, p) {
    var lista = estado.porLinha[p.linha];
    for (var i = 0; i < lista.length; i++) { var e = lista[i]; if (e.x >= p.col + 0.2 && e.x < COLUNAS + 0.1) return true; }
    return false;
  }
  // atrás: qualquer lenda (o Bicho-Papão também) que já esteja no gramado, entre a casa e a planta
  function alvoDeTras(e) { return atingivel(e) && !e.hipnotizado && !e.voando && !e.acordada; }
  function lendaAtras(estado, p) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (e.linha === p.linha && alvoDeTras(e) && e.x < p.col + 0.2 && e.x > -0.6) return true;
    }
    return false;
  }
  // uma baforada: projétil que acerta UMA lenda. lado 1 = frente, -1 = trás
  function baforada(estado, p, lado) {
    var def = PLANTAS[p.tipo] || PLANTAS.arrudaSiamesa;
    var pr = estado.poolProjeteis.length ? estado.poolProjeteis.pop() : {};
    pr.id = estado.proximoId++; pr.linha = p.linha; pr.dano = def.dano; pr.tipo = 'arrudaSiamesa';
    pr.lento = 0; pr.dir = lado; pr.pegaPapao = lado < 0; pr.guiado = false; pr.arco = false; pr.restam = 1; if (pr.ja) pr.ja.length = 0;
    pr.x = lado > 0 ? p.col + 0.8 : p.col + 0.2;
    pr.xMax = lado > 0 ? COLUNAS + 0.6 : -0.9;
    estado.projeteis.push(pr);
    if (lado > 0) p.ultimaF = estado.tempo; else p.ultimaT = estado.tempo;
    p.ultimaAcao = estado.tempo;
    evento(estado, 'baforada', { planta: p, lado: lado });
  }
  function atualizarSiamesa(estado, p, dt) {
    var def = PLANTAS[p.tipo];
    // rajadas em andamento
    if (p.rajF > 0) { p.rajFT -= dt; if (p.rajFT <= 0) { p.rajF--; p.rajFT = def.entreBaforadas; baforada(estado, p, 1); } }
    if (p.rajT > 0) { p.rajTT -= dt; if (p.rajTT <= 0) { p.rajT--; p.rajTT = def.entreBaforadas; baforada(estado, p, -1); } }
    // as duas cabeças são independentes
    p.timerF -= dt;
    if (p.timerF <= 0) {
      if (lendaNaFrente(estado, p)) { p.timerF = def.intervalo; baforada(estado, p, 1); p.rajF = def.frente - 1; p.rajFT = def.entreBaforadas; }
      else p.timerF = 0;
    }
    p.timerT -= dt;
    if (p.timerT <= 0) {
      if (lendaAtras(estado, p)) { p.timerT = def.intervalo; baforada(estado, p, -1); p.rajT = def.tras - 1; p.rajTT = def.entreBaforadas; }
      else p.timerT = 0;
    }
  }
  function tremorDeJambu(estado, p) {
    var def = PLANTAS.jambu, n = 0;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (!atingivel(e) || e.x > COLUNAS + 0.5) continue;
      if (e.tipo === 'coronel') { e.paralisado = JAMBU_CORONEL; n++; continue; } // o Coronel só fica 2 s
      e.paralisado = def.paralisa;
      e.lentoDepois = def.lentoDepois;
      n++;
    }
    tirarPlanta(estado, p);
    evento(estado, 'jambu', { linha: p.linha, col: p.col, paralisadas: n });
    return n;
  }

  // Iara cantando encanta as plantas de ataque até 2 casas à frente dela
  function encantada(estado, p) {
    if (!PLANTAS[p.tipo].atira) return false;
    var c = p.col + 0.5;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (e.tipo === 'iara' && vivo(e) && e.cantando && Math.abs(e.linha - p.linha) <= 1 && c <= e.x + 0.5 && e.x - c <= 2) return true;
    }
    return false;
  }

  // Taboa: a lenda mais perto, em qualquer caminho
  function lendaMaisPerto(estado, x, y) {
    var melhor = null, md = Infinity;
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (!alvoDeTiro(estado, e) || e.x >= COLUNAS + 0.1 || e.dir > 0) continue;
      var d = Math.abs(e.x - x) + Math.abs(e.linha + (e.duas ? 0.5 : e.tres ? 1 : 0) - y) * 1.1;
      if (d < md) { md = d; melhor = e; }
    }
    return melhor;
  }
  function atirarEspinhos(estado, p) {
    var def = PLANTAS[p.tipo];
    var alvo = lendaMaisPerto(estado, p.col + 0.5, p.linha);
    for (var k = 0; k < def.espinhos; k++) {
      var pr = estado.poolProjeteis.length ? estado.poolProjeteis.pop() : {};
      pr.id = estado.proximoId++; pr.linha = p.linha; pr.y = p.linha - 0.12 + k * 0.24; pr.x = p.col + 0.5 - k * 0.1;
      pr.dano = def.dano; pr.tipo = p.tipo; pr.dir = 1; pr.pegaPapao = false; pr.lento = 0;
      pr.guiado = true; pr.alvo = alvo; pr.vida = 4; pr.ang = 0; pr.xMax = COLUNAS + 0.6; pr.arco = false; pr.restam = 1;
      estado.projeteis.push(pr);
    }
    p.ultimaAcao = estado.tempo;
    evento(estado, 'tiro', { planta: p });
  }

  function atirar(estado, p) {
    var def = PLANTAS[p.tipo];
    if (def.guiado) return atirarEspinhos(estado, p);
    if (def.arco) return lancarOurico(estado, p);
    var pr = estado.poolProjeteis.length ? estado.poolProjeteis.pop() : {};
    pr.id = estado.proximoId++; pr.linha = p.linha; pr.y = p.linha; pr.x = p.col + 0.75; pr.dano = def.dano; pr.tipo = p.tipo;
    pr.dir = 1; pr.pegaPapao = false; pr.guiado = false; pr.alvo = null; pr.arco = false;
    pr.lento = def.lento || 0;
    pr.restam = def.atravessa || 1; // a lasca do Pau-Brasil atravessa até 2 lendas
    if (!pr.ja) pr.ja = []; pr.ja.length = 0;
    pr.xMax = def.alcance ? p.col + 0.5 + def.alcance + 0.3 : COLUNAS + 0.6;
    desviarTiro(estado, pr, p);
    estado.projeteis.push(pr);
    p.ultimaAcao = estado.tempo;
    evento(estado, 'tiro', { planta: p });
  }

  function atualizarPlanta(estado, p, dt) {
    p.idade += dt;
    if (p.queimando > 0) {
      p.queimando = Math.max(0, p.queimando - dt);
      p.vida -= DANO_FOGO * dt;
      if (p.vida <= 0) { removerPlanta(estado, p); return; }
    }
    if (desativada(p)) return; // zzz (ou boiando na cheia)
    if (p.tipo === 'abobora' || p.tipo === 'cabaca' || p.tipo === 'jatoba') {
      var est = estagioAbobora(p);
      if (est > p.estagio) { p.estagio = est; evento(estado, 'rachou', { planta: p, estagio: est }); }
      return;
    }
    if (p.dormindo > 0) {
      p.dormindo = Math.max(0, p.dormindo - dt);
      return;
    }
    // assustada (grito do Pé de Garrafa, rugido do Mapinguari), enrolada no cipó ou coberta de santinho: não age
    if (p.susto > 0 || p.cipo > 0 || p.santinho > 0) {
      if (p.susto > 0) p.susto = Math.max(0, p.susto - dt);
      if (p.cipo > 0) p.cipo = Math.max(0, p.cipo - dt);
      if (p.santinho > 0) p.santinho = Math.max(0, p.santinho - dt);
      return;
    }
    var def = PLANTAS[p.tipo];
    if (p.tipo === 'samauma') {
      p.timer -= dt;
      if (p.timer <= 0) {
        delete estado.asfalto[p.linha * COLUNAS + p.col];
        estado.asfaltoVersao++;
        tirarPlanta(estado, p);
        evento(estado, 'asfaltoQuebrou', { linha: p.linha, col: p.col });
      }
      return;
    }
    if (p.tipo === 'seringueira') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = 1;
        var temPoca = estado.pocas.some(function (pc) { return pc.dono === p.id; });
        if (!temPoca && p.col + 1 < COLUNAS && !pocaEm(estado, p.linha, p.col + 1)) {
          estado.pocas.push({ id: estado.proximoId++, linha: p.linha, col: p.col + 1, usos: 0, dono: p.id });
          p.ultimaAcao = estado.tempo;
          p.timer = LATEX_DE_NOVO;
          evento(estado, 'latex', { planta: p, linha: p.linha, col: p.col + 1 });
        }
      }
      return;
    }
    if (p.tipo === 'dormideira') {
      var fechar = lendaPerto(estado, p, def.fecha);
      if (fechar !== p.fechada) { p.fechada = fechar; evento(estado, fechar ? 'fechou' : 'abriu', { planta: p }); }
      if (p.fechada) { p.timer = Math.max(p.timer, 0.3); return; }
    }
    if (def.atira) {
      if (p.rajada > 0) {
        p.rajadaT -= dt;
        if (p.rajadaT <= 0) { p.rajada--; p.rajadaT = 0.16; atirar(estado, p); }
      }
      p.timer -= dt;
      if (p.timer <= 0) {
        if (!encantada(estado, p) && (def.guiado ? !!lendaMaisPerto(estado, p.col + 0.5, p.linha) : def.arco ? !!alvoDoArco(estado, p.linha, p.col + 0.2) : temInimigoAFrente(estado, p, def.alcance))) {
          p.timer = def.intervalo;
          atirar(estado, p);
          if (def.rajada) { p.rajada = def.rajada - 1; p.rajadaT = 0.16; }
        } else {
          p.timer = 0;
        }
      }
    } else if (p.tipo === 'ipe') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = PLANTAS.ipe.intervalo;
        p.ultimaAcao = estado.tempo;
        criarSol(estado, p.col + 0.5, p.linha + 0.15, p.linha + 0.55, 'ipe');
      }
    } else if (p.tipo === 'damaDaNoite') {
      if (!p.aberta && p.idade >= def.desabrocha) { p.aberta = true; evento(estado, 'desabrochou', { planta: p }); }
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = def.intervalo;
        p.ultimaAcao = estado.tempo;
        criarSol(estado, p.col + 0.5, p.linha + 0.15, p.linha + 0.55, 'dama', p.aberta ? def.valorAberta : def.valor);
      }
    } else if (p.tipo === 'arrudaSiamesa' || p.tipo === 'arrudaTurbinada') {
      atualizarSiamesa(estado, p, dt);
    } else if (p.tipo === 'ipeSiames') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = def.intervalo;
        p.ultimaAcao = estado.tempo;
        // cada copa faz o seu solzinho
        criarSol(estado, p.col + 0.3, p.linha + 0.1, p.linha + 0.55, 'ipe');
        criarSol(estado, p.col + 0.75, p.linha + 0.15, p.linha + 0.6, 'ipe');
      }
    } else if (p.tipo === 'canhaoPequi') {
      if (p.carga > 0) { p.carga = Math.max(0, p.carga - dt); if (p.carga === 0) evento(estado, 'canhaoPronto', { planta: p }); }
    } else if (p.tipo === 'cogumeloSol') {
      p.timer -= dt;
      if (p.timer <= 0) explodirCogumelo(estado, p);
    } else if (p.tipo === 'gameleira') {
      p.timer -= dt;
      if (p.timer <= 0) {
        var toco = tocoEm(estado, p.linha, p.col);
        if (toco) estado.tocos.splice(estado.tocos.indexOf(toco), 1);
        tirarPlanta(estado, p);
        evento(estado, 'tocoSumiu', { linha: p.linha, col: p.col });
      }
    } else if (p.tipo === 'jambu') {
      p.timer -= dt;
      if (p.timer <= 0) tremorDeJambu(estado, p);
    } else if (p.tipo === 'pequi') {
      var ep = estagioAbobora(p);
      if (ep > p.estagio) { p.estagio = ep; evento(estado, 'rachou', { planta: p, estagio: ep }); }
    } else if (p.tipo === 'jaca') {
      p.timer -= dt;
      if (p.timer <= 0) explodirJaca(estado, p);
    } else if (p.tipo === 'aguape') {
      // a primeira lenda que chega na casa dele é puxada pro fundo (chefona não)
      for (var ia = 0; ia < estado.inimigos.length; ia++) {
        var ea = estado.inimigos[ia];
        if (atingivel(ea) && !ea.hipnotizado && !ea.voando && !INIMIGOS[ea.tipo].chefe && ea.linha === p.linha && ea.x >= p.col - 0.05 && ea.x <= p.col + 0.9) {
          matar(estado, ea, true);
          tirarPlanta(estado, p);
          evento(estado, 'aguape', { planta: p, inimigo: ea, linha: p.linha, col: p.col });
          return;
        }
      }
    } else if (p.tipo === 'leque') {
      p.timer -= dt;
      if (p.timer <= 0) abanarLeque(estado, p);
    } else if (p.tipo === 'pimenta') {
      p.timer -= dt;
      if (p.timer <= 0) queimarLinha(estado, p);
    } else if (p.tipo === 'boldo') {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.timer = PLANTAS.boldo.intervalo;
        p.ultimaAcao = estado.tempo;
        curarBoldo(estado, p);
      }
    } else if (p.tipo === 'inhame') {
      if (!p.armado) {
        p.timer -= dt;
        if (p.timer <= 0) { p.armado = true; evento(estado, 'armou', { planta: p }); }
      } else {
        for (var i = 0; i < estado.inimigos.length; i++) {
          if (noInhame(p, estado.inimigos[i])) { explodirInhame(estado, p); return; }
        }
      }
    } else if (p.tipo === 'mandacaru') {
      for (var j = 0; j < estado.inimigos.length; j++) {
        var e = estado.inimigos[j];
        if (atingivel(e) && !e.voando && e.linha === p.linha && e.x >= p.col - 0.1 && e.x <= p.col + 1.0) {
          var antes = Math.floor(e.idade * 3);
          ferir(estado, e, PLANTAS.mandacaru.dps * dt, true);
          if (vivo(e) && Math.floor((e.idade + dt) * 3) !== antes) e.flash = 0.08;
        }
      }
    }
  }

  function atualizarCaldeiroes(estado, dt) {
    for (var i = estado.caldeiroes.length - 1; i >= 0; i--) {
      var c = estado.caldeiroes[i];
      c.t -= dt;
      if (c.t <= 0) {
        estado.caldeiroes.splice(i, 1);
        if (estado.plantas.indexOf(c.alvo) >= 0) {
          c.alvo.dormindo = CUCA_SONO;
          evento(estado, 'dormiu', { planta: c.alvo });
        }
      }
    }
  }

  /* ---------- solzinhos ---------- */
  function criarSol(estado, x, y, yAlvo, origem, valor) {
    var s = { id: estado.proximoId++, x: x, y: y, yAlvo: yAlvo, valor: valor || VALOR_SOL, idade: 0, noChao: 0, origem: origem };
    estado.sois.push(s);
    evento(estado, 'solApareceu', { sol: s });
    return s;
  }

  function coletarSol(estado, id) {
    for (var i = 0; i < estado.sois.length; i++) {
      if (estado.sois[i].id === id) {
        var s = estado.sois[i];
        estado.sois.splice(i, 1);
        if (s.moeda) { estado.moedas = (estado.moedas || 0) + s.valor; evento(estado, 'coletouMoeda', { sol: s }); return s.valor; }
        estado.sol += s.valor;
        evento(estado, 'coletou', { sol: s });
        return s.valor;
      }
    }
    return 0;
  }

  function atualizarSois(estado, dt) {
    for (var i = estado.sois.length - 1; i >= 0; i--) {
      var s = estado.sois[i];
      s.idade += dt;
      if (s.y < s.yAlvo) {
        var v = s.origem === 'ceu' ? 0.9 : 1.6;
        s.y = Math.min(s.yAlvo, s.y + v * dt);
      } else {
        s.noChao += dt;
        if (s.noChao > VIDA_SOL) estado.sois.splice(i, 1);
      }
    }
  }

  /* ---------- ondas ---------- */
  function lancarOnda(estado, onda) {
    // as lendas de um grupo chegam uma atrás da outra, com 0,5–1 s entre elas
    var t = estado.tempo;
    for (var i = 0; i < onda.inimigos.length; i++) {
      if (i > 0) t += 0.5 + aleatorio(estado) * 0.5;
      estado.fila.push({ t: t, tipo: onda.inimigos[i], conta: !ehChefe(onda.inimigos[i]) });
    }
    if (onda.final && estado.tocos.length) {
      // na onda final, saem Corpos-Secos dos tocos que sobraram
      for (var k = 0; k < estado.tocos.length; k++) {
        t += 0.3;
        estado.fila.push({ t: t, tipo: 'corpoSeco', conta: true, toco: estado.tocos[k] });
        estado.total++;
      }
    }
    evento(estado, 'onda', { final: onda.final, grande: !!onda.grande, chefe: !!onda.chefe });
  }

  function surgir(estado, tipo) {
    var ativas = linhasAtivasLista(estado);
    if (tipo === 'et') return criarEt(estado, escolher(estado, ativas));
    if (tipo === 'bichoPapao') {
      // sai de debaixo da cama: aparece perto da casa e anda para a direita (nunca no mesmo caminho do anterior)
      var lpOpc = ativas.length > 1 ? ativas.filter(function (x) { return x !== estado.papao.ultimaLinha; }) : ativas;
      var lp = escolher(estado, lpOpc);
      estado.papao.ultimaLinha = lp;
      estado.papao.ultimoT = estado.tempo;
      estado.papao.surgidos++;
      var bp = criarInimigo(estado, 'bichoPapao', lp, 0.3);
      bp.dir = 1;
      bp.estado = 'sombra';
      bp.sombraT = PAPAO_SOMBRA;
      evento(estado, 'sombra', { inimigo: bp });
      return bp;
    }
    // lendas seguidas não repetem o caminho da anterior: a turma vem espalhada
    var habitat = linhasDaLenda(estado, tipo);
    var opcoes = habitat;
    if (habitat.length > 1) {
      opcoes = [];
      for (var i = 0; i < habitat.length; i++) if (habitat[i] !== estado.ultimaLinha) opcoes.push(habitat[i]);
    }
    var linha = INIMIGOS[tipo].chefe ? (INIMIGOS[tipo].duas && estado.agua ? 2 : ativas[Math.floor(ativas.length / 2)]) : escolher(estado, opcoes);
    estado.ultimaLinha = linha;
    return criarInimigo(estado, tipo, linha, X_ENTRADA + aleatorio(estado) * 0.2);
  }

  function papoesVivos(estado) {
    var n = 0;
    for (var i = 0; i < estado.inimigos.length; i++) { var e = estado.inimigos[i]; if (e.tipo === 'bichoPapao' && vivo(e)) n++; }
    return n;
  }
  // o Bicho-Papão espera a vez: no máximo N vivos e 15 s entre um e outro
  function papaoPodeSair(estado) {
    return papoesVivos(estado) < estado.papao.vivosMax && estado.tempo - estado.papao.ultimoT >= PAPAO_INTERVALO;
  }
  function adiarNaFila(estado, f, t) {
    f.t = t;
    var i = 0;
    while (i < estado.fila.length && estado.fila[i].t <= t) i++;
    estado.fila.splice(i, 0, f);
  }
  function atualizarFila(estado) {
    while (estado.fila.length && estado.fila[0].t <= estado.tempo) {
      var f = estado.fila.shift();
      if (f.tipo === 'bichoPapao' && !papaoPodeSair(estado)) {
        adiarNaFila(estado, f, Math.max(estado.tempo + 1, estado.papao.ultimoT + PAPAO_INTERVALO));
        continue;
      }
      if (f.toco) {
        var cs = criarInimigo(estado, f.tipo, f.toco.linha, f.toco.col + 0.5);
        evento(estado, 'saiuDoToco', { inimigo: cs, linha: f.toco.linha, col: f.toco.col });
      } else surgir(estado, f.tipo);
      if (f.conta) estado.lancados++;
    }
  }

  // Onda 1: uma lenda de cada vez; a próxima só 2 s depois da derrota da anterior
  function atualizarOnda1(estado) {
    var o = estado.onda1;
    if (o.fim) return;
    if (o.atual) {
      if (vivo(o.atual)) return;
      o.proxima = (o.atual.morreuEm != null ? o.atual.morreuEm : estado.tempo) + RESPIRO_ONDA1;
      o.atual = null;
      if (o.idx >= o.lista.length) {
        o.fim = true;
        estado.base = estado.tempo;
        evento(estado, 'fimOnda1', {});
        return;
      }
    }
    if (estado.tempo >= o.proxima && o.idx < o.lista.length) {
      o.atual = surgir(estado, o.lista[o.idx++]);
      estado.lancados++;
    }
  }

  function atualizarOndas(estado) {
    atualizarOnda1(estado);
    if (!estado.onda1.fim) return;
    if (estado.modo === 'arraial') { atualizarArraial(estado); atualizarFila(estado); return; }
    while (estado.ondaIdx < estado.ondas.length) {
      var o = estado.ondas[estado.ondaIdx];
      var t = estado.base + o.t;
      if ((o.final || o.grande) && !estado.avisados[estado.ondaIdx] && estado.tempo >= t - 4) {
        estado.avisados[estado.ondaIdx] = true;
        evento(estado, 'turma', { final: o.final });
      }
      if (estado.tempo < t) break;
      lancarOnda(estado, o);
      estado.ondaIdx++;
    }
    atualizarFila(estado);
  }

  /* ---------- Modo Arraial: ondas sem fim ---------- */
  function ondaArraial(n, rnd) {
    var pool = ['curupira', 'saci'];
    if (n >= 3) pool.push('bebado', 'chibamba');
    if (n >= 4) pool.push('papangu', 'romaozinho');
    if (n >= 5) pool.push('homemDoSaco', 'et');
    if (n >= 6) pool.push('boiBumba');
    if (n >= 8) pool.push('quibungo');
    var tam = 2 + Math.floor(n * 1.3);
    var membros = [], soma = 0, i;
    for (i = 0; i < pool.length; i++) soma += PESOS[pool[i]];
    var quib = 0;
    if (n % 5 === 0) membros.push('portaBandeira');
    for (var m = membros.length; m < tam; m++) {
      var r = rnd() * soma;
      for (i = 0; i < pool.length; i++) { r -= PESOS[pool[i]]; if (r <= 0) break; }
      var tipo = pool[Math.min(i, pool.length - 1)];
      if (tipo === 'quibungo' && ++quib > 1 + Math.floor(n / 10)) tipo = 'curupira';
      membros.push(tipo);
    }
    if (n % 10 === 0) membros.splice(Math.floor(membros.length / 2), 0, 'saciRedemoinho');
    return { inimigos: membros, grande: n % 5 === 0, final: false, chefe: n % 10 === 0 };
  }

  function atualizarArraial(estado) {
    var a = estado.arraial;
    var vivos = 0;
    for (var i = 0; i < estado.inimigos.length; i++) if (vivo(estado.inimigos[i])) vivos++;
    if (!a.proxima) a.proxima = estado.tempo + 4;
    var proxima = a.onda + 1;
    if (proxima % 5 === 0 && !estado.avisados[proxima] && estado.tempo >= a.proxima - 4) {
      estado.avisados[proxima] = true;
      evento(estado, 'turma', { final: false, onda: proxima });
    }
    var pronta = estado.tempo >= a.proxima ||
      (a.onda > 1 && vivos === 0 && !estado.fila.length && estado.tempo - a.inicio > 6);
    if (!pronta) return;
    a.onda = proxima;
    a.inicio = estado.tempo;
    var o = ondaArraial(a.onda, function () { return aleatorio(estado); });
    a.tamanho = o.inimigos.length;
    a.proxima = estado.tempo + (20 + o.inimigos.length * 1.2) * 0.65;
    estado.total += contaNaoChefe(o.inimigos);
    lancarOnda(estado, o);
    evento(estado, 'ondaArraial', { onda: a.onda });
  }

  function progressoOndas(estado) {
    if (estado.modo === 'arraial') {
      var a = estado.arraial;
      if (!a.tamanho) return 0;
      return Math.max(0, Math.min(1, (estado.tempo - a.inicio) / Math.max(1, a.proxima - a.inicio)));
    }
    if (!estado.total) return 1;
    return estado.lancados / estado.total;
  }

  function marcosOndas(estado) {
    var r = [], acc = contaNaoChefe(estado.onda1.lista);
    for (var i = 0; i < estado.ondas.length; i++) {
      if (estado.ondas[i].final || estado.ondas[i].grande) r.push(acc / estado.total);
      acc += contaNaoChefe(estado.ondas[i].inimigos);
    }
    return r;
  }

  /* ---------- carrinho e casa ---------- */
  function carrinhoDaLinha(estado, linha) {
    for (var i = 0; i < estado.carrinhos.length; i++) {
      if (estado.carrinhos[i].linha === linha) return estado.carrinhos[i];
    }
    return null;
  }

  function atualizarCarrinhos(estado, dt) {
    for (var i = 0; i < estado.carrinhos.length; i++) {
      var c = estado.carrinhos[i];
      if (c.estado !== 'correndo') continue;
      c.x += VEL_CARRINHO * dt;
      for (var j = 0; j < estado.inimigos.length; j++) {
        var e = estado.inimigos[j];
        // só pega quem já está no gramado (quem ainda vem chegando pela calçada escapa)
        if (!vivo(e) || e.estado === 'pousando' || e.acordada || !(e.linha === c.linha || ((e.duas || e.tres) && e.linha + 1 === c.linha) || (e.tres && e.linha + 2 === c.linha)) || e.x > c.x + 0.5 || e.x >= COLUNAS + 0.2) continue;
        if (INIMIGOS[e.tipo].chefe && estado.capitulo >= 3) {
          // a Boiúna é grande demais: a canoa só dá uma pancada de 1500
          c.bateu = c.bateu || {};
          if (!c.bateu[e.id]) { c.bateu[e.id] = true; ferir(estado, e, CANOA_DANO_CHEFE, false, true); }
        } else matar(estado, e);
      }
      if (c.x > COLUNAS + 1) c.estado = 'usado';
    }
  }

  function verificarCasa(estado) {
    for (var i = 0; i < estado.inimigos.length; i++) {
      var e = estado.inimigos[i];
      if (!vivo(e) || e.x > X_ACIONA_CARRINHO || e.acordada) continue;
      var c = carrinhoDaLinha(estado, e.linha);
      if (e.duas && !(c && c.estado === 'pronto')) c = carrinhoDaLinha(estado, e.linha + 1);
      if (c && c.estado === 'pronto') {
        c.estado = 'correndo';
        evento(estado, 'carrinho', { linha: c.linha, canoa: c.tipo === 'canoa', fala: c.tipo === 'canoa' ? 'Rema, rema, rema!' : 'Pamonha, pamonha, pamonha!' });
        atualizarCarrinhos(estado, 0);
      } else if (e.x <= X_CASA) {
        estado.status = 'derrota';
        evento(estado, 'derrota', { inimigo: e });
        return;
      }
    }
  }

  // espinho teleguiado da Taboa: vai atrás do alvo; se o alvo sumir, procura outro
  function moverEspinho(estado, pr, dt) {
    pr.vida -= dt;
    if (pr.vida <= 0) return true;
    if (!pr.alvo || !alvoDeTiro(estado, pr.alvo)) pr.alvo = lendaMaisPerto(estado, pr.x, pr.y);
    var a = pr.alvo;
    if (!a) { pr.x += VEL_PROJETIL * dt; return pr.x > COLUNAS + 0.6; }
    var ay = a.linha + (a.duas ? 0.5 : a.tres ? 1 : 0), dx = a.x - pr.x, dy = ay - pr.y;
    var dist = Math.sqrt(dx * dx + dy * dy), passo = VEL_PROJETIL * dt;
    pr.ang = Math.atan2(dy, dx);
    if (dist <= Math.max(0.3, passo)) {
      ferir(estado, a, pr.dano);
      evento(estado, 'acerto', { inimigo: a, linha: a.linha, x: a.x, projetil: pr.tipo });
      return true;
    }
    pr.x += dx / dist * passo;
    pr.y += dy / dist * passo;
    pr.linha = Math.round(pr.y);
    return false;
  }

  // Cheia do Rio (fase 9): aviso 5 s antes, a água cobre as colunas 4–8 das linhas 1 e 4 por 30 s
  function atualizarCheia(estado) {
    var ch = estado.cheia;
    if (!ch || estado.base == null) return;
    var t = estado.tempo - estado.base;
    if (!ch.alagado && ch.idx < ch.tempos.length) {
      var hora = ch.tempos[ch.idx];
      if (!ch.avisado && t >= hora - CHEIA_AVISO) { ch.avisado = true; evento(estado, 'avisoCheia', { fala: 'O rio tá subindo!' }); }
      if (t >= hora) {
        ch.alagado = true; ch.ate = estado.tempo + CHEIA_DURA; ch.mudou = estado.tempo;
        for (var i = 0; i < estado.plantas.length; i++) {
          var p = estado.plantas[i];
          if (!PLANTAS[p.tipo].aquatica && !p.sobreVitoria && alagadaCasa(estado, p.linha, p.col)) p.boiando = true;
        }
        evento(estado, 'cheia', {});
      }
    } else if (ch.alagado && estado.tempo >= ch.ate) {
      ch.alagado = false; ch.avisado = false; ch.idx++; ch.mudou = estado.tempo;
      for (var j = 0; j < estado.plantas.length; j++) estado.plantas[j].boiando = false;
      evento(estado, 'vazante', {});
    }
    // lenda da água fora da parte alagada volta pro rio
    for (var k = 0; k < estado.inimigos.length; k++) {
      var e = estado.inimigos[k];
      if (!vivo(e) || ehRio(estado, e.linha) || INIMIGOS[e.tipo].onde !== 'rio' || e.homem) continue;
      if (!ch.alagado || e.x < CHEIA_COLS[0]) { e.linha = rioVizinho(e.linha); if (e.estado === 'comendo') e.estado = 'andando'; }
    }
  }

  /* ---------- passo principal ---------- */
  var copiaPlantas = [], copiaInimigos = [];
  function atualizar(estado, dt) {
    if (estado.status !== 'jogando') return estado;
    estado.tempo += dt;

    for (var tipo in estado.recargas) {
      if (estado.recargas[tipo] > 0) estado.recargas[tipo] = Math.max(0, estado.recargas[tipo] - dt);
    }

    atualizarFloresta(estado);
    // na chuva não cai solzinho do céu
    if (!estado.semSolDoCeu && !estado.chovendo) estado.proximoSolCeu -= dt;
    if (estado.proximoSolCeu <= 0) {
      estado.proximoSolCeu += estado.intervaloSol;
      var ativas = linhasAtivasLista(estado);
      var linhaAlvo = escolher(estado, ativas);
      criarSol(estado, 0.6 + aleatorio(estado) * (COLUNAS - 1.2), -0.6, linhaAlvo + 0.5, 'ceu');
    }

    atualizarOndas(estado);
    atualizarCheia(estado);
    montarLinhas(estado);

    var i, n = estado.plantas.length;
    copiaPlantas.length = 0;
    for (i = 0; i < n; i++) copiaPlantas.push(estado.plantas[i]);
    for (i = 0; i < n; i++) {
      if (estado.plantas.indexOf(copiaPlantas[i]) >= 0) atualizarPlanta(estado, copiaPlantas[i], dt);
    }
    copiaPlantas.length = 0;
    atualizarCaldeiroes(estado, dt);
    atualizarPedras(estado, dt);
    atualizarLoja(estado, dt);
    atualizarEsteira(estado, dt);

    for (var j = estado.projeteis.length - 1; j >= 0; j--) {
      var pr = estado.projeteis[j];
      if (pr.guiado) { if (moverEspinho(estado, pr, dt)) { estado.projeteis.splice(j, 1); estado.poolProjeteis.push(pr); } continue; }
      if (pr.arco) { if (moverOurico(estado, pr, dt)) { estado.projeteis.splice(j, 1); estado.poolProjeteis.push(pr); } continue; }
      var dirP = pr.dir || 1;
      pr.x += VEL_PROJETIL * dt * dirP;
      var acertou = null, lista = pr.pegaPapao ? estado.inimigos : estado.porLinha[pr.linha];
      for (var k = 0; k < lista.length; k++) {
        var e = lista[k];
        if (pr.pegaPapao ? (e.linha !== pr.linha || !alvoDeTras(e)) : !alvoDeTiro(estado, e)) continue;
        if (pr.ja && pr.ja.length && pr.ja.indexOf(e.id) >= 0) continue; // a lasca já passou por esta
        if (Math.abs(e.x - pr.x) < 0.35 && e.x < COLUNAS + 0.1) {
          if (!acertou || (dirP > 0 ? e.x < acertou.x : e.x > acertou.x)) acertou = e;
        }
      }
      if (acertou) {
        ferir(estado, acertou, pr.dano);
        if (pr.lento && vivo(acertou)) acertou.lento = pr.lento;
        evento(estado, 'acerto', { inimigo: acertou, linha: pr.linha, x: pr.x, projetil: pr.tipo });
        if (pr.restam > 1) { pr.restam--; pr.ja.push(acertou.id); continue; } // atravessa e segue
        estado.projeteis.splice(j, 1);
        estado.poolProjeteis.push(pr);
      } else if (dirP > 0 ? pr.x > (pr.xMax || COLUNAS + 0.6) : pr.x < pr.xMax) {
        estado.projeteis.splice(j, 1);
        estado.poolProjeteis.push(pr);
      }
    }

    n = estado.inimigos.length;
    copiaInimigos.length = 0;
    for (i = 0; i < n; i++) copiaInimigos.push(estado.inimigos[i]);
    for (i = 0; i < n; i++) atualizarInimigo(estado, copiaInimigos[i], dt);
    copiaInimigos.length = 0;
    // tira quem já terminou de morrer ou fugiu (sem criar lista nova)
    var w = 0;
    for (i = 0; i < estado.inimigos.length; i++) {
      var ini = estado.inimigos[i];
      if (ini.estado !== 'fugiu' && (ini.estado !== 'morrendo' || ini.morteT > 0)) estado.inimigos[w++] = ini;
    }
    estado.inimigos.length = w;
    if (estado.chefe && estado.inimigos.indexOf(estado.chefe) < 0) estado.chefe = null;

    atualizarCarrinhos(estado, dt);
    verificarCasa(estado);
    atualizarSois(estado, dt);
    verificarVitoria(estado);
    return estado;
  }

  function verificarVitoria(estado) {
    if (estado.status !== 'jogando' || estado.modo === 'arraial') return false;
    // fase 10 do Capítulo 4: acaba quando o Coronel chega a 0 (as lendas que sobraram acordam e vão embora)
    if (estado.coronelDerrotado) {
      estado.status = 'vitoria';
      evento(estado, 'vitoria', { premio: faseDe(estado.fase, estado.capitulo).premio, onde: estado.ultimaMorte, final: true });
      return true;
    }
    if (!estado.onda1.fim || estado.ondaIdx < estado.ondas.length || estado.fila.length) return false;
    for (var i = 0; i < estado.inimigos.length; i++) if (vivo(estado.inimigos[i])) return false;
    estado.status = 'vitoria';
    evento(estado, 'vitoria', { premio: faseDe(estado.fase, estado.capitulo).premio, onde: estado.ultimaMorte });
    return true;
  }

  /* ---------- progresso salvo (por capítulo) ---------- */
  function progressoPadrao() {
    return {
      v: VERSAO_PROGRESSO, capitulos: { 1: { liberadas: 1, completo: false } },
      liberadas: 1, completo: false, mudo: false, semMusica: false, semEfeitos: false, velocidade: 1, recordeArraial: 0, vistos: [],
      moedinhas: 0, compras: [], lojaAvisada: false, presenteRio: false, avisosLoja: [], minigames: {}
    };
  }

  function carregarProgresso(armazenamento) {
    var p = progressoPadrao();
    try {
      if (!armazenamento) return p;
      var bruto = armazenamento.getItem(CHAVE_PROGRESSO);
      if (!bruto) return p;
      var d = JSON.parse(bruto);
      if (d && typeof d === 'object') {
        p.mudo = d.mudo === true;
        p.semMusica = d.semMusica === true;
        p.semEfeitos = d.semEfeitos === true;
        var cap1 = d.v === VERSAO_PROGRESSO && d.capitulos && d.capitulos[1] ? d.capitulos[1] : d;
        var n = Math.floor(Number(cap1.liberadas));
        if (d.v === VERSAO_PROGRESSO || d.v === 2) {
          // save da versão 2 (sem capítulos) vira o Capítulo 1
          if (n >= 1 && n <= TOTAL_FASES) p.liberadas = n;
          p.completo = cap1.completo === true;
          p.velocidade = d.velocidade === 1.5 ? 1.5 : (d.velocidade === 5 && d.admin === true ? 5 : 1);
          var r = Math.floor(Number(d.recordeArraial));
          if (r > 0 && r < 100000) p.recordeArraial = r;
          if (Array.isArray(d.vistos)) {
            p.vistos = d.vistos.filter(function (x, i, arr) { return INIMIGOS[x] && arr.indexOf(x) === i; });
          }
        } else {
          // save da versão 1.0 (só 3 fases): quem zerou lá ganhou a fase 4
          if (n >= 1 && n <= 3) p.liberadas = n;
          if (d.completo === true) p.liberadas = 4;
        }
        p.capitulos[1] = { liberadas: p.liberadas, completo: p.completo };
        // moedinhas e compras da Loja (3.6)
        var mo = Math.floor(Number(d.moedinhas));
        if (mo > 0 && mo <= MOEDINHAS_MAX) p.moedinhas = mo;
        if (Array.isArray(d.compras)) p.compras = d.compras.filter(function (x, i, arr) { return itemDaLoja(x) && arr.indexOf(x) === i; });
        p.lojaAvisada = d.lojaAvisada === true;
        p.presenteRio = d.presenteRio === true;
        p.admin = d.admin === true;
        p.gratis = p.admin && d.gratis === true;
        if (Array.isArray(d.avisosLoja)) p.avisosLoja = d.avisosLoja.filter(function (x, i, arr) { return typeof x === 'string' && arr.indexOf(x) === i; }).slice(0, 20);
        p.minigames = limparMinigames(d.minigames); // 3.9
        var c2 = d.v === VERSAO_PROGRESSO && d.capitulos && d.capitulos[2];
        if (c2 && p.completo) {
          var n2 = Math.floor(Number(c2.liberadas));
          p.capitulos[2] = { liberadas: n2 >= 1 && n2 <= TOTAL_FASES ? n2 : 1, completo: c2.completo === true };
          var c3 = d.capitulos[3];
          if (c3 && p.capitulos[2].completo) {
            var n3 = Math.floor(Number(c3.liberadas));
            p.capitulos[3] = { liberadas: n3 >= 1 && n3 <= TOTAL_FASES ? n3 : 1, completo: c3.completo === true };
            var c4 = d.capitulos[4];
            if (c4 && p.capitulos[3].completo) {
              var n4 = Math.floor(Number(c4.liberadas));
              p.capitulos[4] = { liberadas: n4 >= 1 && n4 <= TOTAL_FASES ? n4 : 1, completo: c4.completo === true };
            }
          }
        }
      }
    } catch (e) { /* sem localStorage ou dado corrompido: segue o padrão */ }
    return p;
  }

  function salvarProgresso(armazenamento, progresso) {
    try {
      if (!armazenamento) return false;
      armazenamento.setItem(CHAVE_PROGRESSO, JSON.stringify(copiarProgresso(progresso)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function copiarProgresso(p) {
    var caps = { 1: { liberadas: p.liberadas, completo: !!p.completo } };
    if (p.capitulos && p.capitulos[2]) caps[2] = { liberadas: p.capitulos[2].liberadas, completo: !!p.capitulos[2].completo };
    if (p.capitulos && p.capitulos[3]) caps[3] = { liberadas: p.capitulos[3].liberadas, completo: !!p.capitulos[3].completo };
    if (p.capitulos && p.capitulos[4]) caps[4] = { liberadas: p.capitulos[4].liberadas, completo: !!p.capitulos[4].completo };
    return {
      v: VERSAO_PROGRESSO,
      capitulos: caps,
      liberadas: p.liberadas, completo: !!p.completo, mudo: !!p.mudo, semMusica: !!p.semMusica, semEfeitos: !!p.semEfeitos,
      velocidade: p.velocidade || 1, recordeArraial: p.recordeArraial || 0, vistos: (p.vistos || []).slice(),
      moedinhas: Math.max(0, Math.min(MOEDINHAS_MAX, Math.floor(p.moedinhas || 0))), compras: (p.compras || []).slice(),
      lojaAvisada: !!p.lojaAvisada, presenteRio: !!p.presenteRio, avisosLoja: (p.avisosLoja || []).slice(), admin: !!p.admin, gratis: !!(p.admin && p.gratis),
      minigames: limparMinigames(p.minigames)
    };
  }
  function limparMinigames(m) {
    var r = {};
    if (m && typeof m === 'object') ['boliche', 'esteira'].forEach(function (k) { var v = Math.floor(+m[k] || 0); if (v > 0) r[k] = Math.min(v, 999999); });
    return r;
  }

  /* ---------- Loja e moedinhas ---------- */
  var MOEDINHAS_MAX = 9999999;
  function itemDaLoja(id) { for (var i = 0; i < LOJA.length; i++) if (LOJA[i].id === id) return LOJA[i]; return null; }
  // a Loja abre ao vencer a fase 5 do Capítulo 2
  function lojaLiberada(p) {
    if (!p || !capituloLiberado(p, 2)) return false;
    var c2 = progCap(p, 2);
    return c2.completo || c2.liberadas >= 6;
  }
  function itemLiberado(p, id) {
    var it = itemDaLoja(id);
    if (!it || !lojaLiberada(p)) return false;
    if (!capituloLiberado(p, it.cap)) return false;
    var pc = progCap(p, it.cap);
    return pc.completo || pc.liberadas >= it.fase;
  }
  function temItem(p, id) { return !!p && !!p.compras && p.compras.indexOf(id) >= 0; }
  function ganharMoedinhas(p, n) {
    var r = copiarProgresso(p);
    r.moedinhas = Math.max(0, Math.min(MOEDINHAS_MAX, r.moedinhas + Math.floor(n || 0)));
    return r;
  }
  // código de administrador (para testes): todas as fases vencidas e moedinhas sem fim
  var CODIGO_ADM = '1500';
  function aplicarCodigoAdm(p, codigo) {
    if (String(codigo) !== CODIGO_ADM) return null;
    var r = copiarProgresso(p);
    for (var c = 1; c <= CAPITULOS.length; c++) {
      if (CAPITULOS[c - 1].bloqueado) continue;
      for (var f = 1; f <= listaFases(c).length; f++) r = registrarVitoria(r, f, c);
    }
    r.moedinhas = MOEDINHAS_MAX;
    r.admin = true;
    return r;
  }
  function comprar(p, id) {
    var it = itemDaLoja(id);
    if (!it) return { ok: false, motivo: 'item desconhecido', progresso: p };
    if (temItem(p, id)) return { ok: false, motivo: 'já comprado', progresso: p };
    if (!itemLiberado(p, id)) return { ok: false, motivo: it.onde, progresso: p };
    if ((p.moedinhas || 0) < it.preco) return { ok: false, motivo: 'faltam ' + (it.preco - (p.moedinhas || 0)) + ' moedinhas', falta: it.preco - (p.moedinhas || 0), progresso: p };
    var r = copiarProgresso(p);
    if (!r.admin) r.moedinhas -= it.preco;
    r.compras.push(id);
    return { ok: true, motivo: '', progresso: r };
  }

  // o Capítulo 2 abre ao vencer a fase 10 do Capítulo 1; os outros ainda estão "Em breve"
  function capituloLiberado(progresso, id) {
    var c = CAPITULOS[id - 1];
    if (!c || c.bloqueado) return false;
    if (id === 2) return !!progresso && !!progresso.completo;
    if (id === 3) return !!progresso && !!progresso.capitulos && !!progresso.capitulos[2] && !!progresso.capitulos[2].completo;
    if (id === 4) return !!progresso && !!progresso.capitulos && !!progresso.capitulos[3] && !!progresso.capitulos[3].completo;
    return true;
  }

  // 3.9.2: minigames ficam exponencialmente mais difíceis a cada vitória (nivel = vitórias já feitas)
  function nivelMinigame(n) {
    n = Math.max(0, Math.floor(n || 0));
    return { vida: Math.pow(1.15, n), ritmo: Math.max(0.35, Math.pow(0.92, n)), mais: Math.min(5, Math.pow(1.12, n)) };
  }
  function ondasDoNivel(ondas, n) {
    var nv = nivelMinigame(n), r = [];
    for (var i = 0; i < ondas.length; i++) {
      var o = ondas[i], m = o.inimigos.slice();
      if (!o.chefe) {
        var extra = Math.round(o.inimigos.length * (nv.mais - 1));
        for (var k = 0; k < extra; k++) m.push(o.inimigos[k % o.inimigos.length]);
      }
      var c = {}; for (var key in o) c[key] = o[key];
      c.t = Math.round(o.t * nv.ritmo * 10) / 10; c.inimigos = m;
      r.push(c);
    }
    return r;
  }
  // moedinhas por vitória nos minigames: 100 na primeira e +50 a cada vitória seguinte
  function moedasMinigame(vitoria) { return 100 + 50 * Math.max(0, (vitoria || 1) - 1); }
  // 3.9: vitórias nos minigames de esteira (só contam, não mexem na história)
  function registrarMinigame(progresso, tipo) {
    var p = copiarProgresso(progresso);
    var m = limparMinigames(progresso && progresso.minigames);
    m[tipo] = (m[tipo] || 0) + 1;
    p.minigames = m;
    return p;
  }
  function minigameLiberado(progresso, tipo) {
    if (!progresso) return false;
    if (tipo === 'boliche') return !!progresso.completo || (progresso.liberadas || 1) > 6;
    return !!progresso.completo; // Arraial e Esteira da Feira: depois de vencer o Capítulo 1
  }
  function registrarVitoria(progresso, numeroFase, cap) {
    var r = copiarProgresso(progresso);
    if (cap >= 2) {
      var cx = r.capitulos[cap] || { liberadas: 1, completo: false };
      if (numeroFase < listaFases(cap).length) cx.liberadas = Math.max(cx.liberadas, numeroFase + 1);
      else cx.completo = true;
      r.capitulos[cap] = cx;
      if (cx.completo && cap < 4 && !r.capitulos[cap + 1]) r.capitulos[cap + 1] = { liberadas: 1, completo: false };
      return r;
    }
    if (numeroFase < FASES.length) r.liberadas = Math.max(r.liberadas, numeroFase + 1);
    else r.completo = true;
    r.capitulos[1] = { liberadas: r.liberadas, completo: r.completo };
    if (r.completo && !r.capitulos[2]) r.capitulos[2] = { liberadas: 1, completo: false };
    return r;
  }

  function registrarRecorde(progresso, onda) {
    var r = copiarProgresso(progresso);
    r.recordeArraial = Math.max(r.recordeArraial, onda);
    return r;
  }

  function registrarVisto(progresso, tipo) {
    if (!INIMIGOS[tipo] || progresso.vistos.indexOf(tipo) >= 0) return progresso;
    var r = copiarProgresso(progresso);
    r.vistos.push(tipo);
    return r;
  }

  var api = {
    COLUNAS: COLUNAS, LINHAS: LINHAS, VEL_NORMAL: VEL_NORMAL, X_CARRINHO: X_CARRINHO, VALOR_SOL: VALOR_SOL,
    TOTAL_FASES: TOTAL_FASES, PRIMEIRA_LENDA: PRIMEIRA_LENDA, INTERVALO_SOL_CEU: INTERVALO_SOL_CEU,
    PLANTAS: PLANTAS, INIMIGOS: INIMIGOS, FASES: FASES, PREMIOS: PREMIOS, CAPITULOS: CAPITULOS,
    PLANTS: PLANTAS, LEGENDS: INIMIGOS, CHAPTERS: CAPITULOS, AJUSTE: AJUSTE, recalcularFases: recalcularFases,
    ORDEM_PLANTAS: ORDEM_PLANTAS, ORDEM_LENDAS: ORDEM_LENDAS, LENDAS_FUTURAS: LENDAS_FUTURAS, EXPLOSIVAS: EXPLOSIVAS,
    VIDA_SOL: VIDA_SOL, ORDEM_NOITE: ORDEM_NOITE, TODAS_PLANTAS: TODAS_PLANTAS, ORDEM_LENDAS2: ORDEM_LENDAS2, FASES2: FASES2, AJUSTE2: AJUSTE2,
    faseDe: faseDe, faseDificil: faseDificil, nivelMinigame: nivelMinigame, moedasMinigame: moedasMinigame, registrarMinigame: registrarMinigame, minigameLiberado: minigameLiberado, usarEsteira: usarEsteira, BOLICHE: BOLICHE, BOLAS: BOLAS, ESTEIRA: ESTEIRA, plantasDaEsteira: plantasDaEsteira, FASES_DIFICEIS: FASES_DIFICEIS, DIFICIL: DIFICIL, listaFases: listaFases, lendasDaRua: lendasDaRua, tocoEm: tocoEm, progCap: progCap,
    baforada: baforada, plantaDorme: plantaDorme, PAPAO_INTERVALO: PAPAO_INTERVALO, PAPAO_SOMBRA: PAPAO_SOMBRA, surgir: surgir, tremorDeJambu: tremorDeJambu, hipnotizar: hipnotizar, MAX_SEMENTES_NOITE: MAX_SEMENTES_NOITE,
    criarEstado: criarEstado, podePlantar: podePlantar, plantar: plantar, remover: remover,
    plantaEm: plantaEm, area3x3: area3x3, explodirJaca: explodirJaca, curarBoldo: curarBoldo,
    criarInimigo: criarInimigo, criarEt: criarEt, trocarLinhaBebado: trocarLinhaBebado, ficarSobrio: ficarSobrio,
    dentroDeBoldo: dentroDeBoldo, coletarSol: coletarSol, criarSol: criarSol, ferir: ferir,
    estagioAbobora: estagioAbobora, estagioFolhas: estagioFolhas, encantada: encantada, velocidadeDe: velocidadeDe,
    alvoDeTiro: alvoDeTiro, trocarPlantas: trocarPlantas, alvoDaPedra: alvoDaPedra,
    atualizar: atualizar, verificarVitoria: verificarVitoria, montarOndas: montarOndas,
    progressoOndas: progressoOndas, marcosOndas: marcosOndas, totalInimigos: totalInimigos,
    lendasDaFase: lendasDaFase, posicoesDaRua: posicoesDaRua, ondaArraial: ondaArraial, vivo: vivo,
    plantasNaFase: plantasNaFase, plantasDisponiveis: plantasDisponiveis, plantasLiberadas: plantasLiberadas, limiteSementes: limiteSementes,
    validarEscolha: validarEscolha, temEscolha: temEscolha, timeAutomatico: timeAutomatico,
    avisoSemExplosiva: avisoSemExplosiva, MAX_SEMENTES: MAX_SEMENTES, MAX_SEMENTES_PREMIO: MAX_SEMENTES_PREMIO,
    capituloLiberado: capituloLiberado,
    ORDEM_RIO: ORDEM_RIO, ORDEM_LENDAS3: ORDEM_LENDAS3, FASES3: FASES3, AJUSTE3: AJUSTE3, MAX_SEMENTES_RIO: MAX_SEMENTES_RIO,
    ehRio: ehRio, alagadaCasa: alagadaCasa, capimEm: capimEm, capimNaturalEm: capimNaturalEm, escondida: escondida,
    vitoriaEm: vitoriaEm, linhasDaLenda: linhasDaLenda, abanarLeque: abanarLeque, atualizarCheia: atualizarCheia,
    ORDEM_FLORESTA: ORDEM_FLORESTA, ORDEM_LENDAS4: ORDEM_LENDAS4, FASES4: FASES4, AJUSTE4: AJUSTE4, POOL_CAP4: POOL_CAP4,
    MAX_SEMENTES_FLORESTA: MAX_SEMENTES_FLORESTA, ATE_RIO: ATE_RIO, ehChefe: ehChefe, asfaltoEm: asfaltoEm, casaDoRolo: casaDoRolo,
    pocaEm: pocaEm, ataqueCoronel: ataqueCoronel, alvoDoArco: alvoDoArco, atualizarFloresta: atualizarFloresta, asfaltar: asfaltar,
    COPA: COPA, ASFALTO_VEL: ASFALTO_VEL, CHUVA_VEL: CHUVA_VEL, CHUVA_DURA: CHUVA_DURA, CHUVA_AVISO: CHUVA_AVISO, DISCURSO_VEL: DISCURSO_VEL,
    ROLO_OBRA_AVISO: ROLO_OBRA_AVISO, LATEX_GRUDA: LATEX_GRUDA, LATEX_USOS: LATEX_USOS, JAMBU_CORONEL: JAMBU_CORONEL, ROLO_JATOBA: ROLO_JATOBA,
    CORONEL_X: CORONEL_X, CORONEL_LINHA: CORONEL_LINHA, ATAQUES_CORONEL: ATAQUES_CORONEL, DISCURSO: DISCURSO, ANHANGA_CASAS: ANHANGA_CASAS,
    CAPIM_VOLTA: CAPIM_VOLTA, CHEIA_COLS: CHEIA_COLS, CHEIA_LINHAS: CHEIA_LINHAS, CHEIA_DURA: CHEIA_DURA, CHEIA_AVISO: CHEIA_AVISO,
    BARBA_ADULTO: BARBA_ADULTO, BARBA_VELHO: BARBA_VELHO, BOTO_SALTA: BOTO_SALTA, CUIA_CICLO: CUIA_CICLO, CUIA_MERGULHO: CUIA_MERGULHO,
    carregarProgresso: carregarProgresso, salvarProgresso: salvarProgresso,
    registrarVitoria: registrarVitoria, registrarRecorde: registrarRecorde, registrarVisto: registrarVisto,
    progressoPadrao: progressoPadrao, copiarProgresso: copiarProgresso,
    CHAVE_PROGRESSO: CHAVE_PROGRESSO,
    LOJA: LOJA, ORDEM_LOJA: ORDEM_LOJA, MOEDA_VALOR: MOEDA_VALOR, MOEDA_CHANCE: MOEDA_CHANCE, MOEDA_MAX: MOEDA_MAX, MOEDAS_CARRINHO: MOEDAS_CARRINHO,
    MOEDAS_PRESENTE_RIO: MOEDAS_PRESENTE_RIO, itemDaLoja: itemDaLoja, lojaLiberada: lojaLiberada, itemLiberado: itemLiberado, temItem: temItem,
    ganharMoedinhas: ganharMoedinhas, comprar: comprar, aplicarCodigoAdm: aplicarCodigoAdm, plantasCompradas: plantasCompradas, moedasDaFase: moedasDaFase,
    areaCogumelo: areaCogumelo, dentroDoCogumelo: dentroDoCogumelo, explodirCogumelo: explodirCogumelo, dispararCanhao: dispararCanhao,
    canhaoPronto: canhaoPronto, soltarMoeda: soltarMoeda
  };

  raiz.Logica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
