import sys
from lib import *
# GALAND (Mandamento da Verdade) — armadura branca-acinzentada enorme cheia de rebites, ombros largos e cintura fina, elmo-cabeça com
# dois chifres vermelhos gigantes curvados pra cima e boca de presas; segura uma alabarda vermelha. Desenho próprio: peito em barril, braços grossos.
def build():
    t=Tela(52,54,oy=10)
    t.parte(linha([(41,40),(41,2)],1.8,'D','d')); t.parte(poly([(41,0),(47,4),(41,10)],'R','r','Q')); t.parte(poly([(41,2),(36,5),(41,8)],'R','r'))
    t.parte({**ret(16,34,21,41,'A','a'),**ret(25,34,30,41,'A','a')})
    t.parte({**ret(14,41,21,44,'a','d'),**ret(25,41,32,44,'a','d')})
    t.parte(poly([(10,18),(36,18),(30,34),(16,34)],'A','a','I'))
    for x,y in [(14,21),(18,24),(23,22),(28,24),(32,21),(20,29),(26,29)]: t.parte({(x,y):'a'},contorno=False)
    t.parte(massa([el(10,20,4.5,3.5,'A'),el(36,20,4.5,3.5,'A')],'A','a','I'))
    t.parte(linha([(9,23),(7,30),(10,34)],4.2,'A','a','I')); t.parte(linha([(37,23),(39,28),(40,24)],4.2,'A','a','I'))
    cab=el(23,11,7,6.5,'R','r','Q')
    tira(cab,[(19,10),(20,10),(26,10),(27,10)],'Y'); tira(cab,[(19,14),(20,15),(21,14),(22,15),(23,14),(24,15),(25,14),(26,15),(27,14)],'W')
    t.parte(cab)
    t.parte(linha([(17,7),(10,3),(8,-4),(11,-6)],3,'R','r','Q')); t.parte(linha([(29,7),(36,3),(38,-4),(35,-6)],3,'R','r','Q'))
    return t
PAL={'K':'#120808','A':'#c4c0c8','a':'#7a7680','I':'#eeeaf0','R':'#8a1a22','r':'#4a0a10','Q':'#c03a44','D':'#5a3a2a','d':'#2e1e14','Y':'#ffd54f','W':'#f4ece0'}
salvar('galand',build(),PAL)
