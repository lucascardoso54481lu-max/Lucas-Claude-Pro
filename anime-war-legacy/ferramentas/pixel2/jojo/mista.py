import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MISTA (ref.: Vento Aureo — GORRO branco/creme com padrão de cruzes azuis, olhos castanhos, blusa preta de gola alta com cortes,
# calça clara, REVÓLVER; os SEX PISTOLS (homenzinhos amarelos) chutando a bala). Pose: atirando de lado com o revólver esticado, um
# Pistol na ponta do cano. ~58px.
def build():
    t=Tela(84,64,ox=6,oy=8)
    perna(t,(22,35),(16,44),(13,54),(6,5),('W','w','Y'),('B','b','V'),-1)
    perna(t,(29,35),(35,44),(38,54),(6,5),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(18,16),(33,16),(34,37),(17,37)],'P','p','Q'))
    px(t,[(22,22),(23,23),(29,22),(28,23),(25,28),(26,28)],'S')
    t.parte(ret(17,33,34,36,'N','n'))
    braco(t,(19,19),(13,26),(16,32),4.2,('P','p','Q'))
    braco(t,(32,19),(40,18),(46,17),4.2,('P','p','Q'))
    t.parte(poly([(45,15),(56,15),(56,18),(49,18),(48,21),(45,21)],'G','g','L'))
    t.parte(el(60,13,1.6,1.6,'O','o')); px(t,[(60,13)],'K')
    t.parte(el(66,15,1,1,'G','g'))
    t.parte(ret(23,11,29,15,'S','s'))
    rosto(t,26,7,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,5),(19,-2),(24,-5),(30,-5),(34,-1),(35,5),(31,3),(22,3)],'W','w','Y'))
    for (x,y) in ((22,-2),(26,-3),(30,-2),(24,1),(29,1)): px(t,[(x,y),(x-1,y),(x+1,y),(x,y-1),(x,y+1)],'A')
    return t
salvar('mista',build(),pal(E='#5a3a1a',h='#2a1a0a',W='#f0ead8',w='#a8a090',Y='#ffffff',A='#3a6ad8',P='#1e1e24',p='#0a0a10',Q='#34343e',N='#6a3a1a',n='#3a1a0a',
     B='#3a2a1e',b='#1e140e',V='#5a4a3a',G='#8a8a96',g='#4a4a56',L='#c8ccd8',O='#ffd23a',o='#a08010'),'#ffd23a')
