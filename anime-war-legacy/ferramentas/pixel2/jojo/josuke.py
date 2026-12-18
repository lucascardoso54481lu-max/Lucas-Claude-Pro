import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JOSUKE (ref.: Diamond is Unbreakable — POMPADOUR preto enorme, olhos azuis, uniforme escolar escuro (gakuran) aberto com broches de
# CORAÇÃO e símbolo da PAZ dourados na gola, camiseta, corrente). Pose: soco pra frente com o punho envolto no brilho rosa do Crazy
# Diamond, a outra mão arrumando o topete. ~60px.
def build():
    t=Tela(82,70,ox=6,oy=12)
    perna(t,(22,38),(16,48),(13,58),(6,5.4),('C','c','D'),('B','b','V'),-1)
    perna(t,(29,38),(35,48),(38,58),(6,5.4),('C','c','D'),('B','b','V'),1)
    t.parte(poly([(17,16),(35,16),(37,42),(15,42)],'C','c','D'))
    t.parte(poly([(23,18),(29,18),(28,34),(24,34)],'W','w'))
    t.parte(el(19,20,1.6,1.4,'G','g')); t.parte(el(33,20,1.6,1.4,'G','g'))
    t.parte(ret(18,36,34,38,'N','n'))
    braco(t,(19,19),(16,10),(20,4),4.2,('C','c','D'))
    braco(t,(33,19),(42,20),(50,19),4.4,('C','c','D'),2.8)
    t.parte(el(54,19,5,4,'P'),contorno=False); px(t,[(58,15),(60,22),(57,24)],'P')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(19,6),(18,0),(20,-4),(26,-8),(34,-8),(40,-5),(38,-2),(34,0),(33,6),(30,1),(24,1),(21,4)],'H','h','M'))
    px(t,[(28,-6),(33,-6),(36,-5)],'M')
    return t
salvar('josuke',build(),pal(E='#3a6ad8',H='#16141e',h='#000000',M='#3a3448',C='#1e2240',c='#0e1024',D='#343a64',W='#f4f4f8',w='#a8a8b8',
     G='#ffd23a',g='#a08010',N='#ffd23a',n='#a08010',B='#2a2a34',b='#121218',V='#40404c',P='#ff9ae0'),'#ff9ae0')
