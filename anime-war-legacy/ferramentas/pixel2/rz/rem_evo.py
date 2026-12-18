import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# REM ★ (ref.: MODO ONI — o CHIFRE branco brilhando na testa, olhos azuis selvagens, aura azul, o uniforme de empregada, a mangual
# maior girando com rastro). Pose: saltando pra frente com a mangual descendo, sorriso feroz, cabelo voando. ~58px.
def build():
    t=Tela(96,70,ox=8,oy=12)
    t.parte(el(25,26,18,26,'A'),contorno=False)
    t.parte(linha([(22,36),(16,42),(12,48)],[4,3.4],'W','w','Q')); bota(t,12,46,6,3,-1,('B','b','Q'))
    t.parte(linha([(28,36),(32,44),(36,48)],[4,3.4],'W','w','Q')); bota(t,36,46,6,3,1,('B','b','Q'))
    t.parte(poly([(19,16),(31,16),(36,38),(14,38)],'B','b','Q'))
    t.parte(poly([(21,22),(29,22),(32,36),(18,36)],'W','w','Y'))
    braco(t,(20,19),(12,22),(6,18),3.4,('B','b','Q'))
    braco(t,(30,19),(38,20),(46,24),3.4,('B','b','Q'))
    t.parte(linha([(46,24),(56,30),(66,36)],1,'G'),contorno=False)
    t.parte(el(72,40,7,7,'G','g','L'))
    for (dx,dy) in ((0,-9),(9,0),(0,9),(-9,0),(7,-7),(7,7),(-7,7),(-7,-7)): t.parte(linha([(72+dx*0.7,40+dy*0.7),(72+dx,40+dy)],1.4,'G','g'))
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6,6.6,olhos=(-2.5,3),oy=0,olho='C',boca=False,sobr='h')
    t.parte(poly([(18,12),(18,2),(22,-2),(29,-2),(33,2),(33,12),(30,11),(30,4),(26,3),(22,4),(21,12)],'H','h','M'))
    t.parte(poly([(23,1),(25,-8),(27,1)],'Y','w'))
    return t
salvar('rem_evo',build(),pal(H='#5a9ae8',h='#2a5aa8',M='#a8d0ff',B='#1e1e2a',b='#0a0a14',Q='#3a3a4a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     G='#8a8a96',g='#4a4a56',L='#c8ccd8',A='#d8ecff',C='#5ad8ff'),'#8ac8ff')
