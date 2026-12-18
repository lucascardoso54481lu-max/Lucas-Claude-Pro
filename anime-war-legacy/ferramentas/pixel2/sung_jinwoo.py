from lib2 import *
# SUNG JIN-WOO — cabelo PRETO liso com volume, franja caindo em mechas sobre a testa e laterais cobrindo as orelhas (nada de espinhos);
# olhar frio cinza-azulado; casaco preto longo aberto até os joelhos, gola alta, camisa cinza-escura, calça e botas pretas.
# Armas: duas adagas (Kamish) — lâmina longa prateada com fio, guarda roxa e cabo enrolado; uma em pegada invertida, outra à frente.
# Pose: 3/4, pernas afastadas, corpo levemente inclinado, adaga de trás baixa e a da frente em guarda. Proporção ~4,5 cabeças.
def build():
    # COMBAT IDLE: tronco inclinado pra frente (ombros 2px à frente do quadril), base larga (perna de trás estendida, da frente
    # flexionada), adaga na mão da frente à altura da cintura apontando em diagonal para cima/frente, braço livre erguido em
    # guarda diante do peito, cabeça 1px à frente e 1px abaixada (queixo baixo, olhar por baixo da franja).
    t=Tela(58,68,ox=3,oy=2)
    # abas do casaco atrás, abertas acompanhando a base larga
    t.parte(poly([(16,24),(35,24),(42,52),(34,49),(26,54),(18,49),(8,53)],'c','c'))
    # perna de trás estendida em diagonal + bota
    t.parte(linha([(21,41),(16,50),(12,57)],[6,5],'P','p','Q'))
    t.parte(poly([(6,56),(15,56),(16,61),(5,61)],'B','b','V'))
    # perna da frente flexionada + bota
    t.parte(linha([(28,41),(33,49),(33,57)],[6,5],'P','p','Q'))
    t.parte(poly([(30,56),(38,56),(41,61),(30,61)],'B','b','V'))
    # tronco inclinado: camisa + casaco aberto
    t.parte(poly([(20,22),(32,22),(30,42),(18,42)],'R','r','U'))
    px(t,[(26,24),(26,26),(25,28),(25,30),(25,32),(24,34),(24,36)],'r')
    t.parte(poly([(15,23),(23,22),(22,40),(17,47),(10,46)],'C','c','D'))
    t.parte(poly([(29,22),(37,24),(41,46),(34,47),(29,40)],'C','c','D'))
    t.parte(poly([(20,18),(23,21),(21,27),(17,23)],'C','c','D')); t.parte(poly([(32,18),(29,21),(31,27),(35,23)],'C','c','D'))
    # braço livre: ombro -> cotovelo baixo junto ao corpo -> antebraço cruzando à frente do peito, punho fechado (guarda)
    t.parte(linha([(16,25),(13,33),(21,31)],5,'C','c','D'))
    t.parte(el(22.5,30.5,2.2,2.1,'S','s','T')); px(t,[(22,30),(23,31)],'s')
    # braço da frente: ombro -> cotovelo baixo -> mão à frente na altura da cintura
    t.parte(linha([(36,25),(39,32),(44,35)],5,'C','c','D'))
    t.parte(el(45.5,35,2.3,2.2,'S','s','T'))
    # adaga em diagonal (pegada normal): pomo e cabo saindo por baixo da mão, guarda com gema, lâmina longa com sulco
    t.parte(linha([(45,37),(43,40)],2,'N','n')); px(t,[(44,38)],'n'); px(t,[(42,41)],'G')
    t.parte(poly([(43,31),(49,34),(48,35),(42,32)],'G','g')); px(t,[(46,33)],'J')
    t.parte(poly([(46,31),(54,19),(56,19),(56,21),(49,33)],'L','l','W')); px(t,[(49,28),(51,25),(53,22)],'l')
    # cabeça 1px à frente e 1px abaixada
    t.ox+=2; t.oy+=1
    # pescoço + cabeça
    t.parte(ret(22,18,26,22,'S','s'))
    cab=el(24,12,6.6,7.6,'S','s','T')
    t.parte(cab)
    # rosto (à mão): olhos de lado a lado, sobrancelhas retas, nariz e boca discretos
    px(t,[(19,12),(20,12),(21,12),(26,12),(27,12),(28,12)],'K')        # pálpebra/cílio
    px(t,[(20,13),(21,13),(27,13),(28,13)],'E'); px(t,[(19,13),(26,13)],'Y')
    px(t,[(21,13),(27,13)],'e')
    px(t,[(19,10),(20,10),(21,10),(22,11),(26,11),(27,10),(28,10),(29,10)],'h')  # sobrancelhas
    px(t,[(24,15),(24,14)],'s'); px(t,[(23,17),(24,17)],'m')
    # cabelo liso com volume: UMA massa, topo largo e baixo (não redondo), franja em mechas pontudas até as sobrancelhas,
    # laterais caindo até a bochecha; as mechas são linhas contínuas de sombra (não pontos) + faixa de brilho
    hair=[(15,17),(14,10),(15,6),(18,3),(22,1),(27,1),(31,3),(34,6),(35,10),(34,17),(32,16),(31,11),(29,13),(28,9),(26,13),(24,9),(22,13),(20,9),(18,12),(17,16)]
    t.parte(poly(hair,'H'))
    for pts in [[(18,5),(17,9),(16,14)],[(21,4),(20,8),(19,11)],[(25,3),(24,7),(24,9)],[(28,4),(28,8),(29,11)],[(31,5),(32,9),(33,14)]]:
        t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(20,2),(21,2),(22,2),(23,2),(24,2),(19,3),(26,2),(27,2),(29,3),(30,3),(17,5),(32,6)],'M')
    px(t,[(21,3),(22,3),(28,3)],'M')
    t.ox-=2; t.oy-=1
    return t
PAL={'K':'#0c0a14','S':'#f2cdb0','s':'#c9977c','T':'#ffe6d0','E':'#7f9cc4','e':'#c9dcf5','Y':'#ffffff','m':'#9c5c52',
     'H':'#2a2c40','h':'#131424','M':'#5d6590','C':'#24242f','c':'#131319','D':'#3d3f52','R':'#3c414f','r':'#2a2e3a','U':'#545a6c',
     'P':'#2b2d3c','p':'#171822','Q':'#424560','B':'#2c2c34','b':'#141418','V':'#4a4a58','N':'#2a1c3a','n':'#160e20','G':'#8a6ae0','g':'#4e3a98',
     'J':'#e8d4ff','L':'#dfe3ec','l':'#8c93a6','W':'#ffffff'}
salvar('sung_jinwoo',build(),PAL,'#8a6ae0')
