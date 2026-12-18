import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# CULTISTA (ref.: anime, Culto da Bruxa — figura de MANTO PRETO com capuz que esconde o rosto, só os olhos brilhando, mangas largas,
# luvas, uma ADAGA curva e o livro do Evangelho preso à cintura). Pose: inimigo avançando curvado com a adaga erguida. ~54px.
def build():
    t=Tela(72,60,ox=8,oy=8)
    t.parte(poly([(14,14),(32,14),(38,52),(8,52)],'P','p','Q'))
    bota(t,14,50,6,3,-1,('B','b','V')); bota(t,30,50,6,3,1,('B','b','V'))
    t.parte(ret(20,30,26,36,'R','r')); px(t,[(22,32),(23,32)],'G')
    braco(t,(16,18),(10,26),(12,32),4,('P','p','Q'),2.2,('B','b','V'))
    braco(t,(30,18),(38,12),(42,6),4,('P','p','Q'),2.2,('B','b','V'))
    t.parte(poly([(42,6),(48,-2),(50,0),(46,6)],'L','l','A'))
    t.parte(poly([(14,10),(16,0),(23,-4),(30,0),(32,10),(30,16),(16,16)],'P','p','Q'))
    t.parte(el(23,8,5,5,'K'))
    px(t,[(21,8),(25,8)],'Y')
    return t
salvar('cultista',build(),pal(P='#1e1a24',p='#0a080e',Q='#3a3446',B='#2a2a34',b='#121218',V='#40404c',R='#5a2a3a',r='#2e1018',G='#ffd23a',Y='#ffe04a',
     L='#c8ccd8',l='#6a7080',A='#ffffff'),'#9a3ad8')
