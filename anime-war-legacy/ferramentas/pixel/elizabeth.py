import sys
from lib import *
# ELIZABETH — cabelo prateado bem longo e liso com a franja tapando o olho direito, olho azul grande, brincos; uniforme de garçonete
# da taverna: blusa branca sem manga, minissaia laranja, meias pretas até a coxa, sapatos marrons. Pose: mãos juntas com luz da deusa.
# Desenho próprio: cabelo prateado cai até os joelhos dos dois lados, só um olho aparece, luz dourada entre as mãos.
def build():
    t=Tela(50,48,oy=4)
    t.parte(massa([poly([(12,8),(17,8),(16,36),(11,37)],'H'),poly([(27,8),(32,8),(33,37),(28,36)],'H'),el(14,36,2.6,2,'H'),el(30.5,36,2.6,2,'H')],'H','h','M'))
    t.parte({**poly([(17,31),(21,31),(21,39),(17,39)],'B','b'),**poly([(24,31),(28,31),(28,39),(24,39)],'B','b')})
    t.parte({**ret(16,39,21,42,'O','o'),**ret(24,39,29,42,'O','o')})
    t.parte(poly([(15,27),(30,27),(32,32),(13,32)],'L','l','Q'))
    tr=poly([(16,18),(29,18),(29,27),(16,27)],'W','w','I')
    tr.update(ret(16,18,29,19,'S','s')); tr.update({(22,22):'L',(22,24):'L'})
    t.parte(tr)
    t.parte(linha([(16,20),(18,25),(21,25)],2.8,'S','s')); t.parte(linha([(29,20),(27,25),(24,25)],2.8,'S','s'))
    t.parte(el(22.5,25,2.2,2,'S','s'))
    for x,y,c in [(22,21,'Y'),(20,22,'y'),(25,22,'y'),(22,19,'y'),(18,23,'Y'),(27,23,'Y')]: t.parte({(x,y):c},contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),ret(13,7,15,22,'H'),ret(29,7,31,22,'H'),poly([(14,8),(30,8),(30,17),(25,12),(23,9),(16,11)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(19,13)],'K')
    olhos(cab,[(17,14)],'E','W',3,3)
    tira(cab,[(14,16),(30,16)],'Y'); tira(cab,[(21,17),(22,17)],'r')
    t.parte(cab)
    return t
PAL={'K':'#14121a',**SK,'H':'#dcdcec','h':'#9a9cb8','M':'#ffffff','W':'#f6f6f6','w':'#bcbcc8','I':'#ffffff','L':'#f07a2a','l':'#b0480e','Q':'#ffa860',
     'B':'#1e1e26','b':'#0e0e14','O':'#6a4226','o':'#3e2412','E':'#4a8ad8','Y':'#ffd54f','y':'#fff3b0','r':'#e08080'}
salvar('elizabeth',build(),PAL)
