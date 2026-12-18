import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KOICHI (ref.: Diamond is Unbreakable — BAIXINHO, cabelo curto cinza-prateado arrepiado, olhos grandes, uniforme escolar preto
# (gakuran) com botões dourados; ECHOES Act 3 pequenino verde ao lado). Pose: braço apontando pra frente gritando o "3 FREEZE", o
# pequeno Echoes verde socando o chão, peso dos símbolos. ~46px.
def build():
    t=Tela(70,56,ox=6,oy=8)
    perna(t,(17,28),(13,35),(11,42),(5,4.4),('C','c','D'),('B','b','V'),-1,7,3)
    perna(t,(23,28),(27,35),(29,42),(5,4.4),('C','c','D'),('B','b','V'),1,7,3)
    t.parte(poly([(13,14),(27,14),(28,31),(12,31)],'C','c','D'))
    for y in (17,21,25): px(t,[(20,y)],'G')
    braco(t,(14,17),(10,23),(11,28),3.6,('C','c','D'))
    braco(t,(26,17),(33,15),(39,13),3.6,('C','c','D'))
    t.parte(el(48,30,4,4.6,'E2','e2','Q')) if False else t.parte(el(48,30,4,4.6,'P','p','Q'))
    t.parte(poly([(44,34),(52,34),(51,42),(45,42)],'P','p','Q')); px(t,[(46,29),(50,29)],'A')
    t.parte(poly([(46,24),(48,18),(50,24)],'P','p'))
    t.parte(ret(17,10,23,14,'S','s'))
    rosto(t,20,6,6.4,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h',larg=3)
    px(t,[(19,10),(20,10),(21,10)],'m')
    t.parte(poly([(13,6),(13,0),(15,-3),(20,-4),(25,-3),(27,0),(27,6),(25,2),(20,1),(16,2)],'H','h','M'))
    return t
salvar('koichi',build(),pal(E='#3a4a8a',H='#c8ccd8',h='#8a90a0',M='#f0f2f8',C='#1e1e2a',c='#0a0a14',D='#383848',G='#ffd23a',B='#2a2a34',b='#121218',V='#40404c',
     P='#6ad86a',p='#2a8a3a',Q='#c0ffb0',A='#2ae8e8'),'#6ad86a')
