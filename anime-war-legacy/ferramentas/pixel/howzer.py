import sys
from lib import *
# HOWZER — Cavaleiro Sagrado do vento: topete loiro enorme penteado pra cima e pra trás, olhos estreitos confiantes e sorriso de lado;
# armadura prateada leve com peitoral, capa curta azul, calça cinza; a lança (Shield-Spear) apontada de lado com redemoinho de vento.
# Desenho próprio: o topete faz a cabeça parecer mais alta; postura de lado com a lança cruzando o corpo.
def build():
    t=Tela(54,48,oy=7)
    t.parte(poly([(14,19),(31,19),(34,33),(11,33)],'C','c'))
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'P','p'),**poly([(24,31),(29,31),(29,38),(25,38)],'P','p')})
    t.parte({**ret(14,38,21,42,'O','o'),**ret(24,38,31,42,'O','o')})
    tr=poly([(15,18),(30,18),(30,31),(15,31)],'A','a','I')
    tr.update(ret(19,19,26,27,'I','a')); tr.update(ret(15,29,30,31,'B','b'))
    t.parte(tr)
    t.parte(linha([(15,20),(11,25),(14,29)],3.4,'A','a','I')); t.parte(el(15,29,1.8,1.8,'S','s'))
    t.parte(linha([(4,34),(46,12)],1.8,'L','l'))
    t.parte(poly([(44,10),(51,9),(47,15)],'L','l','I'))
    t.parte(linha([(30,20),(33,24),(31,26)],3.4,'A','a','I')); t.parte(el(31,26,1.8,1.8,'S','s'))
    for i,(x,y) in enumerate([(44,6),(49,5),(52,8),(48,17),(43,18)]): t.parte({(x,y):'Z' if i%2 else 'z',(x+1,y):'Z'},contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,6,9,4,'H'),poly([(14,8),(13,-2),(18,-7),(28,-8),(33,-4),(31,6),(29,8)],'H'),poly([(14,8),(14,13),(16,10)],'H'),poly([(30,8),(30,13),(28,10)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(19,13),(25,13),(26,13),(27,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E',None,2,1)
    tira(cab,[(22,17),(23,17),(24,16)],'s')
    t.parte(cab)
    return t
PAL={'K':'#0e1014',**SK,'H':'#e8c050','h':'#a8801e','M':'#fff0a0','A':'#b8c0cc','a':'#7a8290','I':'#eef2f8','C':'#2a5ab0','c':'#16346a','B':'#5a4030','b':'#3a281c',
     'P':'#6a6a74','p':'#42424a','O':'#3a2e26','o':'#1e1814','E':'#3a6a8a','L':'#d0d6e0','l':'#7a8290','Z':'#dff8ff','z':'#8ad8f0'}
salvar('howzer',build(),PAL)
