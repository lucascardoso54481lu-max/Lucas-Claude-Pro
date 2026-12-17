from lib import *
# POUF — guarda real elegante: cabelo loiro-esverdeado liso até o ombro com duas antenas finas, olhos dourados semicerrados,
# pele pálida, terno branco de gola alta com babado, asas de borboleta grandes (voador). Pose: voando de braços abertos.
# Desenho próprio: asas em quatro lóbulos.
def build():
    t=Tela(54,46,oy=4)
    t.parte(massa([el(12,14,10,9,'B'),el(42,14,10,9,'B'),el(15,28,7,6,'B'),el(39,28,7,6,'B')],'B','b','Q'))
    for (x,y) in [(10,12),(44,12),(15,28),(39,28)]: t.parte(el(x,y,3,2.6,'O','o'),contorno=False)
    t.parte({**ret(23,32,25,38,'W','w'),**ret(28,32,30,38,'W','w')})
    tr=poly([(20,18),(33,18),(32,33),(21,33)],'W','w','L'); tira(tr,[(26,19),(26,21),(26,23),(26,25)],'Y'); t.parte(tr)
    t.parte(linha([(21,20),(16,22),(13,20)],2.6,'W','w')); t.parte(linha([(32,20),(37,22),(40,20)],2.6,'W','w'))
    cab=el(26,10,6,6,'S','s'); cab.update(ret(21,10,31,15,'S','s'))
    cab.update(massa([el(26,7,7,4,'H'),poly([(19,7),(19,17),(22,16),(22,10)],'H'),poly([(33,7),(33,17),(30,16),(30,10)],'H')],'H','h','M'))
    tira(cab,[(23,11),(24,11),(28,11),(29,11)],'K'); tira(cab,[(23,12),(28,12)],'E')
    t.parte(cab)
    t.parte({**linha([(24,4),(21,-2)],1,'H','h'),**linha([(28,4),(31,-2)],1,'H','h')})
    return t
PAL={'K':'#100c14','S':'#ece2e6','s':'#b8a8b0','H':'#c8d890','h':'#8a9a58','M':'#ecf4c0','W':'#f8f8fa','w':'#c0c0c8','L':'#ffffff',
     'Y':'#e8c040','E':'#e0b020','B':'#3a2a4a','b':'#20162a','Q':'#5a4a70','O':'#e8c040','o':'#a07820'}
salvar('pouf',build(),PAL)
