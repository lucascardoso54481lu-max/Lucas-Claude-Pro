from lib import *
# PUCCI — padre de cabeça raspada com desenho de listras, sobrancelhas marcadas, batina roxa-escura longa com cruz dourada
# estilizada no peito e gola branca de padre, segurando um DISCO (Whitesnake) brilhando na mão erguida.
def build():
    t=Tela(48,48,oy=6)
    t.parte({**ret(14,38,20,41,'X','x'),**ret(24,38,30,41,'X','x')})
    tr=poly([(14,17),(30,17),(33,39),(11,39)],'V','v','U')
    tr.update(poly([(17,20),(27,20),(25,23),(23,22),(22,28),(21,22),(19,23)],'Y','y')); tr.update(ret(21,17,23,18,'W','w'))
    tr.update(ret(12,32,32,33,'v')); t.parte(tr)
    t.parte({**linha([(14,19),(11,25),(14,29)],3.6,'V','v','U'),**el(14,29.5,1.8,1.8,'S','s')})
    t.parte({**linha([(30,19),(35,17),(37,11)],3.6,'V','v','U'),**el(37,10,2,2,'S','s')})
    t.parte({**el(39,5,4,4,'D','d','L')}); t.parte({(39,5):'K',(38,3):'L',(40,3):'L'},contorno=False)
    cab=massa([el(22,9,8,7.5,'S')],'S','s','T'); cab.update(ret(15,11,28,16,'S','s'))
    for x in (17,21,25): cab.update({(x,y):'s' for y in range(3,8)})
    tira(cab,[(17,10),(18,10),(19,10),(24,10),(25,10),(26,10)],'K'); olhos(cab,[(18,11),(24,11)],'E',None,2,1); cab.update({(21,15):'s',(22,15):'s'}); t.parte(cab)
    return t
PAL={'K':'#100a14','S':'#b07a54','s':'#7a4e30','T':'#d8a078','V':'#3a2a6a','v':'#1e1440','U':'#5a4a98','Y':'#ffcc33','y':'#a07010','W':'#ffffff','w':'#b0b0c0',
     'X':'#1e1424','x':'#0e0a14','D':'#d0e0f0','d':'#7a90b0','L':'#ffffff','E':'#3a2a1a'}
salvar('pucci',build(),PAL)
