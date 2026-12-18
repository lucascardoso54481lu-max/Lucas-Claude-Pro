import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SPEEDWAGON (ref.: Phantom Blood — CHAPÉU-coco com LÂMINAS na aba, cabelo loiro curto, CICATRIZ grande na bochecha, jaqueta de
# couro marrom sobre camisa listrada, cachecol). Farm: tirando o chapéu num cumprimento cavalheiro, a outra mão erguendo um saco de
# dinheiro da Fundação. ~56px.
def build():
    t=Tela(72,64,ox=8,oy=8)
    perna(t,(22,35),(18,44),(15,54),(6,5),('J','j','L'),('B','b','V'),-1)
    perna(t,(29,35),(33,44),(36,54),(6,5),('J','j','L'),('B','b','V'),1)
    t.parte(poly([(17,16),(34,16),(35,37),(16,37)],'N','n','O'))
    t.parte(poly([(22,16),(29,16),(28,30),(23,30)],'W','w'))
    for y in (19,22,25,28): px(t,[(23,y),(24,y),(25,y),(26,y),(27,y)],'R')
    t.parte(poly([(20,15),(31,15),(30,19),(21,19)],'R','r'))
    braco(t,(18,19),(12,24),(8,20),4.2,('N','n','O'))
    t.parte(ret(2,14,12,16,'H','h')); t.parte(poly([(4,14),(5,8),(9,8),(10,14)],'H','h','I')); px(t,[(2,14),(12,14)],'A')
    braco(t,(33,19),(40,24),(42,30),4.2,('N','n','O'))
    t.parte(el(44,36,5,5,'X','x','G')); t.parte(ret(42,30,46,32,'X','x')); px(t,[(43,36),(44,35),(45,36),(44,37)],'G')
    t.parte(ret(23,11,29,15,'S','s'))
    rosto(t,26,7,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='Z')
    px(t,[(29,8),(30,9),(31,10),(30,11),(29,12)],'s')
    px(t,[(25,12),(26,12),(27,11)],'m')
    t.parte(poly([(19,6),(19,1),(22,-2),(30,-2),(33,1),(33,6),(30,3),(22,3)],'Z','z'))
    return t
salvar('speedwagon',build(),pal(E='#3a3a5a',Z='#e8d080',z='#a89040',N='#8a5a30',n='#5a3418',O='#b07a48',W='#f0f0f4',w='#a8a8b8',R='#3a6ad8',r='#1e3a8a',
     J='#5a4a3a',j='#342a20',L='#7a6a58',B='#3a2a1e',b='#1e140e',V='#5a4a3a',H='#3a2a20',h='#1e140e',I='#5a4a3a',A='#e0e4ec',X='#c8a860',x='#806a30',G='#ffd23a'),'#ffd23a')
