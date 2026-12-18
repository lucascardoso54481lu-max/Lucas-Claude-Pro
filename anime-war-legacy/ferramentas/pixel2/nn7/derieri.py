import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DERIERI (ref.: anime, Dez Mandamentos — cabelo PRETO longo em rabo de cavalo alto, olhar desinteressado, roupa PRETA reveladora com
# tiras, marcas demoníacas no corpo, braços nus prontos pro COMBO STAR). Pose: socando em rajada — um soco esticado com estrelas de
# impacto, o outro já voltando, pernas em base. ~56px.
def build():
    t=Tela(84,64,ox=8,oy=10)
    t.parte(linha([(22,-2),(14,4),(10,14),(12,24)],[3.4,3,2.4],'H','h','M'))
    perna(t,(21,34),(15,43),(12,52),(5,4.4),('S','s','T'),('P','p','Q'),-1)
    perna(t,(27,34),(33,43),(36,52),(5,4.4),('S','s','T'),('P','p','Q'),1)
    t.parte(poly([(17,15),(31,15),(32,35),(16,35)],'S','s','T'))
    t.parte(poly([(18,17),(30,17),(29,24),(19,24)],'P','p','Q')); t.parte(poly([(16,30),(32,30),(33,37),(15,37)],'P','p','Q'))
    px(t,[(20,27),(21,28),(27,27),(26,28)],'K')
    braco(t,(19,18),(13,24),(14,30),3.8)
    braco(t,(29,18),(38,17),(46,16),3.8,('S','s','T'),2.6)
    for (x,y) in ((52,12),(56,18),(51,22)): t.parte(poly([(x,y-3),(x+1,y-1),(x+3,y),(x+1,y+1),(x,y+3),(x-1,y+1),(x-3,y),(x-1,y-1)],'O','o'))
    t.parte(ret(21,11,27,15,'S','s'))
    rosto(t,24,7,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(17,8),(17,1),(21,-3),(28,-3),(31,1),(31,7),(28,3),(21,4)],'H','h','M'))
    return t
salvar('derieri',build(),pal(E='#3a2a3a',H='#16141e',h='#000000',M='#3a3448',P='#1e1e24',p='#0a0a10',Q='#34343e',O='#ffe04a',o='#c89a10'),'#ffe04a')
