import sys
from lib import *
# GILTHUNDER — Cavaleiro Sagrado do trovão: cabelo rosa-claro liso e comprido até os ombros (franja de lado tapando um pouco o olho),
# olhos azul-acinzentados; armadura branca com bordas lilás, gola de pelo branca, capa; espada fina erguida soltando raios roxo-azulados.
# Desenho próprio: cabelo cai reto dos dois lados do rosto, espada na diagonal pra cima com raios em zigue-zague na ponta.
def build():
    t=Tela(52,48,oy=6)
    t.parte(massa([poly([(13,9),(31,9),(32,22),(12,22)],'H')],'H','h','M'))
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'P','p'),**poly([(24,31),(29,31),(29,38),(25,38)],'P','p')})
    t.parte({**ret(14,38,21,42,'O','o','Q'),**ret(24,38,31,42,'O','o','Q')})
    tr=poly([(15,18),(30,18),(30,31),(15,31)],'A','a','I')
    tr.update(ret(15,22,30,23,'L','l')); tr.update(ret(21,24,24,30,'L','l')); tr.update(ret(15,29,30,31,'l'))
    t.parte(tr)
    t.parte(massa([el(17,18,4,2,'W'),el(28,18,4,2,'W')],'W','w'))
    t.parte(linha([(15,20),(11,25),(13,29)],3.2,'A','a','I')); t.parte(el(13,30,1.8,1.6,'S','s'))
    t.parte(linha([(36,22),(45,2)],1.6,'B','b'))
    t.parte(ret(33,22,39,23,'Y','y'))
    t.parte(linha([(30,20),(34,24),(36,23)],3.2,'A','a','I')); t.parte(el(36,23.5,1.8,1.6,'S','s'))
    for pts in [[(45,1),(42,-3),(46,-5),(43,-9)],[(46,3),(50,1),(48,-3),(52,-4)]]: t.parte(linha(pts,1,'Z','z'),contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),ret(13,7,15,20,'H'),ret(29,7,31,20,'H'),poly([(14,9),(30,8),(30,12),(24,11),(19,14),(15,12)],'H')],'H','h','M'))
    tira(cab,[(18,13),(19,13),(25,13),(26,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(22,17)],'s')
    t.parte(cab)
    return t
PAL={'K':'#100e16',**SK,'H':'#f4a8c8','h':'#c06a90','M':'#ffd8ea','A':'#eceef4','a':'#a8acbc','I':'#ffffff','L':'#a88ad8','l':'#6a4aa0','W':'#ffffff','w':'#bcbcc8',
     'P':'#5a5a74','p':'#36364a','O':'#3a3448','o':'#1e1a26','Q':'#5a5070','E':'#6a8ab0','B':'#dfe4ee','b':'#8a90a0','Y':'#c8a040','y':'#8a6a20','Z':'#b39dff','z':'#6a5aff'}
salvar('gilthunder',build(),PAL)
