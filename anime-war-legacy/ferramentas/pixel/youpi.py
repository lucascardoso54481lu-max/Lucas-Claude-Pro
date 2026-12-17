from lib import *
# YOUPI — guarda real enorme e corpulento, pele marrom-arroxeada, cabeça pequena careca com olhos estreitos raivosos e lábios
# grossos, corpo massivo sem camisa, calça escura, braços gigantes. Pose: punhos cerrados, veias, aura de raiva vermelha.
# Desenho próprio: o mais largo de todos os inimigos.
def build():
    t=Tela(54,48,oy=3)
    t.parte({**poly([(15,33),(24,33),(23,42),(13,42)],'C','c'),**poly([(28,33),(37,33),(39,42),(29,42)],'C','c')})
    t.parte({**ret(11,42,24,45,'X','x'),**ret(28,42,41,45,'X','x')})
    tr=massa([el(26,24,15,11,'S')],'S','s','L')
    tira(tr,[(26,17),(26,18),(26,19),(26,20),(21,22),(31,22),(21,27),(31,27)],'s')
    t.parte(tr); t.parte(ret(13,31,39,34,'C','c'))
    t.parte(linha([(12,20),(6,28),(7,34)],6,'S','s','L')); t.parte(el(7,36,4,3.4,'S','s','L'))
    t.parte(linha([(40,20),(46,28),(45,34)],6,'S','s','L')); t.parte(el(45,36,4,3.4,'S','s','L'))
    cab=el(26,9,6,6,'S','s','L')
    tira(cab,[(22,8),(23,9),(24,9),(28,9),(29,9),(30,8)],'K'); tira(cab,[(23,10),(29,10)],'R')
    cab.update(ret(23,12,29,13,'P','p'))
    t.parte(cab)
    for x,y in [(4,12),(48,12),(10,4),(42,4)]: t.parte({(x,y):'R',(x,y+1):'r'},contorno=False)
    return t
PAL={'K':'#100808','S':'#8a5a6a','s':'#5e3a48','L':'#b07a8c','C':'#2a2232','c':'#14101a','X':'#3a2a2a','x':'#1a1212','R':'#ff3030','r':'#a01010',
     'P':'#c87a8a','p':'#8a4a5a'}
salvar('youpi',build(),PAL)
