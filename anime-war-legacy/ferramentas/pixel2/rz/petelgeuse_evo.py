import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# PETELGEUSE ★ (ref.: o corpo possuído do fim do arco 3 — a mesma figura de hábito preto e cabelo verde, olhos sangrando, agora rodeado por
# um LEQUE de dezenas de MÃOS INVISÍVEIS negras abertas em volta como asas, gritando "PREGUIÇA!"). ~66px.
def build():
    t=Tela(100,78,ox=10,oy=10)
    import math
    for k in range(9):
        a=math.pi*(0.05+0.9*k/8); x=40-math.cos(a)*38; y=30-math.sin(a)*30
        t.parte(linha([(40,26),(x,y)],2.4,'F','f')); t.parte(el(x,y,3,2.6,'F','f'))
    t.parte(poly([(30,16),(50,16),(54,58),(26,58)],'P','p','Q'))
    bota(t,32,56,6,3,-1,('B','b','V')); bota(t,46,56,6,3,1,('B','b','V'))
    braco(t,(33,19),(26,24),(22,20),3.4,('P','p','Q'),2.2); braco(t,(47,19),(54,24),(58,20),3.4,('P','p','Q'),2.2)
    t.parte(ret(37,10,43,14,'S','s'))
    rosto(t,40,6,6,6.6,olhos=(-2.5,3),oy=0,olho='R',boca=False,sobr=None,larg=3)
    px(t,[(37,8),(37,9),(43,8),(43,9)],'R')
    t.parte(poly([(37,10),(43,10),(42,13),(38,13)],'K'),contorno=False)
    t.parte(poly([(33,7),(33,0),(37,-3),(44,-3),(48,0),(48,7),(46,3),(43,5),(40,2),(37,5),(35,3)],'H','h','M'))
    return t
salvar('petelgeuse_evo',build(),pal(S='#e0c8a8',s='#a89070',T='#f4e0c8',H='#2a6a3a',h='#143a1e',M='#4a9a5a',P='#1e1a24',p='#0a080e',Q='#3a3446',
     B='#2a2a34',b='#121218',V='#40404c',R='#d02a2a',F='#2a1a3a',f='#0a0010'),'#6a3aaa')
