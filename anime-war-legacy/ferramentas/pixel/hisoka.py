import sys
from lib import *
# HISOKA — cabelo magenta penteado pra trás em pontas, estrela azul na bochecha esquerda e lágrima verde na direita, olhos dourados
# estreitos, sorriso torto; roupa de bobo: blusa verde-água com naipes, calça clara, faixa amarela; carta entre os dedos.
# ASCENDIDO: Bungee Gum — fios rosados de aura elástica saindo dos dedos, cartas voando em leque, aura roxa ao redor.
# Corpo alto e esguio, desenho próprio.
evo=len(sys.argv)>1
def corpo(t):
    t.parte({**poly([(16,30),(21,30),(20,40),(15,40)],'B','b','J'),**poly([(24,30),(29,30),(30,40),(25,40)],'B','b','J')})
    t.parte({**ret(13,40,20,42,'Y','y'),**ret(25,40,32,42,'Y','y')})
    tr=poly([(14,17),(31,17),(30,31),(15,31)],'G','g','V')
    tr.update(ret(15,27,30,28,'Y','y'))
    tira(tr,[(18,21),(19,20),(20,21),(19,22),(26,21),(25,22),(27,22),(26,23)],'P')
    tr.update(ret(19,17,26,19,'S','s'))
    t.parte(tr)
    t.parte(linha([(15,19),(11,24),(13,28)],3.4,'G','g','V')); t.parte(el(13,28.5,2,1.8,'S','s'))
    t.parte(linha([(30,19),(35,17),(37,12)],3.4,'G','g','V')); t.parte(el(37,11,2,1.8,'S','s'))
    t.parte(ret(38,6,41,10,'W','w'))
    t.parte({(39,7):'P',(40,8):'P',(39,8):'P'},contorno=False)
    cab=el(22,10,7,7,'S','s'); cab.update(ret(16,10,28,16,'S','s'))
    cab.update(massa([poly([(14,9),(15,3),(22,1),(29,3),(30,9),(27,6),(17,6)],'H'),poly([(15,4),(9,-1),(17,1)],'H'),poly([(29,4),(35,-1),(27,1)],'H'),
                      poly([(19,2),(20,-4),(23,1)],'H'),poly([(23,1),(27,-3),(26,2)],'H')],'H','h','M'))
    tira(cab,[(17,10),(18,9),(19,10),(25,10),(26,9),(27,10)],'K')
    tira(cab,[(18,11),(19,11),(25,11),(26,11)],'E')
    tira(cab,[(17,13),(16,14),(17,14),(18,14),(17,15)],'A')
    tira(cab,[(27,13),(27,14),(27,15)],'V')
    tira(cab,[(20,15),(21,15),(22,15),(23,15),(24,14)],'K')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,46,oy=4); corpo(t); return t
    t=Tela(58,54,oy=7,ox=4)
    t.parte(massa([el(22,24,22,24,'U')],'U','u'),contorno=False)
    corpo(t)
    for p in [[(41,11),(48,4),(53,8),(52,16)],[(17,28),(8,30),(4,24)],[(41,12),(50,20),(54,26)]]: t.parte(linha(p,1,'R','r'),contorno=False)
    for (x,y) in [(46,-2),(2,8),(50,30),(0,36)]:
        t.parte(ret(x,y,x+3,y+4,'W','w')); t.parte({(x+1,y+2):'P',(x+2,y+2):'P'},contorno=False)
    return t
PAL={'K':'#160a14',**SK,'H':'#e0306e','h':'#9a1a48','M':'#ff7aa8','G':'#2ab0a0','g':'#187068','V':'#7ae8d8','B':'#e8e0d0','b':'#a8a090',
     'J':'#ffffff','Y':'#f0c030','y':'#a07a10','E':'#e0b020','A':'#3a6aff','P':'#d0203a','W':'#ffffff','w':'#c8c8d0','U':'#6a2a8a','u':'#4a1a62','R':'#ff8ad0','r':'#c050a0'}
salvar('hisoka_evo' if evo else 'hisoka',build(),PAL)
