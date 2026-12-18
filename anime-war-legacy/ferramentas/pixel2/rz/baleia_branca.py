import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BALEIA BRANCA (ref.: anime, Hakugei — baleia GIGANTE voadora de corpo BRANCO-acinzentado, CHIFRE longo na testa, bocarra cheia de
# dentes, várias barbatanas/asas, olhos pequenos pelo corpo, a NÉVOA saindo da boca). Pose: nadando no ar em diagonal com a boca aberta
# soltando névoa. Enorme ~110px de largura.
def build():
    t=Tela(124,60,ox=6,oy=8)
    t.parte(poly([(0,18),(10,10),(8,24),(14,30),(4,34)],'W','w','Z'))
    t.parte(el(56,24,46,18,'W','w','Z'))
    t.parte(el(56,30,40,8,'w'),contorno=False)
    for x in (30,50,70): t.parte(poly([(x,10),(x+8,-4),(x+14,8)],'W','w','Z'))
    for x in (40,64): t.parte(poly([(x,38),(x+6,50),(x+12,40)],'W','w','Z'))
    t.parte(poly([(96,16),(118,10),(100,22)],'L','l','Z'))
    t.parte(poly([(84,26),(104,24),(102,32),(86,34)],'K'),contorno=False)
    for x in range(88,102,3): px(t,[(x,26),(x+1,33)],'Z')
    for (x,y) in ((80,16),(66,14),(52,16),(38,18)): t.parte(el(x,y,1.6,1.4,'K')); px(t,[(x,y)],'R')
    for (x,y) in ((108,30),(114,34),(110,38)): t.parte(el(x,y,4,2.4,'M'),contorno=False)
    return t
salvar('baleia_branca',build(),pal(W='#e8eaf0',w='#a0a6b8',Z='#ffffff',L='#d8d0c0',l='#a09880',R='#ff3a3a',M='#d8e0f0'),'#e8f0ff')
