import sys
from lib import *
# FRAUDRIN (Mandamento do Altruísmo, forma de demônio) — gigante roxo musculoso coberto de espinhos pontudos nas costas, ombros e braços,
# cabeça pequena e achatada com boca enorme de dentes serrilhados e olhos amarelos; braços longos. Desenho próprio: corcunda, espinhos em leque.
def build():
    t=Tela(54,50,oy=6)
    for x,y,dx,dy in [(12,14,-6,-8),(17,10,-3,-10),(23,9,0,-11),(29,10,3,-10),(34,14,6,-8),(9,22,-8,-2),(37,22,8,-2)]:
        t.parte(poly([(x-2,y),(x+dx,y+dy),(x+2,y)],'P','p','L'))
    t.parte({**ret(14,34,21,42,'P','p'),**ret(26,34,33,42,'P','p')})
    t.parte(el(23.5,25,13,10,'P','p','L'))
    for x,y in [(18,22),(29,22),(23,28),(17,29),(30,29)]: t.parte({(x,y):'p',(x+1,y):'p'},contorno=False)
    t.parte(linha([(11,22),(5,32),(6,40)],4.6,'P','p','L')); t.parte(linha([(36,22),(42,32),(41,40)],4.6,'P','p','L'))
    for x,y in [(4,27),(43,27),(3,34),(44,34)]: t.parte(poly([(x,y),(x+(-3 if x<20 else 3),y-2),(x,y+2)],'P','p'))
    cab=el(23.5,15,8,5,'P','p','L')
    cab.update(ret(17,15,30,19,'D')); cab.update({(x,15):'W' for x in range(17,31,2)}); cab.update({(x,19):'W' for x in range(18,30,2)})
    tira(cab,[(19,12),(20,12),(27,12),(28,12)],'Y')
    t.parte(cab)
    return t
PAL={'K':'#10061a','P':'#7a3aa0','p':'#4a1a6a','L':'#a86ad0','D':'#1a0614','W':'#f4ece0','Y':'#ffd54f'}
salvar('fraudrin',build(),PAL)
