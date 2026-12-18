from lib2 import *
# SUNG JIN-WOO — cabelo PRETO liso com volume, franja caindo em mechas sobre a testa e laterais cobrindo as orelhas (nada de espinhos);
# olhar frio cinza-azulado; casaco preto longo aberto até os joelhos, gola alta, camisa cinza-escura, calça e botas pretas.
# Armas: duas adagas (Kamish) — lâmina longa prateada com fio, guarda roxa e cabo enrolado; uma em pegada invertida, outra à frente.
# Pose: 3/4, pernas afastadas, corpo levemente inclinado, adaga de trás baixa e a da frente em guarda. Proporção ~4,5 cabeças.
def build():
    t=Tela(54,68,ox=3,oy=2)
    # casaco atrás (abas longas)
    t.parte(poly([(14,24),(34,24),(38,54),(31,50),(24,55),(17,50),(10,54)],'c','c'))
    # pernas
    t.parte(poly([(17,40),(23,40),(22,58),(16,58)],'P','p','Q')); t.parte(poly([(26,40),(32,40),(34,58),(28,58)],'P','p','Q'))
    t.parte(poly([(14,57),(23,57),(23,62),(13,62)],'B','b','V')); t.parte(poly([(27,57),(35,57),(37,62),(27,62)],'B','b','V'))
    # tronco: camisa + casaco aberto
    t.parte(poly([(17,22),(31,22),(31,42),(17,42)],'R','r','U'))
    px(t,[(24,24),(24,26),(24,28),(24,30),(24,32),(24,34),(24,36)],'r')
    t.parte(poly([(13,23),(21,22),(21,44),(18,51),(12,50)],'C','c','D'))
    t.parte(poly([(27,22),(35,23),(37,50),(30,51),(27,44)],'C','c','D'))
    t.parte(poly([(18,18),(21,21),(19,27),(15,23)],'C','c','D')); t.parte(poly([(30,18),(27,21),(29,27),(33,23)],'C','c','D'))
    # braço de trás (esquerda da tela) com adaga invertida
    t.parte(linha([(14,25),(11,33),(10,39)],5,'C','c','D'))
    t.parte(el(10,40.5,2.2,2.2,'S','s','T'))
    # adaga de trás (pegada invertida): pomo, cabo enrolado, guarda com gema, lâmina longa com sulco
    px(t,[(9,36)],'G'); t.parte(ret(9,37,10,39,'N','n')); px(t,[(9,38),(10,37)],'n')
    t.parte(poly([(6,42),(13,42),(13,43),(6,43)],'G','g')); px(t,[(9,42)],'J')
    t.parte(poly([(8,44),(11,44),(11,47),(8,58),(7,56),(7,47)],'L','l','W')); px(t,[(9,46),(9,48),(9,50),(8,52)],'l')
    # braço da frente erguido em guarda com a adaga para frente
    t.parte(linha([(34,25),(39,31),(42,27)],5,'C','c','D'))
    t.parte(el(43,26,2.3,2.2,'S','s','T'))
    t.parte(linha([(42,28),(40,31)],2,'N','n')); px(t,[(41,29)],'n'); px(t,[(39,32)],'G')
    t.parte(poly([(40,23),(46,28),(45,29),(39,24)],'G','g')); px(t,[(43,26)],'J')
    t.parte(poly([(44,24),(52,10),(54,11),(54,13),(47,26)],'L','l','W')); px(t,[(47,22),(49,19),(51,15)],'l')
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
    return t
PAL={'K':'#0c0a14','S':'#f2cdb0','s':'#c9977c','T':'#ffe6d0','E':'#7f9cc4','e':'#c9dcf5','Y':'#ffffff','m':'#9c5c52',
     'H':'#2a2c40','h':'#131424','M':'#5d6590','C':'#24242f','c':'#131319','D':'#3d3f52','R':'#3c414f','r':'#2a2e3a','U':'#545a6c',
     'P':'#1e1f29','p':'#101016','Q':'#33354a','B':'#2c2c34','b':'#141418','V':'#4a4a58','N':'#2a1c3a','n':'#160e20','G':'#8a6ae0','g':'#4e3a98',
     'J':'#e8d4ff','L':'#dfe3ec','l':'#8c93a6','W':'#ffffff'}
salvar('sung_jinwoo',build(),PAL,'#8a6ae0')
