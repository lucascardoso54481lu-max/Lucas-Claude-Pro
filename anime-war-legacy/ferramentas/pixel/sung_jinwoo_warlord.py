from lib import *
# SUNG JIN-WOO MONARCA — armadura negra do Monarca das Sombras com placas afiadas e detalhes roxos brilhando, cabelo preto
# espetado para trás, olhos roxos/azuis brilhando, sobretudo longo negro esvoaçando, adaga Kamish preta numa mão e adaga roxa na outra.
# Pose: avanço de batalha, uma adaga à frente baixa, outra erguida atrás, névoa sombria aos pés.
def build():
    t=Tela(50,52,oy=6)
    t.parte(massa([poly([(14,19),(30,19),(40,44),(4,44)],'X')],'X','x','Z'))
    for x,y in [(6,44),(12,45),(30,45),(38,44),(20,46)]: t.parte(el(x,y,3,1.5,'V','v'),contorno=False)
    t.parte({**poly([(14,31),(20,31),(17,41),(11,41)],'P','p','Q'),**poly([(23,31),(29,31),(33,41),(27,41)],'P','p','Q')})
    t.parte({**ret(9,40,18,43,'P','p','Q'),**ret(27,40,36,43,'P','p','Q')})
    tr=poly([(14,19),(29,19),(30,32),(13,32)],'P','p','Q')
    tr.update(poly([(17,21),(26,21),(21.5,27)],'p')); tr.update({(21,23):'E',(22,23):'E',(21,24):'E',(22,24):'E'})
    tr.update(ret(13,29,30,30,'p')); tr.update({(15,29):'E',(28,29):'E'})
    t.parte(tr)
    t.parte(massa([poly([(9,19),(16,16),(17,22),(10,24),(8,22)],'P')],'P','p','Q')); t.parte(massa([poly([(34,19),(27,16),(26,22),(33,24),(35,22)],'P')],'P','p','Q'))
    t.parte({(10,18):'E',(33,18):'E'},contorno=False)
    t.parte({**poly([(36,28),(46,32),(37,30)],'B','b','A'),**ret(34,27,36,30,'V','v')})
    t.parte({**linha([(30,22),(33,27),(35,28)],3.2,'P','p','Q'),**el(35,28.5,1.8,1.8,'P','p')})
    t.parte({**poly([(8,16),(2,6),(4,6),(9,14)],'D','d','E'),**ret(8,16,10,18,'V','v')})
    t.parte({**linha([(13,22),(10,20),(9,18)],3.2,'P','p','Q'),**el(9,17.5,1.8,1.8,'P','p')})
    cab=massa([poly(p,'H') for p in [[(13,10),(9,3),(16,5)],[(15,5),(16,-2),(21,3)],[(20,3),(26,-4),(26,3)],[(25,3),(33,0),(29,7)],[(28,7),(34,9),(29,12)],[(14,12),(29,12),(29,4),(14,4)]]],'H','h','I')
    face=ret(15,8,28,17,'S','s'); face.update(ret(16,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,7),(29,7),(29,9),(24,8),(21,11),(18,8),(14,10)],'H')],'H','h','I'))
    tira(cab,[(16,11),(17,11),(18,12),(27,11),(26,11),(25,12)],'K')
    olhos(cab,[(17,13),(23,13)],'E','W',2,2)
    tira(cab,[(20,16),(21,16),(22,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#0a0812','S':'#e9c6aa','s':'#b8907a','H':'#15131f','h':'#07060c','I':'#3a3a60','X':'#120f22','x':'#06050c','Z':'#2a2448','P':'#2c2646','p':'#100e1c','Q':'#5a4e8a',
     'E':'#8a6aff','V':'#4b2ad8','v':'#2a148a','B':'#1a1424','b':'#08060c','A':'#6a5a9a','D':'#9a7aff','d':'#4b2ad8','W':'#e6dcff','M':'#8a4a3a'}
salvar('sung_jinwoo_warlord',build(),PAL)
