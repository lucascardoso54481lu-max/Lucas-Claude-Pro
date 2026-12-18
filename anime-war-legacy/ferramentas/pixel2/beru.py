from lib2 import *
# BERU — formiga-rei humanoide (sombra): cabeça alongada de formiga com olhos compostos roxos brilhando e MANDÍBULAS curvas,
# ANTENAS longas segmentadas curvando para trás, 2 pares de ASAS de inseto atrás (membrana translúcida com nervuras),
# exoesqueleto preto-arroxeado em placas, cintura fina, braços longos com espinhos no antebraço e 3 garras, pernas finas com joelho
# espinhoso. Pose: curvado para frente, garras abertas prontas para atacar. Mais alto que o Sung (~78 px).
def build():
    t=Tela(76,84,ox=4,oy=2)
    # asas (atrás de tudo): par de cima maior, par de baixo menor
    for l in (-1,1):
        cx=34
        t.parte(poly([(cx+l*4,26),(cx+l*30,4),(cx+l*33,10),(cx+l*22,30),(cx+l*8,32)],'A','a'))
        t.parte(poly([(cx+l*4,32),(cx+l*26,38),(cx+l*24,44),(cx+l*8,38)],'A','a'))
        t.parte(linha([(cx+l*6,28),(cx+l*30,7)],1,'a'),contorno=False)
        t.parte(linha([(cx+l*8,30),(cx+l*22,22),(cx+l*28,18)],1,'a'),contorno=False)
        t.parte(linha([(cx+l*6,34),(cx+l*24,40)],1,'a'),contorno=False)
    # pernas dobradas em base larga: coxa para fora, joelho com espinho, canela para dentro, pé com garras
    for l,dk in ((-1,0),(1,2)):
        x=34+l*5
        t.parte(linha([(x,50),(x+l*10,60+dk),(x+l*7,71),(x+l*9,78)],[4,3,3],'X','x','Z'))
        t.parte(poly([(x+l*10,57+dk),(x+l*15,55+dk),(x+l*11,61+dk)],'X','x','Z'))
        t.parte(poly([(x+l*5,77),(x+l*14,77),(x+l*15,80),(x+l*4,80)],'X','x','Z'))
    # abdômen/pelve em placas e cintura fina
    t.parte(poly([(28,44),(40,44),(42,52),(34,55),(26,52)],'X','x','Z')); px(t,[(30,48),(31,48),(32,48),(36,48),(37,48),(38,48)],'x')
    t.parte(poly([(31,40),(37,40),(36,46),(32,46)],'X','x','Z'))
    # tórax largo com placas e esterno
    t.parte(poly([(24,22),(44,22),(42,36),(37,42),(31,42),(26,36)],'X','x','Z'))
    for y in (27,31,35): px(t,[(30,y),(31,y),(32,y),(36,y),(37,y),(38,y)],'x')
    px(t,[(34,25),(34,27),(34,29),(34,31),(34,33)],'V')
    # ombreiras com espinhos
    for l in (-1,1):
        t.parte(poly([(34+l*8,20),(34+l*15,19),(34+l*20,14),(34+l*17,24),(34+l*11,27)],'X','x','Z'))
    # braço esquerdo (tela): baixo e aberto
    t.parte(linha([(21,23),(14,34),(9,44)],[5,4],'X','x','Z'))
    t.parte(poly([(13,37),(5,33),(10,41)],'X','x','Z'))
    t.parte(poly([(6,41),(12,40),(12,46),(7,47)],'X','x','Z'))
    for dx,dy in ((1,8),(-2,9),(-5,7)): t.parte(linha([(8,46),(8+dx,46+dy)],1.6,'W','w'))
    # braço direito: erguido, garras abertas para cima (golpe)
    t.parte(linha([(47,23),(56,26),(62,16)],[5,4],'X','x','Z'))
    t.parte(poly([(57,22),(65,24),(59,27)],'X','x','Z'))
    t.parte(poly([(59,10),(65,11),(65,17),(60,17)],'X','x','Z'))
    for dx,dy in ((-3,-8),(0,-9),(4,-7)): t.parte(linha([(62,11),(62+dx,11+dy)],1.6,'W','w'))
    # pescoço
    t.parte(ret(32,17,36,22,'x','x'))
    # cabeça de formiga: alongada, coroa de espinhos nas laterais, afinando no queixo
    t.parte(poly([(25,9),(22,3),(28,5),(30,2),(34,4),(38,2),(40,5),(46,3),(43,9),(41,14),(37,19),(31,19),(27,14)],'X','x','Z'))
    # olhos em fenda inclinados (brilho roxo)
    px(t,[(28,9),(29,9),(30,10),(31,10),(32,11),(29,10),(30,11),(31,11)],'O'); px(t,[(28,9),(29,9)],'I')
    px(t,[(40,9),(39,9),(38,10),(37,10),(36,11),(39,10),(38,11),(37,11)],'O'); px(t,[(40,9),(39,9)],'I')
    px(t,[(34,6),(34,7),(33,8),(35,8)],'V'); px(t,[(34,13),(34,14),(34,15)],'x')
    # mandíbulas curvas (exoesqueleto) com ponta clara
    t.parte(linha([(31,18),(27,21),(28,25)],2.2,'X','x','Z')); t.parte(linha([(37,18),(41,21),(40,25)],2.2,'X','x','Z'))
    px(t,[(28,25),(40,25)],'W')
    # antenas segmentadas curvando para trás
    for l in (-1,1):
        t.parte(linha([(34+l*3,4),(34+l*6,-1),(34+l*13,-2),(34+l*21,1)],1.4,'X'))
        px(t,[(34+l*7,-1),(34+l*13,-1)],'Z')
    return t
PAL={'K':'#0a0612','X':'#2b2140','x':'#150f24','Z':'#4e3d74','A':'#cbbdf0','a':'#7d69b8','O':'#c98cff','o':'#8a4ae0','I':'#f2dcff',
     'V':'#a66bff','W':'#d9d3ea','w':'#8b84a2'}
salvar('beru',build(),PAL,'#a66bff')
