import sys
from lib import *
# KILLUA — cabelo branco-prateado bagunçado e cheio (franja caindo), olhos azul-claros, camisa de gola alta azul-escura sob túnica
# branca de manga curta, bermuda, tênis roxos. Pose: mão em garra afiada pra frente, faíscas azuis na outra.
# ASCENDIDO: Godspeed — cabelo eriçado pra cima, corpo tomado por eletricidade azul, raios em zigue-zague e pele azulada brilhante.
# Desenho próprio: cabeça larga com tufos laterais, corpo magro.
evo=len(sys.argv)>1
def corpo(t,g):
    C='T' if not g else 'Q'
    t.parte({**poly([(17,31),(21,31),(20,38),(16,38)],'D','d'),**poly([(24,31),(28,31),(29,38),(25,38)],'D','d')})
    t.parte({**ret(14,38,21,42,'P','p','R'),**ret(24,38,31,42,'P','p','R')})
    tr=poly([(15,18),(30,18),(31,32),(14,32)],'W','w','L' if not g else 'Q')
    tr.update(poly([(19,18),(26,18),(23,22),(22,22)],'N','n'))
    t.parte(tr)
    t.parte(linha([(15,20),(11,25),(9,22)],3.2,'W','w')); t.parte(el(8,21,2,1.8,'S','s'))
    for x,y in [(5,18),(6,23),(3,21)]: t.parte({(x,y):'Z',(x,y+1):'z'},contorno=False)
    t.parte(linha([(30,20),(35,22),(39,20)],3.2,'W','w'))
    t.parte({**el(40,20,2,1.8,'S','s'),**linha([(41,18),(44,16)],1,'S','s'),**linha([(42,20),(45,19)],1,'S','s'),**linha([(41,22),(44,22)],1,'S','s')})
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    if not g:
        cab.update(massa([el(22,7,10,5,'H'),poly([(12,8),(9,14),(15,12)],'H'),poly([(32,8),(35,14),(29,12)],'H'),poly([(14,4),(13,-1),(19,3)],'H'),
                          poly([(19,3),(22,-2),(25,3)],'H'),poly([(25,3),(31,-1),(30,4)],'H'),poly([(17,9),(19,13),(21,9),(23,13),(25,9),(27,12),(28,9)],'H')],'H','h','M'))
    else:
        cab.update(massa([el(22,7,10,5,'H'),poly([(12,8),(5,0),(16,4)],'H'),poly([(16,4),(15,-6),(21,3)],'H'),poly([(21,3),(23,-8),(26,3)],'H'),
                          poly([(26,3),(32,-6),(29,4)],'H'),poly([(29,4),(40,0),(32,9)],'H'),poly([(17,9),(19,12),(21,9),(23,12),(25,9),(27,11),(28,9)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(25,13),(26,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(21,17),(22,17)],'s')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,46,oy=4); corpo(t,False); return t
    t=Tela(56,54,oy=8,ox=3)
    corpo(t,True)
    raios=[[(2,6),(6,10),(3,14),(8,18)],[(50,4),(46,9),(51,13),(47,18)],[(4,30),(8,34),(5,38)],[(48,28),(44,33),(49,37)],[(26,-6),(23,-2),(27,1)]]
    for r in raios: t.parte(linha(r,1.2,'Z','z'),contorno=False)
    for x,y in [(10,0),(40,-4),(0,22),(50,22),(14,44),(38,44)]: t.parte({(x,y):'L',(x+1,y):'Z'},contorno=False)
    return t
PAL={'K':'#0e1020',**SK,'H':'#e6eaf2','h':'#a8b0c4','M':'#ffffff','W':'#f2f2f4','w':'#b8bccc','L':'#ffffff','N':'#2a3a7a','n':'#1a2450',
     'D':'#3a4a6a','d':'#222c44','P':'#6a4aa0','p':'#3e2868','R':'#9070d0','E':'#4aa8ff','Z':'#5ad8ff','z':'#2a7ad8','Q':'#c8f0ff','T':'#000'}
salvar('killua_evo' if evo else 'killua',build(),PAL)
