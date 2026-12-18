import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DIANE (ref.: anime — GIGANTE: moça grande de cabelo CASTANHO preso em duas MARIA-CHIQUINHAS longas, olhos violeta, roupa de
# collant justo com botas e luvas, o martelo de guerra GIDEON enorme). Pose: girando o martelo por cima do ombro pra esmagar, pernas
# abertas, sorrindo determinada. Grande ~74px.
def build():
    t=Tela(100,88,ox=8,oy=10)
    for s in (-1,1): t.parte(poly([(34+s*8,4),(34+s*16,10),(34+s*18,30),(34+s*14,40),(34+s*12,22)],'H','h','M'))
    perna(t,(28,46),(20,58),(17,70),(8,7),('S','s','T'),('B','b','V'),-1,10,5)
    perna(t,(40,46),(47,58),(50,70),(8,7),('S','s','T'),('B','b','V'),1,10,5)
    t.parte(poly([(23,20),(45,20),(46,48),(22,48)],'L','l','Q'))
    t.parte(poly([(22,42),(46,42),(46,48),(22,48)],'L','l','Q'))
    braco(t,(25,24),(20,16),(26,6),5.4,('S','s','T'),3)
    braco(t,(43,24),(46,14),(38,4),5.4,('S','s','T'),3)
    t.parte(linha([(32,4),(62,-6)],2.4,'N','n'))
    t.parte(poly([(58,-18),(76,-24),(84,-4),(66,2)],'G','g','J'))
    t.parte(linha([(62,-18),(70,-1)],1.6,'g'),contorno=False)
    t.parte(ret(30,15,38,20,'S','s'))
    rosto(t,34,9,7.6,8,olhos=(-3,3.5),oy=0,olho='E',boca=False,larg=3)
    px(t,[(32,15),(33,16),(34,16),(35,16),(36,15)],'m')
    t.parte(poly([(26,8),(26,0),(31,-4),(38,-4),(42,0),(42,8),(38,3),(34,4),(30,3)],'H','h','M'))
    return t
salvar('diane',build(),pal(E='#7a3ab0',H='#8a5a30',h='#5a3418',M='#b07a48',L='#e8903a',l='#a8580a',Q='#ffc080',B='#5a3a2a',b='#2e1e14',V='#7a5a40',
     N='#6a3a1a',n='#3a1a0a',G='#8a8a96',g='#4a4a56',J='#c8ccd8'),'#ffb04a')
