import sys
from lib import *
# REI DEMÔNIO — o chefe final: armadura negra pesada com placas pontudas, capa esfarrapada preta por dentro vermelha, elmo com coroa de
# chifres longos pra trás, rosto sombra com olhos brancos brilhando e barba de fumaça; espada negra larga e serrilhada. Desenho próprio: muito largo.
def build():
    t=Tela(58,54,oy=8,ox=2)
    t.parte(poly([(10,18),(36,18),(42,44),(34,40),(28,46),(18,46),(12,40),(4,44)],'C','r','c'))
    t.parte({**ret(15,36,21,44,'A','a'),**ret(25,36,31,44,'A','a')})
    t.parte({**ret(13,44,21,47,'a','D'),**ret(25,44,33,47,'a','D')})
    t.parte(poly([(11,18),(35,18),(31,37),(15,37)],'A','a','I'))
    t.parte(ret(19,21,27,34,'a','D')); t.parte({(23,24):'R',(23,25):'R',(22,27):'R',(24,27):'R'},contorno=False)
    t.parte(massa([poly([(5,16),(15,15),(14,23),(7,22)],'A'),poly([(41,16),(31,15),(32,23),(39,22)],'A')],'A','a','I'))
    t.parte(poly([(4,15),(2,10),(8,14)],'a')); t.parte(poly([(42,15),(44,10),(38,14)],'a'))
    t.parte(linha([(10,23),(8,31),(10,35)],4.4,'A','a','I'))
    t.parte(linha([(36,23),(40,30),(42,31)],4.4,'A','a','I'))
    t.parte(poly([(41,32),(50,2),(54,0),(52,8),(45,34)],'B','D','I'))
    for y in range(8,30,5): t.parte({(int(50-(y-2)*0.28),y):'D'},contorno=False)
    t.parte(ret(38,31,47,33,'R','r'))
    cab=el(23,10,7.5,7,'D','D'); cab.update(ret(16,10,30,17,'D'))
    tira(cab,[(19,11),(20,11),(26,11),(27,11)],'W'); tira(cab,[(19,12),(27,12)],'w')
    t.parte(cab)
    t.parte(massa([poly([(16,5),(10,-6),(19,2)],'A'),poly([(30,5),(36,-6),(27,2)],'A'),poly([(20,3),(23,-4),(26,3)],'A')],'A','a','I'))
    t.parte(poly([(19,16),(27,16),(25,24),(23,26),(21,24)],'F','f'),contorno=False)
    return t
PAL={'K':'#060408','A':'#3a3448','a':'#1e1a26','I':'#7a6a9a','D':'#0a080c','C':'#2a1a22','c':'#8a1a2a','r':'#6a0a14','R':'#d50000',
     'B':'#1e1a24','W':'#ffffff','w':'#a8c8ff','F':'#5a5a66','f':'#3a3a44'}
salvar('rei_demonio',build(),PAL)
