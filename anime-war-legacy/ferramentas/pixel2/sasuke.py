from kit import *
# SASUKE (ref.: Shippuden — cabelo PRETO-azulado espetado pra trás com franjas longas dos lados do rosto, SHARINGAN vermelho,
# camisa branca de gola alta aberta no peito, corda roxa na cintura, calça escura, espada KUSANAGI reta). Pose: esgrima baixa —
# espada estendida para o lado/baixo na mão da frente, CHIDORI (raios azuis) na mão de trás, base larga e olhar frio.
def build():
    t=Tela(72,64,ox=3,oy=3)
    t.parte(linha([(22,38),(16,48),(12,55)],[6,5],'P','p','Q')); bota(t,12,53,8,4,-1)
    t.parte(linha([(29,38),(35,47),(36,55)],[6,5],'P','p','Q')); bota(t,33,53,8,4,1)
    t.parte(poly([(16,32),(35,32),(37,44),(14,44)],'P','p','Q'))
    t.parte(poly([(18,18),(33,18),(34,34),(17,34)],'W','w','Z'))
    t.parte(poly([(23,18),(28,18),(26,26)],'S','s'))
    t.parte(ret(17,31,34,33,'V','v')); t.parte(poly([(22,33),(26,33),(24,40)],'V','v'))
    t.parte(linha([(18,21),(12,28),(8,26)],4.6,'W','w','Z')); mao(t,7,26)
    for pts in [[(7,26),(2,20),(4,16)],[(6,27),(0,28),(-2,24)],[(8,24),(6,18)],[(5,29),(2,33)]]: t.parte(linha(pts,1,'A'),contorno=False)
    t.parte(el(6,26,2.4,2.4,'I','A'),contorno=False)
    t.parte(linha([(33,21),(40,27),(45,30)],4.6,'W','w','Z')); mao(t,46.5,30.5)
    t.parte(linha([(43,29),(46,31)],2,'N','n'))
    t.parte(poly([(48,30),(68,40),(70,42),(66,41),(47,32)],'L','l','X')); px(t,[(52,33),(56,35),(60,37),(64,39)],'l')
    t.parte(ret(23,14,28,18,'S','s'))
    rosto(t,25.5,9,6,6.8,olhos=(-2.5,3),oy=1,olho='R',boca=False)
    px(t,[(25,15)],'m')
    hair=[(17,14),(17,6),(15,1),(19,2),(20,-3),(24,0),(28,-4),(31,0),(36,-2),(34,4),(38,6),(34,8),(33,14),(31,9),(28,7),(25,9),(22,7),(20,9)]
    t.parte(poly(hair,'H','h','M'))
    for pts in [[(19,4),(18,9),(18,13)],[(32,4),(33,9),(33,13)]]: t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(22,1),(23,1),(27,0),(29,1)],'M')
    return t
PAL={'K':'#0a0810','S':'#f2d2bc','s':'#c49a84','T':'#ffeadc','R':'#e01a2a','Y':'#ffffff','m':'#9c5c52','h':'#0c0c1c',
     'H':'#1e2034','M':'#4a5080','W':'#eeeef2','w':'#a8a8b8','Z':'#ffffff','V':'#7a4ab8','v':'#4a2478',
     'P':'#2a2a3a','p':'#14141e','Q':'#44445a','B':'#2a2a30','b':'#141418','N':'#3a2a1a','n':'#1e140a','L':'#dfe3ec','l':'#8c93a6','X':'#ffffff',
     'A':'#7ad0ff','I':'#ffffff'}
salvar('sasuke',build(),PAL,'#7ad0ff')
