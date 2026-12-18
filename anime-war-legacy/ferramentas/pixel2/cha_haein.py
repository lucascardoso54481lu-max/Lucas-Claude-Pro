from lib2 import *
# CHA HAE-IN (ref.: wiki/anime — cabelo LOIRO curto chanel/bob reto na altura do queixo com franja lateral, olhos cinza-claros,
# traje de caçadora vermelho com faixas brancas na frente, ombreira/braçadeira prateada recortada, botas e grevas prateadas;
# arma: espada longa reta e fina, guarda dourada). Pose: espadachim em base baixa, pé da frente avançado, espada nas duas mãos
# em diagonal à frente (ponta baixa/para fora), tronco 3/4. Silhueta esguia, mais leve que o Sung.
def build():
    t=Tela(72,70,ox=3,oy=2)
    # perna de trás estendida (calça vermelha + greva prateada)
    t.parte(linha([(22,40),(17,50),(13,58)],[6,5],'R','r','Q'))
    t.parte(linha([(15,53),(12,60)],4.5,'A','a','I'))
    t.parte(poly([(6,59),(15,59),(16,64),(5,64)],'A','a','I'))
    # perna da frente flexionada
    t.parte(linha([(29,40),(35,48),(35,57)],[6,5],'R','r','Q'))
    t.parte(linha([(35,51),(35,59)],4.8,'A','a','I'))
    t.parte(poly([(31,59),(39,59),(42,64),(31,64)],'A','a','I'))
    # quadril/saia curta do casaco
    t.parte(poly([(19,36),(33,36),(36,44),(16,44)],'R','r','Q'))
    # tronco: casaco vermelho justo com faixas brancas
    t.parte(poly([(20,21),(33,21),(33,37),(19,37)],'R','r','Q'))
    t.parte(poly([(25,21),(28,21),(28,37),(25,37)],'B','b'))
    px(t,[(26,23),(26,26),(26,29),(26,32),(26,35)],'b')
    t.parte(ret(19,34,33,35,'N','n'))  # cinto
    # ombreira prateada recortada (lado de trás)
    t.parte(poly([(14,21),(19,17),(24,19),(22,26),(15,27)],'A','a','I')); px(t,[(16,22),(18,20)],'I')
    # braços: os dois à empunhadura diante do corpo, à direita
    t.parte(linha([(17,24),(22,31),(33,33)],4.6,'R','r','Q'))
    t.parte(linha([(35,23),(38,29),(36,33)],4.6,'R','r','Q'))
    t.parte(poly([(31,19),(36,18),(39,23),(34,25)],'A','a','I'))
    # espada: pomo e cabo nas mãos, guarda dourada, lâmina longa e fina para baixo/frente
    t.parte(linha([(31,30),(37,36)],2.2,'N','n')); px(t,[(30,29)],'G')
    t.parte(el(34,33,2.4,2.2,'S','s','T')); t.parte(el(36.5,34.5,2.2,2.0,'S','s','T'))
    t.parte(poly([(37,34),(41,33),(42,36),(38,38)],'G','g'))
    t.parte(poly([(40,36),(64,54),(67,57),(63,56),(39,38)],'L','l','W'))
    px(t,[(44,39),(48,42),(52,45),(56,48),(60,51)],'l')
    # cabeça
    t.ox+=1
    t.parte(ret(24,17,28,21,'S','s'))
    t.parte(el(26,11,6.2,7.0,'S','s','T'))
    px(t,[(21,11),(22,11),(23,11),(24,11),(28,11),(29,11),(30,11),(31,11)],'K')
    px(t,[(22,12),(23,12),(29,12),(30,12)],'E'); px(t,[(21,12),(28,12)],'Y'); px(t,[(23,12),(30,12)],'e')
    px(t,[(21,9),(22,9),(23,9),(29,9),(30,9),(31,9)],'h')
    px(t,[(26,14)],'s'); px(t,[(25,16),(26,16)],'m')
    # cabelo loiro chanel: topo arredondado, franja lateral caindo à esquerda, pontas retas no queixo
    hair=[(17,18),(17,9),(19,5),(23,2),(28,2),(32,4),(35,8),(36,18),(32,18),(32,10),(30,8),(27,9),(24,7),(21,9),(20,16),(19,18)]
    t.parte(poly(hair,'H','h','M'))
    for pts in [[(19,7),(18,12),(18,17)],[(24,4),(22,8)],[(29,4),(31,8)],[(34,9),(34,17)]]:
        t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(23,3),(24,3),(25,3),(26,3),(22,4),(27,3)],'M')
    return t
PAL={'K':'#120c10','S':'#f5d3bd','s':'#cf9c86','T':'#ffeadb','E':'#8c97ab','e':'#d4dbe8','Y':'#ffffff','m':'#b5655d',
     'H':'#f0d385','h':'#b8913f','M':'#fff2c0','R':'#c4202e','r':'#7c1019','Q':'#ee4a55','B':'#f2f0f4','b':'#b8b4c4',
     'N':'#3a2630','n':'#1e1218','A':'#b4bccc','a':'#6c7488','I':'#eef2fa','G':'#e8b84a','g':'#9a7020','L':'#e4e8f2','l':'#8890a4','W':'#ffffff'}
salvar('cha_haein',build(),PAL,'#ff7a8a')
