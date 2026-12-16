from lib import *
# CAVALEIRO DE PEDRA (gate) — estátua de pedra cinza-lilás, elmo fechado com fenda brilhando roxo, armadura grossa rachada,
# escudo de pedra e espada larga. Pose: escudo à frente, espada erguida acima da cabeça.
def build():
    t=Tela(48,48,oy=6)
    t.parte({**linha([(36,22),(40,-4)],2,'P','p','Q'),**ret(33,20,39,21,'P','p')})
    t.parte({**poly([(13,30),(20,30),(19,39),(12,39)],'P','p','Q'),**poly([(22,30),(29,30),(31,39),(23,39)],'P','p','Q')})
    t.parte({**ret(10,38,19,42,'X','x'),**ret(23,38,32,42,'X','x')})
    tr=poly([(12,19),(30,19),(30,31),(12,31)],'P','p','Q'); tira(tr,[(16,22),(17,23),(18,24),(25,25),(26,26)],'p'); tr.update(ret(12,28,30,29,'V','v'))
    t.parte(tr)
    t.parte(el(12,20,4,3,'P','p','Q')); t.parte(el(30,20,4,3,'P','p','Q'))
    t.parte({**linha([(30,21),(35,22),(36,22)],3.4,'P','p','Q'),**el(36,22,2,2,'P','p')})
    t.parte(massa([poly([(4,20),(14,20),(14,32),(9,36),(4,32)],'P')],'P','p','Q'))
    t.parte({**ret(8,24,10,30,'V','v'),**ret(6,26,12,27,'V','v')},contorno=False)
    cab=massa([el(21,10,8,8,'P'),ret(13,10,29,17,'P')],'P','p','Q')
    cab.update(ret(15,11,27,12,'X')); cab.update({(18,11):'E',(19,11):'E',(23,11):'E',(24,11):'E'})
    cab.update(ret(20,13,22,17,'p'))
    tira(cab,[(17,5),(18,6),(25,7)],'p')
    t.parte(cab)
    t.parte(massa([poly([(19,3),(21,-4),(23,3)],'V')],'V','v'))
    return t
PAL={'K':'#100e16','P':'#7d7a8c','p':'#4a4757','Q':'#a8a6b8','X':'#2f2d38','x':'#18161e','V':'#4b2ad8','v':'#2a148a','E':'#b89aff'}
salvar('cavaleiro_gate',build(),PAL)
