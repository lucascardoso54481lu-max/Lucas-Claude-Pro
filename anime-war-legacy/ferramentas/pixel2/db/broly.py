import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BROLY (ref.: filme Z — gigante musculoso, cabelo PRETO espetado caindo pra trás, tiara e braceletes DOURADOS, colar dourado, calça
# BRANCA bufante com faixa VERMELHA longa, cinto dourado, sem camisa, botas). Pose: curvado e ameaçador, um braço erguido com a
# esfera VERDE (Eraser Cannon) na palma, o outro punho cerrado. ~66px.
def build():
    t=Tela(90,76,ox=8,oy=10)
    perna(t,(25,42),(16,52),(13,62),(10,8),('C','c','D'),('B','b','V'),-1,10,5)
    perna(t,(36,42),(44,52),(46,62),(10,8),('C','c','D'),('B','b','V'),1,10,5)
    t.parte(poly([(16,18),(44,18),(42,42),(19,42)],'S','s','T'))
    px(t,[(25,24),(26,25),(35,24),(34,25),(29,30),(31,30),(29,35),(31,35)],'s')
    t.parte(ret(18,38,43,42,'R','r')); t.parte(poly([(22,40),(26,40),(24,54),(20,54)],'R','r')); t.parte(ret(27,38,33,42,'G','g'))
    t.parte(poly([(22,17),(38,17),(34,22),(26,22)],'G','g','O'))
    braco(t,(18,22),(10,32),(12,40),6.4,('S','s','T'),3.6)
    t.parte(ret(8,32,14,35,'G','g'))
    braco(t,(42,21),(52,16),(58,8),6.4,('S','s','T'),3.6)
    t.parte(ret(49,16,55,19,'G','g'))
    t.parte(el(62,2,6,6,'L','l','Q'),contorno=False); t.parte(el(62,2,3,3,'Q'),contorno=False)
    t.parte(ret(26,12,34,17,'S','s'))
    rosto(t,30,8,7,7.2,olhos=(-3,3),oy=0,olho='E',boca=False)
    px(t,[(28,13),(29,13),(30,13),(31,13),(32,13)],'K')
    t.parte(poly([(21,8),(16,2),(20,0),(18,-6),(24,-4),(26,-9),(30,-4),(34,-9),(36,-3),(42,-4),(40,2),(44,6),(38,6),(38,10),(36,4),(30,3),(24,4),(22,10)],'H','h','M'))
    t.parte(ret(22,1,38,3,'G','g','O'))
    return t
salvar('broly',build(),pal(E='#1a1010',H='#16141e',h='#000000',M='#3a3448',C='#f0f0f4',c='#a8a8b8',D='#ffffff',R='#c0202a',r='#701010',
     G='#ffd23a',g='#a08010',O='#fff08a',B='#5a3a2a',b='#2e1e14',V='#7a5a40',L='#5aff5a',l='#1aa83a',Q='#d8ffd8'),'#6aff6a')
