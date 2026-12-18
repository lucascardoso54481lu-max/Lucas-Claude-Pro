from kit import *
# KAKASHI (ref.: anime — cabelo PRATEADO espetado e inclinado para um lado, MÁSCARA azul-escura cobrindo nariz e boca, bandana
# inclinada tapando o olho esquerdo (sharingan), colete verde de jōnin com bolsos, roupa azul-marinho, luvas). Pose: agachado
# baixo pronto pra saltar, RAIKIRI (raio) na mão de trás puxada pra baixo, kunai na mão da frente. ~56px.
def build():
    t=Tela(66,62,ox=3,oy=4)
    t.parte(linha([(21,36),(13,42),(10,50)],[6,5],'P','p','Q')); bota(t,10,48,8,4,-1)
    t.parte(linha([(28,36),(37,40),(38,50)],[6,5],'P','p','Q')); bota(t,35,48,8,4,1)
    t.parte(poly([(17,18),(33,17),(34,36),(16,36)],'G','g','J'))
    for (x,y) in ((19,24),(28,24),(19,30),(28,30)): t.parte(ret(x,y,x+3,y+3,'G','g'))
    t.parte(ret(24,18,26,36,'g'))
    t.parte(linha([(17,21),(10,28),(8,36)],4.6,'P','p','Q')); mao(t,8,37)
    for pts in [[(8,37),(3,42),(5,46)],[(7,39),(2,38)],[(9,40),(12,46)],[(6,36),(1,33)]]: t.parte(linha(pts,1,'A'),contorno=False)
    t.parte(el(8,38,2.2,2.2,'I','A'),contorno=False)
    t.parte(linha([(33,20),(40,24),(44,22)],4.6,'P','p','Q')); mao(t,45.5,21.5)
    t.parte(poly([(47,20),(54,16),(55,17),(48,22)],'L','l','X')); t.parte(el(45,23.5,1.4,1.4,'L','l'))
    t.parte(ret(22,13,28,17,'P','p'))
    t.parte(el(25,9,6,6.6,'S','s','T'))
    t.parte(poly([(19,10),(31,10),(31,15),(25,17),(19,15)],'P','p','Q'))
    px(t,[(26,8),(27,8),(28,8)],'K'); px(t,[(26,9),(27,9),(28,9)],'E')
    t.parte(poly([(18,4),(32,5),(32,7),(18,9)],'N','n')); t.parte(poly([(20,5),(26,5),(25,10),(19,9)],'N','n'))
    t.parte(ret(25,5,29,7,'L','l'))
    px(t,[(21,9),(22,9),(23,9)],'R'); px(t,[(22,10)],'R')
    hair=[(18,4),(16,-1),(20,0),(20,-5),(25,-1),(27,-7),(30,-1),(35,-5),(34,1),(39,0),(34,5)]
    t.parte(poly(hair,'H','h','M'))
    return t
PAL={'K':'#0a0a10','S':'#f0d0b4','s':'#c09880','T':'#ffe8d4','E':'#2a2a30','R':'#e01a2a','H':'#d8dce6','h':'#8a90a4','M':'#ffffff',
     'P':'#2a3450','p':'#141a2a','Q':'#44507a','G':'#5a7a3a','g':'#2e4a1a','J':'#7e9e5a','N':'#2a4a8a','n':'#14284a',
     'B':'#2a3450','b':'#141a2a','V':'#44507a','L':'#c8ccd8','l':'#7a8094','X':'#ffffff','A':'#9ae0ff','I':'#ffffff'}
salvar('kakashi',build(),PAL,'#9ae0ff')
