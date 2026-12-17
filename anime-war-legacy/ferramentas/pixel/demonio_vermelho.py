import sys
from lib import *
# DEMÔNIO VERMELHO — monstro gordo vermelho-escuro de pele grossa, dois chifres curvos, boca larga cheia de dentes, olhos brancos pequenos,
# braços compridos com garras e um "olho" escuro no peito. Sem roupa. Desenho próprio: barrigão redondo, pernas curtas e grossas.
def build():
    t=Tela(50,46,oy=4)
    t.parte({**ret(14,34,20,41,'R','r'),**ret(25,34,31,41,'R','r')})
    t.parte(el(22.5,26,11,10,'R','r','Q'))
    t.parte(el(22.5,28,6,6,'r'),contorno=False); t.parte(el(22.5,28,2.4,2.4,'D'),contorno=False)
    t.parte(linha([(12,22),(7,30),(8,36)],4,'R','r','Q')); t.parte(linha([(33,22),(38,30),(37,36)],4,'R','r','Q'))
    for x in (6,8,10): t.parte({(x,38):'W',(x,39):'w'})
    for x in (35,37,39): t.parte({(x,38):'W',(x,39):'w'})
    cab=el(22.5,12,8,6.5,'R','r','Q')
    cab.update(ret(16,14,29,17,'D')); cab.update({(x,14):'W' for x in range(17,29,2)}); cab.update({(x,17):'W' for x in range(18,28,2)})
    t.parte(cab)
    t.parte(linha([(16,7),(12,3),(13,-1)],2.4,'H','h')); t.parte(linha([(29,7),(33,3),(32,-1)],2.4,'H','h'))
    t.parte({(19,10):'W',(20,10):'W',(25,10):'W',(26,10):'W'},contorno=False)
    return t
PAL={'K':'#1a0606','R':'#b22a2a','r':'#6a1010','Q':'#e05a4a','D':'#1a0408','W':'#f4ece0','w':'#a89a8a','H':'#3a2a2a','h':'#1a1010'}
salvar('demonio_vermelho',build(),PAL)
