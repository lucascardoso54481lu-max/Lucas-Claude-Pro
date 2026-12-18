from lib2 import *
# TUSK (ref.: wiki/anime — xamã Alto Orc: CAPUZ/manto negro enorme com bordas recortadas como fumaça, rosto VERMELHO com
# PRESAS brancas saindo da mandíbula e tatuagens, colar de contas brancas grandes, mãos vermelhas, CAJADO comprido com cabeça
# em gancho e orbe; magia roxa). Pose: conjurando — cajado erguido na mão da frente, mão de trás aberta com magia roxa,
# corpo largo e curvado sob o manto. Mais alto e volumoso que humano (~80 px).
def build():
    t=Tela(80,86,ox=4,oy=3)
    # manto negro: silhueta larga em sino, barra recortada como fumaça
    t.parte(poly([(26,14),(42,12),(52,24),(58,50),(62,74),(56,72),(52,78),(46,73),(40,79),(34,73),(28,78),(22,72),(16,76),(14,70),(16,46),(20,24)],'C','c','D'))
    for pts in [[(30,30),(28,50),(26,70)],[(40,32),(42,52),(44,72)],[(35,40),(35,74)]]:
        t.parte(linha(pts,1,'c'),contorno=False)
    # colar de contas brancas
    for i,(x,y) in enumerate([(25,28),(28,31),(31,33),(35,34),(39,33),(42,31),(45,28)]): t.parte(el(x,y,1.9,1.9,'W','w'))
    # braço de trás (manga) + mão vermelha com magia roxa
    t.parte(linha([(22,26),(14,36),(10,40)],[8,7],'C','c','D'))
    t.parte(el(8,41,3.4,3.2,'S','s','T')); px(t,[(5,39),(6,38)],'S')
    t.parte(el(5,34,4.6,4.6,'F','f','O')); t.parte(el(5,34,2,2,'O'),contorno=False)
    # braço da frente (manga) segurando o cajado alto
    t.parte(linha([(48,24),(56,32),(60,30)],[8,7],'C','c','D'))
    # cajado: haste comprida, cabeça em gancho com orbe roxo e penduricalhos
    t.parte(linha([(62,74),(62,6)],2.6,'N','n'))
    t.parte(el(61.5,30.5,3.2,3.0,'S','s','T')); px(t,[(60,29),(60,31)],'s')
    t.parte(linha([(62,6),(66,1),(70,4),(69,10),(65,11)],2.2,'N','n'))
    t.parte(el(66,6,2.6,2.6,'F','f','O'))
    # rosto vermelho dentro do capuz: testa larga, olhos acesos, presas grandes, tatuagens
    t.parte(el(34,20,8.4,7.6,'S','s','T'))
    px(t,[(29,18),(30,18),(31,18),(37,18),(38,18),(39,18)],'K'); px(t,[(30,19),(31,19),(37,19),(38,19)],'E')
    px(t,[(34,16),(34,17),(33,15),(35,15),(28,22),(40,22)],'k')
    t.parte(poly([(28,21),(31,25),(31,28),(29,27)],'W','w')); t.parte(poly([(40,21),(37,25),(37,28),(39,27)],'W','w'))
    px(t,[(32,24),(33,24),(34,24),(35,24),(36,24)],'k')
    # capuz: grande, pontudo, bordas esfiapadas, sombra sobre a testa
    t.parte(poly([(22,26),(20,14),(24,6),(32,0),(40,2),(48,8),(50,18),(48,28),(44,20),(42,14),(35,12),(28,14),(25,20)],'C','c','D'))
    px(t,[(29,13),(30,13),(31,13),(32,13),(33,13),(34,13),(35,13),(36,13),(37,13),(38,13),(39,13)],'c')
    px(t,[(31,2),(32,2),(25,7),(26,6)],'D')
    return t
PAL={'K':'#0a0608','S':'#c8342e','s':'#7e1a18','T':'#ee6a5a','k':'#4a0a0c','E':'#7ef0ff','W':'#ece8dc','w':'#9a9482',
     'C':'#1e1a2a','c':'#0c0a14','D':'#3a3450','N':'#4a3424','n':'#241810','F':'#a24dff','f':'#5c1fc4','O':'#f0d0ff'}
salvar('tusk',build(),PAL,'#a24dff')
