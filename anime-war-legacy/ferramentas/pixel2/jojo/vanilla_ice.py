import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# VANILLA ICE (ref.: Stardust Crusaders — alto e esguio, cabelo LILÁS-claro longo com faixa de CORAÇÕES na testa, olhos frios, roupa
# PRETA colante com corações, botas; CREAM: a esfera de VAZIO negra que apaga tudo). Pose: de joelho no chão, fanático, a esfera negra
# de bordas roxas flutuando à frente. ~60px.
def build():
    t=Tela(88,66,ox=6,oy=8)
    t.parte(poly([(18,8),(19,0),(25,-4),(32,0),(34,8),(36,28),(32,24),(20,24),(16,28)],'H','h','M'))
    perna(t,(22,36),(14,44),(12,54),(6,5),('P','p','Q'),('P','p','Q'),-1)
    t.parte(linha([(29,36),(38,44),(36,54)],[6,5],'P','p','Q')); bota(t,33,52,8,4,-1,('P','p','Q'))
    t.parte(poly([(18,16),(33,16),(34,38),(17,38)],'P','p','Q'))
    for (x,y) in ((22,22),(29,26),(24,32)): px(t,[(x,y),(x+1,y),(x,y+1)],'R')
    braco(t,(19,19),(14,27),(16,34),4.2,('P','p','Q'))
    braco(t,(32,19),(40,22),(46,22),4.2,('P','p','Q'))
    t.parte(el(62,24,11,11,'V','v'),contorno=False); t.parte(el(62,24,9,9,'K'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(19,8),(20,1),(25,-2),(31,1),(33,8),(30,4),(22,4)],'H','h','M'))
    t.parte(ret(19,3,33,5,'P','p')); px(t,[(22,4),(26,4),(30,4)],'R')
    return t
salvar('vanilla_ice',build(),pal(E='#7a3a5a',H='#d8c0f0',h='#9a7ab8',M='#f4eaff',P='#1e1a24',p='#0a080e',Q='#3a3446',R='#d02a6a',V='#8a3ad8',v='#4a1a8a'),'#8a3ad8')
