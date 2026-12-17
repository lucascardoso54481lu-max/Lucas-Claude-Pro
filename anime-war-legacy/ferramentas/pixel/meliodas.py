import sys
from lib import *
# MELIODAS — loiro bagunçado com um "anteninha" (ahoge) curvada, olhos verdes grandes, camisa branca de manga curta, colete preto,
# gravata verde, calça branca e botas pretas; cabo de dragão da espada quebrada nas costas. Pose: mão aberta à frente (Full Counter, espiral azul).
# ASCENDIDO: Modo Assalto — marca de demônio negra na testa, olhos pretos, marcas escuras subindo pelo rosto, chamas de trevas em volta e Lostvayne na mão.
# Desenho próprio: corpo baixinho (ele é pequeno), cabeça grande, franja em mechas pontudas cobrindo a testa.
evo=len(sys.argv)>1
def corpo(t,g):
    if not g:
        t.parte(linha([(10,8),(16,22)],2.4,'X','x')); t.parte(linha([(8,11),(13,8)],1.6,'Y','y'))   # cabo de dragão da espada quebrada (nas costas)
        t.parte(el(9.5,7,1.8,1.6,'Y','y'))
    t.parte({**poly([(16,32),(21,32),(20,38),(16,38)],'P','p'),**poly([(24,32),(28,32),(29,38),(25,38)],'P','p')})
    t.parte({**ret(14,38,21,42,'O','o','Q'),**ret(24,38,31,42,'O','o','Q')})
    tr=poly([(15,19),(30,19),(31,32),(14,32)],'W','w')
    tr.update(poly([(15,19),(18,19),(20,30),(14,30)],'B','b')); tr.update(poly([(30,19),(27,19),(25,30),(31,30)],'B','b'))
    tr.update(ret(21,20,23,25,'G','g')); tr.update({(22,26):'g'}); tr.update(ret(14,30,31,31,'b')); tr.update(ret(21,30,23,31,'Y','y'))
    t.parte(tr)
    if not g:
        t.parte(linha([(15,21),(12,26),(14,30)],3.4,'W','w')); t.parte(el(14,30.5,2,1.8,'S','s'))
        t.parte(linha([(30,21),(35,22),(38,19)],3.4,'W','w'))
        t.parte({**el(39.5,18,2.3,2.6,'S','s'),**ret(39,14,40,16,'S','s')})           # palma aberta
        for i,(x,y) in enumerate([(43,15),(44,18),(43,21),(41,23),(41,13)]): t.parte({(x,y):'Z' if i%2 else 'z'},contorno=False)
    else:
        t.parte(linha([(15,21),(12,26),(14,30)],3.4,'W','w')); t.parte(el(14,30.5,2,1.8,'S','s'))
        t.parte(linha([(30,21),(35,24),(37,22)],3.4,'W','w')); t.parte(el(38,22,2,1.8,'S','s'))
        t.parte(linha([(37,25),(44,4)],2.2,'L','l')); t.parte(ret(35,23,40,24,'Y','y')); t.parte(linha([(38,25),(36,29)],1.5,'X','x'))
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),poly([(12,9),(9,15),(15,12)],'H'),poly([(32,9),(35,15),(29,12)],'H'),
                      poly([(14,5),(11,1),(18,3)],'H'),poly([(30,5),(34,1),(27,3)],'H'),
                      poly([(15,9),(16,14),(18,10),(20,14),(22,10),(24,14),(26,10),(28,13),(29,9)],'H')],'H','h','M'))
    cab.update(linha([(22,3),(21,-2),(24,-4),(26,-2)],1.2,'H','h'))   # ahoge
    if g:
        tira(cab,[(21,9),(22,9),(23,9),(21,10),(23,10),(22,11)],'D')            # marca de demônio na testa
        olhos(cab,[(18,14),(25,14)],'D','R',2,2)
        tira(cab,[(15,15),(16,16),(29,15),(28,16)],'D')
    else:
        tira(cab,[(17,13),(18,13),(25,13),(26,13)],'K')
        olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(21,17),(22,17),(23,17)] if not g else [(21,17),(22,17)],'s')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,46,oy=4); corpo(t,False); return t
    t=Tela(58,56,oy=9,ox=4)
    tr=Tela(58,56,oy=9,ox=4)
    for pts in [[(9,44),(3,30),(8,18),(4,6)],[(39,44),(46,30),(41,16),(46,4)],[(15,46),(8,36)],[(33,46),(40,36)]]:
        tr.parte(linha(pts,[4.5,3.2,2][:len(pts)-1],'d','D'),contorno=False)
        tr.parte(linha(pts,[1.4,1,0.8][:len(pts)-1],'D'),contorno=False)
    for x,y in [(4,4),(46,0),(0,24),(48,22),(22,-6)]: tr.parte({(x,y):'R',(x,y+1):'d'},contorno=False)
    corpo(t,True)
    return sobrepor(tr,t)
PAL={'K':'#0e0e18',**SK,'H':'#ffd54f','h':'#d49a1a','M':'#fff3a0','W':'#f4f4f4','w':'#b8b8c4','B':'#23232b','b':'#121218','G':'#2e9e4a','g':'#1a6a30',
     'P':'#ece8dc','p':'#a8a294','O':'#2a2a30','o':'#121216','Q':'#4a4a56','E':'#3ccf6a','X':'#5a4a2a','x':'#3a2e18','Y':'#c8a040','y':'#8a6a20',
     'Z':'#7fdcff','z':'#2a8ad8','D':'#14060c','d':'#4a0f1e','R':'#ff3040','L':'#c8ccd8','l':'#7a8090'}
salvar('meliodas_evo' if evo else 'meliodas',build(),PAL)
