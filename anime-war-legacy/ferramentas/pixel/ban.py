import sys
from lib import *
# BAN — cabelo branco-prateado espetado pra trás, olhos vermelhos com sorriso torto, cicatriz no queixo; jaqueta de couro vermelha
# sem manga aberta no peito, calça vermelha, botas pretas; tatuagem da cobra (Pecado da Ganância) no lado. Pose: mão em garra (Snatch) com brilho vermelho.
# Desenho próprio: corpo esguio e alto (pernas mais longas), braços finos, cabelo em pontas varrendo pra trás e pra cima.
def build():
    t=Tela(50,46,oy=4)
    t.parte({**poly([(16,30),(21,30),(20,38),(16,38)],'R','r'),**poly([(24,30),(29,30),(29,38),(25,38)],'R','r')})
    t.parte({**ret(14,38,21,42,'O','o'),**ret(24,38,31,42,'O','o')})
    tr=poly([(15,18),(30,18),(30,31),(15,31)],'R','r','Q')
    tr.update(poly([(19,18),(26,18),(24,30),(21,30)],'S','s')); tr.update({(22,24):'s',(23,24):'s',(22,27):'s',(23,27):'s'})
    tr.update({(16,26):'G',(17,27):'G',(16,28):'G'}); tr.update(ret(15,29,30,30,'B','b'))
    t.parte(tr)
    t.parte(massa([el(15,19,3,2,'W'),el(30,19,3,2,'W')],'W','w'))                         # gola de pelo branco
    t.parte(linha([(15,21),(12,27),(14,31)],3,'S','s'))
    t.parte(linha([(30,21),(35,22),(38,20)],3,'S','s'))
    t.parte({**el(39.5,19,2.2,2.2,'S','s'),**linha([(40,17),(42,14)],1,'S','s'),**linha([(41,19),(44,17)],1,'S','s'),**linha([(41,21),(44,21)],1,'S','s')})
    for x,y in [(44,13),(46,18),(45,23),(42,11)]: t.parte({(x,y):'Z',(x+1,y):'z'},contorno=False)
    cab=el(22,11,7.5,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9,4,'H'),poly([(13,9),(8,2),(16,4)],'H'),poly([(16,4),(14,-4),(21,2)],'H'),poly([(21,2),(24,-6),(26,2)],'H'),
                      poly([(26,2),(32,-4),(30,4)],'H'),poly([(30,4),(37,1),(31,9)],'H'),poly([(15,9),(17,12),(19,9)],'H'),poly([(27,9),(29,12),(30,9)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(19,13),(25,13),(26,13),(27,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(21,17),(22,17),(23,16)],'s'); tira(cab,[(20,18)],'s')
    t.parte(cab)
    return t
PAL={'K':'#120a0a',**SK,'H':'#e8ecf2','h':'#9aa4b8','M':'#ffffff','R':'#c62828','r':'#7a1414','Q':'#e85a5a','B':'#2a1a1a','b':'#140a0a',
     'O':'#2a2226','o':'#141014','W':'#f4f4f4','w':'#b8b8c0','E':'#d01a3a','G':'#2a6a3a','Z':'#ff4a5a','z':'#a01020'}
salvar('ban',build(),PAL)
