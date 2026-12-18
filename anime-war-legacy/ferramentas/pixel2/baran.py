from kit import *
# BARAN, REI DEMÔNIO (ref.: wiki/anime — demônio alto de armadura/pele roxo-escura com detalhes DOURADOS, CHIFRES grandes curvos,
# cabelo BRANCO longo e esvoaçante, olhos vermelhos, cauda; ESPADA de RAIO azul e chicote). Pose: em pé imponente, espada de raio
# baixa em diagonal numa mão, a outra aberta com faíscas, cabelo e cauda esvoaçando. Chefe: grande (~74px).
def build():
    t=Tela(76,84,ox=4,oy=4)
    t.parte(poly([(24,6),(12,4),(4,12),(8,14),(2,22),(10,20),(8,30),(16,22),(22,18)],'H','h','M'))
    t.parte(linha([(30,46),(18,56),(10,52),(4,58)],[4,3,2],'C','c','D'))
    t.parte(linha([(26,46),(22,58),(20,70)],[7,6],'C','c','D')); bota(t,20,68,10,5,-1,('C','c','D'))
    t.parte(linha([(34,46),(38,58),(39,70)],[7,6],'C','c','D')); bota(t,36,68,10,5,1,('C','c','D'))
    for (x,y) in ((22,58),(38,58)): t.parte(el(x,y,3,2.4,'G','g'))
    t.parte(poly([(22,40),(38,40),(40,50),(20,50)],'C','c','D')); t.parte(ret(22,40,38,42,'G','g'))
    t.parte(poly([(20,18),(40,18),(38,42),(22,42)],'C','c','D'))
    for pts in [[(24,22),(28,30),(26,38)],[(36,22),(32,30),(34,38)]]: t.parte(linha(pts,1.2,'V'),contorno=False)
    px(t,[(30,24),(30,28),(30,32)],'G')
    t.parte(poly([(14,20),(20,14),(26,18),(22,24),(15,25)],'G','g','Y')); t.parte(poly([(46,20),(40,14),(34,18),(38,24),(45,25)],'G','g','Y'))
    t.parte(linha([(16,24),(12,34),(10,42)],5,'C','c','D')); t.parte(el(9.5,43.5,2.6,2.4,'C','c','D'))
    for pts in [[(8,46),(5,50),(7,53)],[(11,47),(12,52)]]: t.parte(linha(pts,1,'E'),contorno=False)
    t.parte(linha([(44,24),(48,32),(50,38)],5,'C','c','D')); t.parte(el(50.5,39,2.6,2.4,'C','c','D'))
    t.parte(poly([(48,40),(53,40),(53,42),(48,42)],'G','g'))
    t.parte(poly([(50,43),(54,43),(70,74),(66,76)],'E','e','O'))
    t.parte(linha([(53,46),(57,52),(55,56),(60,62),(58,66),(64,72)],1,'O'),contorno=False)
    t.parte(ret(27,13,33,18,'C','c'))
    t.parte(el(30,9,6,6.6,'C','c','D'))
    px(t,[(26,8),(27,8),(28,9),(32,9),(33,8),(34,8)],'R'); px(t,[(27,8),(33,8)],'Y')
    px(t,[(28,13),(29,13),(30,13),(31,13),(32,13)],'K'); px(t,[(29,13),(31,13)],'W')
    t.parte(linha([(25,4),(19,0),(16,-4),(18,-8)],[3,2.4,1.6],'W','w')); t.parte(linha([(35,4),(41,0),(44,-4),(42,-8)],[3,2.4,1.6],'W','w'))
    t.parte(poly([(24,6),(26,1),(30,0),(34,1),(36,6),(33,4),(30,3),(27,4)],'H','h','M'))
    return t
PAL={'K':'#0a0610','C':'#3a2456','c':'#1c1030','D':'#5e3c88','V':'#a86cff','G':'#d8a838','g':'#8a6418','Y':'#fff0a0',
     'H':'#eceaf4','h':'#a8a4c0','M':'#ffffff','R':'#ff2a2a','W':'#d8d0c0','w':'#8a8070','E':'#5ab8ff','e':'#1e6ac8','O':'#e0f6ff'}
salvar('baran',build(),PAL)
