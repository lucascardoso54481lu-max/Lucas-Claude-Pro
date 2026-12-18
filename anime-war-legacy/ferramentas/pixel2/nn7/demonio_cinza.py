import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DEMÔNIO CINZA (ref.: anime — demônio CINZENTO de corpo esguio e alto, cabeça com vários OLHOS vermelhos, chifres retos, braços longos
# terminando em garras, sem roupa, ar de sombra). Pose: inimigo andando curvado com os braços pendurados longos, garras abertas. ~64px.
def build():
    t=Tela(80,72,ox=8,oy=10)
    perna(t,(22,40),(16,50),(14,60),(6,5),('S','s','T'),('S','s','T'),-1,9,4)
    perna(t,(32,40),(38,50),(40,60),(6,5),('S','s','T'),('S','s','T'),1,9,4)
    t.parte(poly([(16,16),(38,14),(38,42),(18,42)],'S','s','T'))
    braco(t,(18,20),(8,32),(6,46),4.6,('S','s','T'),2.6,('S','s','T'))
    braco(t,(36,18),(48,30),(50,44),4.6,('S','s','T'),2.6,('S','s','T'))
    for (x,y) in ((6,48),(50,46)):
        for dx in (-2,0,2): t.parte(linha([(x+dx,y),(x+dx*1.4,y+4)],1,'W'),contorno=False)
    t.parte(el(28,8,7.4,7,'S','s','T'))
    for (x,y) in ((25,6),(31,6),(28,3),(28,9)): px(t,[(x,y),(x+1,y)],'R')
    for s in (-1,1): t.parte(linha([(28+s*4,2),(28+s*6,-8)],1.6,'K'),contorno=False)
    return t
salvar('demonio_cinza',build(),pal(S='#8a8a94',s='#55555f',T='#b0b0ba',R='#ff2a2a',W='#f0ead8'),'#ff4a4a')
