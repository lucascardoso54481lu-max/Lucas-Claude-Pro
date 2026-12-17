import sys
from lib import *
# GRIAMORE — Cavaleiro Sagrado grandalhão: cabelo preto longo e liso até as costas, sobrancelhas grossas e cara séria, peito nu musculoso
# com ombreiras de metal, faixa azul na cintura, calça bege e botas; braços abertos levantando uma barreira (parede de luz azul-clara).
# Desenho próprio: tronco largo e quadrado, cabelo preto escorrido atrás dos ombros, barreira em arco atrás das mãos.
def build():
    t=Tela(52,48,oy=4)
    t.parte(massa([poly([(13,8),(31,8),(33,26),(11,26)],'H')],'H','h','M'))
    t.parte({**poly([(15,31),(21,31),(21,39),(16,39)],'P','p'),**poly([(24,31),(30,31),(29,39),(24,39)],'P','p')})
    t.parte({**ret(14,39,21,43,'O','o'),**ret(24,39,31,43,'O','o')})
    tr=poly([(12,18),(33,18),(31,31),(14,31)],'S','s')
    tr.update({(22,21):'s',(23,21):'s',(19,24):'s',(26,24):'s',(22,26):'s',(23,26):'s',(22,28):'s',(23,28):'s'})
    tr.update(ret(14,29,31,31,'B','b'))
    t.parte(tr)
    t.parte(massa([el(12,19,3.4,2.6,'A'),el(33,19,3.4,2.6,'A')],'A','a','I'))
    t.parte(linha([(11,21),(6,19),(4,14)],3.6,'S','s')); t.parte(linha([(34,21),(39,19),(41,14)],3.6,'S','s'))
    t.parte(el(4,13,2,2,'S','s')); t.parte(el(41,13,2,2,'S','s'))
    cab=el(22,11,7.5,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9,4.5,'H'),ret(14,7,16,18,'H'),ret(28,7,30,18,'H'),poly([(15,8),(22,10),(29,8),(29,6),(15,6)],'H')],'H','h','M'))
    tira(cab,[(17,12),(18,12),(19,12),(20,12),(24,12),(25,12),(26,12),(27,12)],'K')
    olhos(cab,[(18,13),(25,13)],'E','W',2,2)
    tira(cab,[(21,16),(22,16),(23,16)],'s')
    t.parte(cab)
    bar=Tela(52,48,oy=4)
    import math
    for a in range(60):
        an=math.pi+a/59*math.pi; x=22+math.cos(an)*20; y=16+math.sin(an)*16
        bar.parte({(round(x),round(y)):'Z',(round(x),round(y)+1):'z'},contorno=False)
    return sobrepor(bar,t)
PAL={'K':'#100c0a',**SK,'H':'#1e1a1a','h':'#0e0c0c','M':'#4a4040','P':'#d8c8a0','p':'#a08e66','O':'#4a3422','o':'#2a1c10','B':'#2a5ab0','b':'#16346a',
     'A':'#c0c8d4','a':'#7a8494','I':'#ffffff','E':'#3a2a1a','W':'#ffffff','Z':'#bdf3ff','z':'#5ac8e8'}
salvar('griamore',build(),PAL)
