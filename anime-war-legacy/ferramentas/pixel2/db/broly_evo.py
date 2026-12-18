import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BROLY ★ (ref.: LENDÁRIO SUPER SAIYAJIN — ainda MAIOR, músculos inchados, cabelo VERDE-AMARELADO espetado, olhos BRANCOS sem
# pupila, aura VERDE, a mesma calça branca, faixa vermelha e joias douradas). Pose: urro de braços abertos e punhos fechados, ombros
# enormes, curvado pra frente. ~72px.
def build():
    t=Tela(104,84,ox=8,oy=12)
    t.parte(el(44,34,40,42,'L'),contorno=False)
    perna(t,(32,48),(22,58),(18,70),(12,10),('C','c','D'),('B','b','V'),-1,11,5)
    perna(t,(46,48),(56,58),(60,70),(12,10),('C','c','D'),('B','b','V'),1,11,5)
    t.parte(poly([(20,20),(60,20),(56,48),(24,48)],'S','s','T'))
    px(t,[(32,28),(33,29),(46,28),(45,29),(38,34),(40,34),(38,40),(40,40)],'s')
    t.parte(ret(22,44,58,48,'R','r')); t.parte(ret(35,44,43,48,'G','g'))
    t.parte(poly([(28,19),(50,19),(46,25),(32,25)],'G','g','O'))
    braco(t,(22,24),(8,26),(2,16),8,('S','s','T'),4.6)
    braco(t,(58,24),(72,26),(78,16),8,('S','s','T'),4.6)
    t.parte(ret(4,22,12,26,'G','g')); t.parte(ret(68,22,76,26,'G','g'))
    t.parte(ret(34,14,44,19,'S','s'))
    rosto(t,39,9,7.6,7.8,olhos=(-3,3.5),oy=0,olho='Y',boca=False,brilho=False,sobr='K')
    t.parte(poly([(33,13),(45,13),(43,17),(35,17)],'K'),contorno=False); px(t,[(36,14),(38,14),(40,14),(42,14)],'Y')
    t.parte(poly([(30,8),(22,4),(28,1),(24,-6),(32,-4),(34,-12),(39,-5),(44,-12),(46,-4),(54,-6),(50,1),(56,4),(48,8),(46,4),(39,3),(32,4)],'H','h','I'))
    return t
salvar('broly_evo',build(),pal(E='#1a1010',H='#c8f04a',h='#6aa020',I='#f4ffa0',C='#f0f0f4',c='#a8a8b8',D='#ffffff',R='#c0202a',r='#701010',
     G='#ffd23a',g='#a08010',O='#fff08a',B='#5a3a2a',b='#2e1e14',V='#7a5a40',L='#c8ffb0'),'#6aff6a')
