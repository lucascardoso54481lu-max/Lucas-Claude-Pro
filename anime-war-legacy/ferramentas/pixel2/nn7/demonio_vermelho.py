import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DEMÔNIO VERMELHO (ref.: anime — o gigantesco demônio VERMELHO de corpo de barril, a CABEÇA pequena com chifres afundada no
# tronco, boca e olhos amarelos brilhando, braços enormes, pernas curtas e grossas). Pose: inimigo pisoteando com os braços abertos,
# boca aberta soltando fogo. ~72px.
def build():
    t=Tela(96,82,ox=6,oy=8)
    perna(t,(30,54),(26,62),(24,70),(12,10),('R','r','Q'),('R','r','Q'),-1,12,5)
    perna(t,(48,54),(52,62),(54,70),(12,10),('R','r','Q'),('R','r','Q'),1,12,5)
    t.parte(el(40,32,24,26,'R','r','Q'))
    braco(t,(18,26),(6,38),(4,52),9,('R','r','Q'),5,('R','r','Q'))
    braco(t,(62,26),(74,38),(76,52),9,('R','r','Q'),5,('R','r','Q'))
    t.parte(el(40,16,9,7,'R','r','Q'))
    for s in (-1,1): t.parte(poly([(40+s*6,10),(40+s*12,0),(40+s*10,12)],'W','w'))
    px(t,[(36,14),(37,14),(43,14),(44,14)],'Y')
    t.parte(el(40,30,8,5,'K')); t.parte(el(40,30,5,3,'O'),contorno=False)
    return t
salvar('demonio_vermelho',build(),pal(R='#c02a2a',r='#701010',Q='#e86a5a',W='#f0ead8',w='#a8a090',Y='#ffe04a',O='#ffb02a'),'#ff6a2a')
