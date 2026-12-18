from lib2 import *
# TANK (ref.: wiki/anime — sombra-urso gigante (ex-chefe Urso de Gelo): corpo NEGRO-arroxeado maciço com linhas roxas brilhando,
# CHAMA roxa subindo pela nuca/dorso, olhos acesos, bocarra aberta com presas brancas, patas enormes com garras; ruge curvado).
# Pose: quadrúpede em investida, ombros altos, cabeça baixa projetada à frente com a boca escancarada, pata da frente erguida.
# Silhueta larga e pesada (bem maior que um humano); juba em chamas onduladas (não espinhos) como marca. ret no rosto.
def build():
    t=Tela(92,66,ox=3,oy=8)
    # chamas roxas onduladas da nuca/dorso (línguas curvas inclinadas pra trás)
    for base,pts in [((16,26),[(16,26),(11,18),(12,10),(8,4)]),((24,22),[(24,22),(20,12),(22,4),(17,-4)]),
                     ((33,20),[(33,20),(30,10),(33,2),(28,-6)]),((42,19),[(42,19),(40,9),(44,1),(40,-7)]),((50,20),[(50,20),(50,11),(55,4),(52,-3)])]:
        t.parte(linha(pts,[8,6,3],'F','f','O'))
    for pts in [[(24,22),(21,13),(22,7)],[(33,20),(31,11),(33,5)],[(42,19),(41,10),(43,4)]]:
        t.parte(linha(pts,1.6,'O'),contorno=False)
    # pernas de trás
    t.parte(linha([(18,36),(13,46),(14,54)],[13,11],'A','a','I'))
    t.parte(poly([(6,52),(20,52),(21,58),(5,58)],'A','a','I')); px(t,[(6,58),(10,58),(14,58),(18,58)],'W')
    # corpo maciço
    t.parte(poly([(9,32),(15,22),(30,17),(48,16),(60,20),(64,32),(58,45),(40,47),(22,45),(11,41)],'A','a','I'))
    # linhas roxas brilhando no corpo (rachaduras de sombra)
    for pts in [[(20,28),(28,34),(36,32),(44,38)],[(30,22),(38,26),(48,24)],[(16,38),(24,42)]]:
        t.parte(linha(pts,1.2,'F'),contorno=False)
    # perna da frente de apoio
    t.parte(linha([(48,38),(50,48),(49,55)],[13,11],'A','a','I'))
    t.parte(poly([(42,53),(56,53),(58,58),(41,58)],'A','a','I')); px(t,[(42,58),(46,58),(50,58),(54,58)],'W')
    # cabeça: crânio, orelhas redondas, focinho claro
    t.parte(el(62,20,9,8.5,'A','a','I'))
    t.parte(el(56,12,3.4,3.4,'A','a','I')); t.parte(el(65,11,3.4,3.4,'A','a','I'))
    px(t,[(56,12),(65,11)],'f')
    # maxilar de cima (focinho) e de baixo, boca escancarada
    t.parte(poly([(64,15),(80,14),(84,17),(82,20),(66,21)],'B','b','I'))
    t.parte(poly([(66,25),(80,25),(78,30),(66,30)],'B','b'))
    t.parte(poly([(66,20),(82,20),(80,25),(66,26)],'R','r'))
    px(t,[(69,20),(72,20),(75,20),(78,20),(70,25),(74,25),(77,24)],'W'); px(t,[(69,21),(75,21),(74,24)],'W')
    px(t,[(83,15),(84,16)],'K')                                             # trufa
    # olho aceso + sobrancelha de chama
    px(t,[(63,15),(64,15),(65,15)],'E'); px(t,[(64,14)],'e'); px(t,[(62,15)],'F')
    t.parte(linha([(59,13),(66,12)],1,'F'),contorno=False)
    # pata da frente erguida com garras (diante do peito)
    t.parte(linha([(58,30),(64,36),(70,34)],[9,8],'A','a','I'))
    t.parte(el(72,34,4.6,4.2,'A','a','I'))
    for (x,y) in ((76,30),(78,34),(76,38)): t.parte(poly([(x-1,y-1),(x+4,y),(x,y+1)],'W','w'))
    return t
PAL={'K':'#06040c','A':'#2c2448','a':'#130f24','I':'#54468a','B':'#3e3460','b':'#1e1834','F':'#b05cff','f':'#6a22d6','O':'#f0d0ff',
     'W':'#f2eefa','w':'#9a94b0','R':'#8a1238','r':'#46081c','E':'#f4e4ff','e':'#ffffff'}
salvar('tank',build(),PAL,'#a24dff',ret=[56,4,30])
