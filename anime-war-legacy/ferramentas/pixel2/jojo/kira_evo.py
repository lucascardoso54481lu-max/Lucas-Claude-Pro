import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KIRA ★ (ref.: com KILLER QUEEN atrás — o stand ROSA com orelhas de GATO, olhos pequenos, caveira no cinto e na mão, corpo esguio;
# Kira na frente de terno roxo, a mão do stand pairando com a bomba rosa). ~68px.
def build():
    t=Tela(96,78,ox=8,oy=8)
    t.parte(poly([(34,14),(54,14),(52,40),(36,40)],'C','c','D'))
    t.parte(ret(36,30,52,33,'K')); px(t,[(43,31),(44,31),(45,31)],'Y')
    t.parte(el(44,8,6,7,'C','c','D')); px(t,[(41,8),(47,8)],'A')
    for s in (-1,1): t.parte(poly([(44+s*3,2),(44+s*7,-4),(44+s*7,3)],'C','c','D'))
    braco(t,(52,18),(60,22),(66,20),4,('C','c','D'),2.6,('C','c','D'))
    t.parte(el(72,18,3.4,3.4,'R','r','Q'),contorno=False)
    perna(t,(22,50),(17,60),(14,70),(6,5.4),('V','v','U'),('B','b','X'),-1)
    perna(t,(29,50),(34,60),(37,70),(6,5.4),('V','v','U'),('B','b','X'),1)
    t.parte(poly([(17,28),(34,28),(36,52),(16,52)],'V','v','U'))
    t.parte(poly([(22,28),(29,28),(27,38),(24,38)],'W','w'))
    t.parte(poly([(24,29),(27,29),(27,42),(25.5,44),(24,42)],'P','p'))
    braco(t,(18,31),(13,39),(17,46),4.2,('V','v','U'))
    braco(t,(33,31),(37,39),(32,46),4.2,('V','v','U'))
    t.parte(ret(23,24,29,28,'S','s'))
    rosto(t,26,20,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='g')
    t.parte(poly([(18,22),(18,14),(22,10),(30,10),(34,14),(34,21),(30,16),(26,16),(22,15),(20,18)],'G','g','Y'))
    return t
salvar('kira_evo',build(),pal(E='#6a4a3a',G='#e8d8a0',g='#a89a60',Y='#fff4d0',V='#7a4aa8',v='#4a2a70',U='#a87ad8',W='#f0f0f4',w='#a8a8b8',
     P='#2a2a34',p='#121218',B='#2a2a34',b='#121218',X='#40404c',R='#ff6ab0',r='#c02a7a',Q='#ffd0e8',C='#f0a0c8',c='#b0608a',D='#ffd0e4',A='#2ae8e8'),'#ff6ab0')
