/* ============================================================
   Plantas versus Brasil — FALAS DO SAMULOUCO
   As falas da versão 1.0 ficam exatamente como eram (há um teste
   que confere). As novas vêm depois delas.
   ============================================================ */
(function (raiz) {
  'use strict';
  var FALAS = {
    1: [
      { texto: 'Ô vizinho! Eu sou o SamuLouco! Louco porque comi cuscuz com açaí e vi o Curupira andando de ré!' },
      { texto: 'Planta esse Açaí Atirador aí que eles tão vindo!', mostrar: 'acai' },
      { texto: 'Clica na semente lá em cima e depois na grama. E cata os solzinhos que caem do céu, que planta não cresce de graça não!' }
    ],
    2: [
      { texto: 'Toma esse Ipê-Amarelo! Ele faz solzinho.', mostrar: 'ipe' },
      { texto: 'E fica esperto que o Saci pula planta igual eu pulo cerca do vizinho!' },
      { texto: 'Agora são três caminhos, viu? Planta uns Ipês lá atrás primeiro pra fazer um pé-de-meia de solzinho.' },
      // novas (atualização 2)
      { texto: 'Ah, e toma esse Inhame! Enterra ele, espera brotar uns 15 segundinhos e... BUM! Inhame é força, vizinho!', mostrar: 'inhame' }
    ],
    3: [
      { texto: 'Vixe, olha a turma da cachaça chegando!' },
      { texto: 'Toma esse Boldo: cura até ressaca de Réveillon!', mostrar: 'boldo' },
      { texto: 'Bêbado que passa perto dele fica sóbrio na hora e para de ziguezaguear.' },
      { texto: 'E se a coisa apertar, joga a Jaca-Bomba!', mostrar: 'jaca' },
      // novas (atualização 2)
      { texto: 'Leva também essa Abóbora Moranga! Ela é que nem minha sogra: senta na frente da porta e ninguém passa.', mostrar: 'abobora' }
    ],
    final: [
      { texto: 'VOCÊ SALVOU O JARDIM!' },
      { texto: 'Agora me dá licença que vou fazer um cuscuz de comemoração!' }
    ],
    // ---------- novas (atualização 2 e Capítulo 1 completo) ----------
    4: [
      { texto: 'Ô vizinho, é Carnaval! Os Papangus tão chegando mascarados! Minha mãe dizia: desconfia de quem chega fantasiado no seu quintal!' },
      { texto: 'Mascarado só dá pra acertar de pertinho, viu? Mas uma explosão arranca a máscara na hora!' },
      { texto: 'A partir de agora são cinco caminhos e você escolhe as sementes antes de começar. Escolhe direitinho, hein!' }
    ],
    5: [
      { texto: 'O Romãozinho tá vindo! Esse moleque já quebrou minha telha, minha janela e minha cuscuzeira reserva!' },
      { texto: 'Ele para longe e joga pedra na planta mais perto da casa. A pedra passa por cima da Abóbora, então não se iluda!' }
    ],
    6: [
      { texto: 'Vixe, olha o disco voador! É o ET de Varginha! Eu sabia! Ele veio buscar a receita do meu cuscuz!' },
      { texto: 'Esconde as plantas! O Homem do Saco tá chegando! Ele enfia a primeira planta que vê no saco e sai correndo!' },
      { texto: 'Se derrubar ele antes de sumir, a planta volta pro lugar. Ele levou meu chinelo em 1998 e nunca devolveu!' }
    ],
    7: [
      { texto: 'Ê boi! Ê boi! O Boi-Bumbá cai e levanta de novo, vizinho! Igual eu na festa de São João!' },
      { texto: 'Pra ele ficar no chão de vez, só com explosão. Guarda uma Jaca pra esse boi!' }
    ],
    8: [
      { texto: 'Olha o Quibungo! Ele tem uma boca nas costas, vizinho! Imagina o tamanho do bocejo!' },
      { texto: 'Ele vira de costas e engole planta inteirinha! Só a Abóbora ele não consegue... e é o único que amassa Mandacaru.' }
    ],
    9: [
      { texto: 'Sol de Meio-Dia, vizinho! Tá caindo solzinho que nem manga madura do pé... e TODAS as lendas resolveram aparecer de uma vez!' },
      { texto: 'Vem dois Porta-Bandeiras abrindo o desfile e a turma toda atrás. Cata solzinho e planta ligeiro!' }
    ],
    10: [
      { texto: 'Ventou! Ventou! É o Saci do Redemoinho! Segura a cuscuzeira que lá vem ele!' },
      { texto: 'Ele pula de caminho, troca as plantas de lugar e chama os Sacis pequenos. Ele vem depois da primeira turma, segura as pontas!' }
    ],
    chefe: [
      { texto: 'OLHA ELE AÍ! Que redemoinho, vizinho! Taca tudo nesse Saci antes que ele leve meu chapéu!' }
    ],
    arraialLiberado: [
      { texto: 'E tem mais: liberei o Modo Arraial! Ondas sem fim na quermesse e o Saci do Redemoinho voltando de dez em dez ondas.' },
      { texto: 'Quem aguentar mais ondas ganha meu respeito eterno e um pedaço do cuscuz. Pequeno.' }
    ],
    capitulo2: [
      { texto: 'Ô vizinho, de noite é outra história... ainda não tô pronto pra isso não!' }
    ],
    capitulo3: [
      { texto: 'Beira do rio? Eu nem sei nadar direito, vizinho! Deixa eu treinar na bacia primeiro.' }
    ],
    capitulo4: [
      { texto: 'A Floresta Amazônica é grande demais pro meu chinelo! Primeiro a gente cuida do quintal.' }
    ],
    arraial: [
      { texto: 'Bem-vindo ao Arraial do SamuLouco! Aqui as lendas não param de chegar. Anarriê!' },
      { texto: 'Escolhe sete sementes, cata muito solzinho e vê até que onda você aguenta!' }
    ]
  };
  // 3.9: esteira (Boliche de Abóbora e Esteira da Feira)
  FALAS.minigames = {};
  FALAS.minigames.boliche = [
    { texto: 'Vizinho, hoje não tem solzinho não! Eu montei uma esteira e vou te mandando abóbora de boliche!' },
    { texto: 'Toca na abóbora e solta ela antes da linha vermelha. Ela sai rolando, derruba a lenda e quica pro caminho do lado!' },
    { texto: 'A vermelha tem pavio: explode tudo em volta! E o Abobrão é tão grande que passa por cima de todo mundo. Strike!' }
  ];
  FALAS.minigames.esteiraFase = [
    { texto: 'Hoje a festa é na esteira, vizinho! Não tem solzinho: as plantas vêm sozinhas e de graça. Planta o que chegar e se vira!' }
  ];
  FALAS.minigames.esteira = [
    { texto: 'Bem-vindo à Esteira da Feira! Não tem solzinho e não tem escolha: as plantas vêm sozinhas pela esteira.' },
    { texto: 'Planta o que chegar, onde der, e se vira com o que tiver! É de graça, mas não dá pra escolher!' }
  ];
  // Capítulo 2: Jardim de Noite (falas novas; as de cima não mudam)
  FALAS.noite = {
    inicio: [
      { texto: 'Ô vizinho... de noite o bicho pega! Não cai sol do céu não, viu? Mas eu trouxe uma Jabuticabinha que trabalha de graça, igual eu!', mostrar: 'jabuticaba' }
    ],
    1: [
      { texto: 'Tá ouvindo esse estalo de galho seco? É o Corpo-Seco! Nem a terra quis ficar com ele, imagina eu!' },
      { texto: 'A Jabuticabinha só alcança de pertinho, então deixa eles chegarem um pouco. E planta o Ipê, que de noite solzinho é ouro!' }
    ],
    2: [
      { texto: 'Hoje é quinta pra sexta, vizinho... a Mula sem Cabeça tá solta! Ela não tem cabeça, mas o coice ela tem!' },
      { texto: 'Toma essa Dama-da-Noite: ela faz solzinho e ainda deixa o quintal cheiroso. Melhor que meu perfume de alfazema!', mostrar: 'damaDaNoite' }
    ],
    3: [
      { texto: 'Tá vendo esses tocos secos? É ali que o Corpo-Seco se esconde! Planta a Gameleira em cima que ela abraça o toco até ele sumir!', mostrar: 'gameleira' },
      { texto: 'E olha embaixo da cama! O Bicho-Papão sai lá de trás, pertinho da casa. Tiro não pega nele não: usa a Arruda que a vó benzia!' }
    ],
    4: [
      { texto: 'Cheiro de queimado! É o Boitatá, a cobra de fogo! Planta que ele morde fica pegando fogo um tempão!' },
      { texto: 'Ganhou o Guaraná Hipnótico? Quem morder fica ligadão e briga com os outros. Igual eu depois do terceiro café!', mostrar: 'guarana' }
    ],
    5: [
      { texto: 'Cuidado com a Pisadeira! Ela pisa no peito de quem dormiu de barriga cheia... e eu jantei três cuscuz!' },
      { texto: 'A Dormideira atira de longe, mas é tímida: fecha as folhas quando a lenda chega perto. Deixa ela lá no fundo!', mostrar: 'dormideira' }
    ],
    6: [
      { texto: 'AUUUU! Ops, foi mal, era eu treinando. Mas o Lobisomem de verdade tá vindo!' },
      { texto: 'Se apertar, solta o Jambu: a lenda fica com a boca tremendo e nem anda. Igual eu no tacacá!', mostrar: 'jambu' }
    ],
    7: [
      { texto: 'Mééé! A Cabra-Cabriola solta fogo pelas ventas e queima duas plantas de uma vez! Deixa espaço entre elas, vizinho!' },
      { texto: 'E agora cabe mais uma semente no time: achei um bolso no pijama!' }
    ],
    8: [
      { texto: 'O chão tá tremendo... é o Labatut, o gigante de um olho só! Um pisão dele e a planta vai embora!' },
      { texto: 'Bota Abóbora ou Pequi na frente, que são os únicos que aguentam o tranco. E tem o Pequi Espinhento agora: quem morde se arrepende!', mostrar: 'pequi' }
    ],
    9: [
      { texto: 'Meia-noite, vizinho! Hora em que todo mundo sai pra passear: Mula, Boitatá, Lobisomem, a turma inteira!' },
      { texto: 'Planta muita Dama-da-Noite logo cedo e reza pra Arruda dar conta!' }
    ],
    10: [
      { texto: 'Dorme neném que a Cuca vem pegar... NÃO DORME NÃO, VIZINHO! ELA TÁ VINDO!' },
      { texto: 'Ela joga poção de sono, chama os Corpos-Secos e canta cantiga de ninar pro jardim cochilar. Aguenta firme que ela chega depois da primeira turma!' }
    ],
    chefe: [
      { texto: 'OLHA ELA AÍ! A Cuca com o caldeirão! Não escuta a cantiga não, vizinho, tampa o ouvido da planta!' }
    ],
    final: [
      { texto: 'A CUCA FOI EMBORA! O jardim tá salvo de dia E de noite! Agora sim eu durmo tranquilo... depois de um cuscuz, claro.' }
    ]
  };
  // Noite, atualização de equilíbrio: falas novas (as de cima não mudam)
  FALAS.noite22 = {
    dormem: [
      { texto: 'Ô vizinho, de noite as plantas do dia vão tudo nanar! Só a Jaca que não, essa aí é doida igual eu!', mostrar: 'jaca' }
    ],
    cabaca: [
      { texto: 'Toma essa Cabaça-Lamparina! Segura lenda e ainda ilumina o quintal. Economia de luz, vizinho!', mostrar: 'cabaca' }
    ],
    siamesa: [
      { texto: 'Arruda de duas cabeças, vizinho! Uma benze pra frente e a outra vigia as costas, igual mãe em festa!', mostrar: 'arrudaSiamesa' }
    ]
  };
  // Pitacos do SamuLouco (2.2): comentários curtinhos durante a partida, num cantinho da tela,
  // sem pausar o jogo. Um por lenda na primeira vez que ela aparece na fase, e uns soltos de vez em quando.
  FALAS.pitacos = {
    curupira: [
      'Olha o Curupira! Pé virado pra trás. Quem segue a pegada dele vai parar na casa da sogra!',
      'O Curupira protege a mata, vizinho. Ele só fica bravo com quem derruba árvore... e com quem pisa no meu jardim!'
    ],
    saci: [
      'Saci! Esconde o fumo do vovô e a peneira da vovó, que ele adora fazer bagunça!',
      'Dizem que dá pra prender o Saci com uma peneira. Eu tentei, mas só peguei um chuchu.'
    ],
    portaBandeira: [
      'Lá vem a Porta-Bandeira abrindo o desfile! Ela gira tão bonito que até dá pena de atirar.'
    ],
    bebado: [
      'Olha o Bêbado ziguezagueando! Esse aí saiu do boteco achando que o jardim era o caminho de casa.'
    ],
    chibamba: [
      'O Chibamba vem coberto de folha de bananeira, roncando! Tira as folhas dele que ele fica peladinho e corre mais.'
    ],
    papangu: [
      'Papangu mascarado! No Carnaval de Bezerros ninguém sabe quem tá debaixo da máscara. Pode até ser minha tia!'
    ],
    romaozinho: [
      'Romãozinho de novo! Esse moleque mora no telhado dos outros e nunca pagou aluguel!'
    ],
    homemDoSaco: [
      'Homem do Saco! Minha mãe dizia que ele levava criança que não comia o feijão. Eu comia dois pratos, por garantia.'
    ],
    et: [
      'É o ET de Varginha! Em 1996 ele apareceu em Minas, e até hoje o pessoal de lá jura que viu. Eu também juro!',
      'Olha os olhão vermelho dele! Será que em Varginha tem cuscuz? Coitado, deve tá com saudade de comer bem.',
      'Dizem que o Exército levou o ET embora num caminhão. Pelo jeito ele fugiu e veio direto pro meu quintal!',
      'Varginha tem até caixa-d\'água em formato de disco voador, vizinho! Eu quero uma dessa pra regar as plantas.',
      'ET, se você me levar pra dar uma volta na nave, eu deixo você pisar na grama. Só um pouquinho!'
    ],
    boiBumba: [
      'Boi-Bumbá! Lá em Parintins é Garantido contra Caprichoso. Aqui é o boi contra a Jaca!'
    ],
    quibungo: [
      'Quibungo! Boca nas costas, vizinho! Imagina esse aí num rodízio de pizza.'
    ],
    saciRedemoinho: [
      'Viu aquele redemoinho de poeira? Diz o povo que tem um Saci lá dentro. Hoje tem um Saci DESSE tamanho!'
    ],
    corpoSeco: [
      'Corpo-Seco! Foi tão ruim em vida que nem a terra quis. Nem minha sogra é tão braba... quase.'
    ],
    mula: [
      'Mula sem Cabeça! Se alguém tirar o freio de ferro da boca dela, ela vira moça de novo. Mas cadê a boca?'
    ],
    bichoPapao: [
      'O Bicho-Papão saiu de debaixo da cama! Eu sempre soube que tinha alguém lá embaixo comendo minhas meias.'
    ],
    boitata: [
      'Boitatá, a cobra de fogo! Ela só castiga quem põe fogo na mata. Então ela tá brava com quem, hein?'
    ],
    pisadeira: [
      'A Pisadeira mora no telhado e espera todo mundo dormir. Por isso eu durmo de olho aberto e de barriga vazia... mentira, de barriga cheia.'
    ],
    lobisomem: [
      'Lobisomem! Dizem que é o sétimo filho homem. Ainda bem que eu sou o sexto!',
      'Ele vira lobo na sexta-feira de lua cheia. Hoje é sexta? Ai, ai, ai...'
    ],
    cabraCabriola: [
      'A Cabra-Cabriola! Lá no Nordeste dizem que ela entra nas casas pra pegar menino travesso. Eu fui bonzinho, juro!'
    ],
    labatut: [
      'Labatut, o gigante do Ceará! Um olho só e dente de javali. Deve ser difícil pra ele achar óculos.'
    ],
    cuca: [
      'A Cuca é jacaré e é bruxa ao mesmo tempo. Já viu jacaré de avental? Eu agora já vi.'
    ],
    // soltos, de vez em quando (sem esperar lenda nenhuma)
    geral: [
      'Sabia que em Varginha os ETs viraram até nome de lanchonete? Lá tem X-ET! Eu pediria um X-Cuscuz.',
      'Se o ET de Varginha voltar, eu vou pedir pra ele me levar pra ver a Lua. Dizem que lá não tem Saci.',
      'Já pensou o ET de Varginha brigando com o Saci? Um some na nave e o outro some no redemoinho!',
      'A Iara canta lá no rio e quem escuta pula na água. Eu escuto e corro pro outro lado!',
      'O Mapinguari tem a boca na barriga e um olho só. Dizem que fede mais que meu chinelo depois do forró!',
      'O Boto-cor-de-rosa vira moço bonito nas festas juninas. Eu viro moço bonito só no meu aniversário.',
      'A Comadre Fulozinha protege a mata do Nordeste e dá nó no rabo dos cavalos. Ainda bem que eu não tenho rabo.',
      'Tá caindo solzinho pra todo lado e eu aqui falando de lenda! Cata aí, vizinho!',
      'Minha vó dizia: planta bem regada não tem medo de assombração. Ela também dizia que cuscuz cura tudo.',
      'Se aparecer disco voador, não se assusta não: deve ser só o ET vindo buscar mais muda de Ipê.'
    ]
  };
  // Loja do Quintal (falas novas; as outras não mudam)
  FALAS.loja = {
    rio1: [
      { texto: 'Ô vizinho, novidade na Loja do Quintal! Chegou Cafezinho, Ipê Amarelo Siamês e a Canoa de Pamonha!', mostrar: 'cafezinho' },
      { texto: 'Repara: aqui no rio, os caminhos de água não têm carrinho de pamonha. Carrinho afunda, né? Pra isso tem a Canoa de Pamonha, lá na Loja.' },
      { texto: 'Toma 1000 moedinhas de presente pra tu comprar tua canoa! Depois é só voltar no quintal e passar na Loja. Gasta com juízo, hein!' }
    ],
    canhao: [
      { texto: 'Vizinho, chegou o Canhão de Pequi na Loja! Ocupa duas casas e joga um pequi do tamanho de uma melancia. Só não mastiga o pequi, que tem espinho!', mostrar: 'canhaoPequi' }
    ],
    cogumelo: [
      { texto: 'Ô vizinho, tem Cogumelo-do-Sol na Loja! Ele tem o pavio curto igual meu tio no trânsito, mas explode que é uma beleza.', mostrar: 'cogumeloSol' }
    ]
  };
  // Capítulo 3: Beira do Rio (falas novas; as de cima não mudam)
  FALAS.rio = {
    inicio: [
      { texto: 'Ô vizinho, mudei pra beira do rio! Aqui tem peixe, tem sol e tem lenda saindo da água! Planta essa Vitória-régia que ela segura qualquer planta no rio!', mostrar: 'vitoria' }
    ],
    1: [
      { texto: 'Lá vem o Caboclo-d\'Água! Os barqueiros do São Francisco pintam carranca na canoa só pra espantar ele. Eu pintei minha cara e ele nem ligou.' },
      { texto: 'Planta de terra no rio só em cima da Vitória-régia, viu? E de dia as plantas da noite vão nanar... menos o Jambu, que é elétrico demais pra dormir!' }
    ],
    2: [
      { texto: 'O Cabeça de Cuia é lá de Teresina! Brigou com a mãe e ficou com a cabeça desse tamanho. Respeita tua mãe, vizinho!' },
      { texto: 'Quando ele mergulha, tiro não pega. Mas a Taboa solta espinho que vai atrás de qualquer lenda, em qualquer caminho!', mostrar: 'taboa' }
    ],
    3: [
      { texto: 'Ouviu essa cantoria? É a Iara! Não olha pra ela não, vizinho... nem as plantas!' }
    ],
    4: [
      { texto: 'Esse capim tá alto demais! Tem coisa se mexendo lá dentro e não é minha cabra!' },
      { texto: 'Planta a Cana-Facão perto do capim que ela roça tudo em volta. E fica de olho no Boto: ele vira moço bonito e pula pra margem!', mostrar: 'canaFacao' }
    ],
    5: [
      { texto: 'Sentiu o chão tremer? É o Minhocão andando por baixo da terra! Tiro não chega lá embaixo, vizinho.' },
      { texto: 'Planta a Mandioca que as raízes dela agarram o Minhocão e puxam ele pra fora. Mandioca resolve tudo: farinha, tapioca e Minhocão!', mostrar: 'mandioca' }
    ],
    6: [
      { texto: 'O Barba Ruiva começa criança, vira homem e termina velho... igual eu esperando o cuscuz ficar pronto!' }
    ],
    7: [
      { texto: 'A Cobra Norato passa no rio dando rabada nas plantas dos caminhos do lado! Ela era um moço encantado, mas de moço não sobrou nada.' }
    ],
    8: [
      { texto: 'Esse é o Ipupiara, o homem-peixe! Ele engole a Vitória-régia inteira, com planta e tudo. Bota um Aguapé no caminho dele!', mostrar: 'aguape' }
    ],
    9: [
      { texto: 'O RIO TÁ SUBINDO! Levanta as plantas que a água vem aí!' },
      { texto: 'Na cheia, planta de terra na margem alagada fica boiando e para de trabalhar. Quando a água baixa, volta tudo ao normal!' }
    ],
    10: [
      { texto: 'Olha o tamanho dessa cobra! É a Boiúna, a mãe da Cobra Norato! E ela tá brava porque a gente bateu no filho dela!' },
      { texto: 'Ela engole Vitória-régia, chama Caboclo e levanta onda no rio. Aguenta firme que ela chega depois da primeira turma!' }
    ],
    chefe: [
      { texto: 'OLHA ELA AÍ! A Boiúna tomou o rio inteiro! Os olhos dela parecem farol de barco!' }
    ],
    cheia: 'O rio tá subindo!',
    vitoria: [
      { texto: 'A BOIÚNA VOLTOU PRO FUNDO DO RIO! A beira do rio tá salva! Vou comemorar com um peixe assado... e um cuscuz, claro.' }
    ],
    pitacos: {
      caboclo: ['O Caboclo-d\'Água é baixinho e peludo. Parece meu cunhado saindo da piscina!'],
      cabecaCuia: ['Dizem que o Cabeça de Cuia precisa comer sete moças chamadas Maria pra virar gente de novo. Minha tia Maria já se mudou!'],
      iara: ['A Iara canta lá no rio e quem escuta pula na água. Tampa o ouvido das plantas, vizinho!'],
      boto: ['Moço de chapéu na festa? Pode ser o Boto! Tira o chapéu dele que ele volta correndo pro rio.'],
      minhocao: ['Ó a trilha de terra se mexendo! O Minhocão tá passando por baixo. Bota Mandioca!'],
      barbaRuiva: ['O Barba Ruiva tá crescendo! Criança corre, velho morde forte. Acaba com ele enquanto é pequeno!'],
      cobraNorato: ['Cobra Norato! Dizem que ele virava gente de noite pra ir dançar. Hoje ele veio foi bagunçar!'],
      ipupiara: ['O Ipupiara apareceu lá em 1564 e assustou até os portugueses. Imagina eu!'],
      boiuna: ['A Boiúna é tão grande que os pescadores acham que é um navio de luz. É não, é cobra!']
    }
  };
  // Capítulo 4: Floresta Amazônica (falas novas; as de cima não mudam)
  FALAS.floresta = {
    inicio: [
      { texto: 'Ô vizinho, você não vai acreditar! Quem tá por trás das lendas é o Coronel Asfalto! Estudou comigo na escola... colava de mim na prova de ciências e nunca aprendeu o que é fotossíntese!' }
    ],
    1: [
      { texto: 'Tá vendo esse chão preto? É asfalto! Planta a Samaúma em cima que a raiz dela é mais forte que qualquer obra do Coronel!', mostrar: 'samauma' },
      { texto: 'E repara nos olhos do Curupira: tão rodando igual pirulito! É o feitiço do Berrante do Coronel. No asfalto as lendas correm mais, então quebra esse chão preto!' }
    ],
    2: [
      { texto: 'Lá vem a Caipora montada no porco-do-mato! Ela cuida dos bichos da floresta... mas hoje tá cuidando é de atrapalhar a gente!' },
      { texto: 'Bate no porco primeiro que ele foge e ela fica a pé. A Seringueira solta um leite grudento que segura qualquer lenda!', mostrar: 'seringueira' }
    ],
    3: [
      { texto: 'Tá vendo essas pegadas redondas no chão? É o Pé de Garrafa! Quando ele grita, as plantas da frente levam um susto e param!' },
      { texto: 'Planta o Jatobá Blindado, vizinho. É madeira tão dura que nem cupim tem coragem de morder!', mostrar: 'jatoba' }
    ],
    4: [
      { texto: 'Olha o passarinho! Não, peraí... é a Matinta Perera! Tiro reto não pega nela não, usa a Castanheira!', mostrar: 'castanheira' }
    ],
    5: [
      { texto: 'O Anhangá é um veado branco de olhos de fogo que protege os bichos da mata. Ele some e aparece mais na frente!' },
      { texto: 'Mas pular o Jatobá ele não consegue. E o Pau-Brasil chegou: a lasca dele atravessa duas lendas de uma vez!', mostrar: 'pauBrasil' }
    ],
    6: [
      { texto: 'Choveu na Amazônia! Que novidade, né? Aproveita que a lenda escorrega na lama!' },
      { texto: 'E cuidado com a Comadre Fulozinha: ela enrola a primeira planta que encontra no cipó. Lá no fundo tem um rolo de obra asfaltando tudo, fica de olho!' }
    ],
    7: [
      { texto: 'Esse barbudão de fogo é o Curupira Ancião, o avô de todos os Curupiras! Os tiros no caminho dele ficam tortos e ele chama os netos pra ajudar.' }
    ],
    8: [
      { texto: 'Esse é o Mapinguari Gigante, o guarda-costas do Coronel! Ele tem uma boca na barriga e nenhuma educação!' }
    ],
    9: [
      { texto: 'Tempestade amazônica, vizinho! Vem todo mundo junto, chove três vezes e o rolo de obra não para!' },
      { texto: 'Pelo menos depois dessa a gente pega o mapa do esconderijo do Coronel. Eu levo o cuscuz pra viagem.' }
    ],
    10: [
      { texto: 'É agora, vizinho! O Coronel veio pessoalmente! Prometeu asfalto pra todo mundo... vamos dar pra ele um voto de PLANTA!' },
      { texto: 'Quando ele subir no palanque pra discursar, a cabine fica aberta: é a hora de caprichar! Se quebrar o Berrante, as lendas acordam.' }
    ],
    chefe: [
      { texto: 'OLHA O TAMANHO DESSE ROLO! E o Coronel lá em cima, sorrindo pra foto!' }
    ],
    mapinguari: [
      { texto: 'O MAPINGUARI GIGANTE CHEGOU! Joga a Jaca-Bomba nele, vizinho!' }
    ],
    chuva: 'Lá vem chuva!',
    vitoria: [
      { texto: 'O BERRANTE QUEBROU! As lendas acordaram! A floresta tá salva, vizinho!' }
    ],
    // os "áudios" do Coronel antes das fases 1, 4, 7 e 10
    audios: {
      1: { texto: 'Bom dia, vizinho. Aqui é o Coronel Asfalto. Vi que você ganhou do rio. Parabéns. Agora a floresta vai virar meu shopping. Áudio grandinho, escuta tudo, viu?', duracao: '4:58' },
      4: { texto: 'Vizinho, minhas lendas estão cansando. Mas meu Rolo-Compressor não cansa. Ele nem sabe o que é cansar. Igual minha campanha.', duracao: '7:32' },
      7: { texto: 'Vizinho, é o Coronel de novo. Onde tem mato, eu vejo vaga de estacionamento! Inauguro amanhã, termino nunca! Encaminha pros seus grupos, tá?', duracao: '12:07' },
      10: { texto: 'Vizinho, chegou o dia. Eu mesmo vou aí no meu Rolo-Compressor. Asfalto pra todos, até pra quem não quer! Sorria, que vai sair na foto da inauguração.', duracao: '23:45' }
    },
    coronel: {
      slogan: 'Asfalto pra todos, até pra quem não quer!',
      jingle: 'Coronel, Coronel, cimenta até o céu!',
      discurso: 'Prometo asfalto pra todos!',
      furioso: 'Ninguém atrapalha minha inauguração!',
      frases: ['Onde tem mato, eu vejo vaga de estacionamento!', 'Inauguro amanhã, termino nunca!', 'Asfalto pra todos, até pra quem não quer!']
    },
    final: {
      curupira: 'Obrigado, plantinhas. A gente protege a mata... e vocês protegeram a gente.',
      samu: 'CHEGUEI! Trouxe cuscuz pra floresta inteira! Tem pra lenda, tem pra planta e tem pra mim, principalmente pra mim!',
      audio: { texto: 'Vizinho... saiu o resultado da eleição. Tive 1 voto. Foi da minha mãe. Ela mandou eu ir plantar uma árvore.', duracao: '0:09' },
      festa: 'FESTA NA FLORESTA!'
    },
    pitacos: {
      curupira: ['O Curupira tá com os olhos rodando! Coitado, ele protege a mata e agora tá ajudando o asfalto.'],
      caipora: ['A Caipora pede fumo de rolo pra deixar os caçadores em paz. Pra gente ela não pediu nada, só veio!'],
      peDeGarrafa: ['O Pé de Garrafa tem um pé só, que deixa pegada de fundo de garrafa. Quem segue a pegada se perde na mata!'],
      matinta: ['Ouviu esse assobio fininho? É a Matinta Perera! Promete café pra ela que ela vai embora.'],
      anhanga: ['O Anhangá protege os bichos dos caçadores malvados. Enfeitiçado, ele protege o asfalto. Que desperdício!'],
      fulozinha: ['A Comadre Fulozinha assobia, dá nó em crina de cavalo e enrola tudo no cipó. Esconde os cadarços!'],
      curupiraAnciao: ['O Curupira Ancião tem barba de fogo! Melhor não chegar perto com fósforo.'],
      mapinguari: ['O Mapinguari tem um olho só na testa e uma boca na barriga. Imagina o arroto!'],
      coronel: ['O Coronel tá sorrindo pra foto de novo! Ele sorri mais que dentista em propaganda.']
    }
  };
  raiz.Falas = FALAS;
  if (typeof module !== 'undefined' && module.exports) module.exports = FALAS;
})(typeof window !== 'undefined' ? window : this);
