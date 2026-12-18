from lib2 import *
# TANK ★ (ref.: anime/manhwa — o urso de sombra de pé, enorme, com a juba de chamas roxas ardendo mais alto e linhas de energia
# pelo corpo). Pose diferente da base: ERGUIDO nas patas de trás, braços abertos acima da cabeça com garras à mostra, rugindo
# para cima — postura de intimidação. Silhueta alta e larga (maior que a forma base).
def build():
    t=Tela(84,92,ox=4,oy=10)
    # chamas roxas altas atrás da cabeça e ombros
    for pts in [[(30,30),(24,18),(26,8),(20,-2)],[(38,26),(35,12),(39,2),(35,-8)],[(46,26),(48,12),(45,2),(50,-8)],[(54,30),(60,18),(58,8),(64,-2)]]:
        t.parte(linha(pts,[9,7,3],'F','f','O'))
    for pts in [[(38,24),(36,12),(38,5)],[(46,24),(47,12),(46,5)]]: t.parte(linha(pts,1.6,'O'),contorno=False)
    # pernas de trás grossas e curtas, pés com garras
    t.parte(linha([(32,58),(28,68),(26,76)],[14,12],'A','a','I')); t.parte(linha([(52,58),(56,68),(58,76)],[14,12],'A','a','I'))
    t.parte(poly([(17,74),(33,74),(34,80),(16,80)],'A','a','I')); t.parte(poly([(51,74),(67,74),(68,80),(50,80)],'A','a','I'))
    px(t,[(17,80),(21,80),(25,80),(29,80),(51,80),(55,80),(59,80),(63,80)],'W')
    # corpo em pé: barriga larga, peito
    t.parte(poly([(26,30),(58,30),(64,48),(58,64),(26,64),(20,48)],'A','a','I'))
    t.parte(el(42,50,11,10,'B','b'))
    for pts in [[(26,40),(34,46),(32,56)],[(58,40),(50,46),(52,56)],[(36,34),(42,38),(48,34)]]: t.parte(linha(pts,1.2,'F'),contorno=False)
    # braços erguidos, garras abertas
    t.parte(linha([(28,34),(16,26),(12,12)],[12,10],'A','a','I')); t.parte(linha([(56,34),(68,26),(72,12)],[12,10],'A','a','I'))
    t.parte(el(12,10,6,5,'A','a','I')); t.parte(el(72,10,6,5,'A','a','I'))
    for (x,y,dx) in ((6,4,-2),(10,2,-1),(14,2,0),(70,2,0),(74,2,1),(78,4,2)): t.parte(poly([(x-1,y+3),(x+1,y+3),(x+dx,y-3)],'W','w'))
    # cabeça erguida rugindo pra cima: focinho apontando para cima, boca aberta
    t.parte(el(42,24,10,9,'A','a','I'))
    t.parte(el(33,15,3.4,3.4,'A','a','I')); t.parte(el(51,15,3.4,3.4,'A','a','I')); px(t,[(33,15),(51,15)],'f')
    t.parte(poly([(35,22),(49,22),(47,32),(37,32)],'B','b','I'))
    t.parte(poly([(37,25),(47,25),(46,31),(38,31)],'R','r'))
    px(t,[(38,25),(41,25),(44,25),(46,25),(39,30),(45,30)],'W'); px(t,[(40,22),(43,22)],'K')
    px(t,[(36,19),(37,19),(47,19),(48,19)],'E'); px(t,[(36,18),(48,18)],'e')
    return t
PAL={'K':'#06040c','A':'#2c2448','a':'#130f24','I':'#54468a','B':'#3e3460','b':'#1e1834','F':'#c066ff','f':'#7424e0','O':'#f6dcff',
     'W':'#f2eefa','w':'#9a94b0','R':'#8a1238','r':'#46081c','E':'#f4e4ff','e':'#ffffff'}
salvar('tank_evo',build(),PAL,'#c066ff',ret=[26,4,32])
