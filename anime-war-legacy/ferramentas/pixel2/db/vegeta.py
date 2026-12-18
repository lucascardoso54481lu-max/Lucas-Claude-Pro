import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# VEGETA (ref.: anime Z/Super — cabelo PRETO alto em chama pra cima com entradas em "M" na testa, cara fechada, macacão AZUL, ARMADURA
# saiyajin BRANCA com ombreiras e barriga AMARELAS, luvas e botas brancas com bico amarelo). Pose: braço esticado de palma aberta
# disparando (Big Bang), o outro punho fechado na cintura, peito estufado. ~58px.
def build():
    t=Tela(82,70,ox=6,oy=14)
    perna(t,(22,36),(17,45),(14,54),(6,5),('U','u','J'),('W','w','Y'),-1)
    perna(t,(29,36),(34,45),(37,54),(6,5),('U','u','J'),('W','w','Y'),1)
    px(t,[(12,51),(13,51),(37,51),(38,51)],'G')
    t.parte(poly([(17,16),(34,16),(34,36),(18,36)],'W','w','Y'))
    t.parte(poly([(19,28),(32,28),(32,36),(19,36)],'G','g','O'))
    t.parte(poly([(13,15),(21,14),(22,20),(14,21)],'G','g','O')); t.parte(poly([(30,14),(38,15),(37,21),(30,20)],'G','g','O'))
    braco(t,(18,20),(14,27),(18,31),4.2,('U','u','J'),2.6,('W','w','Y'))
    braco(t,(34,19),(44,19),(52,18),4.2,('U','u','J'),2.8,('W','w','Y'))
    t.parte(el(59,18,5,5,'C','c','A'),contorno=False); t.parte(el(58,18,2.6,2.6,'A'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='H')
    px(t,[(22,6),(23,7),(29,7),(30,6)],'K')
    t.parte(poly([(19,9),(17,3),(14,-3),(15,-9),(19,-7),(19,-14),(24,-10),(27,-18),(30,-11),(35,-14),(35,-7),(39,-4),(36,2),(34,9),(32,4),(28,3),(26,6),(24,3),(20,4)],'H','h','I'))
    return t
salvar('vegeta',build(),pal(E='#1a1a2a',e='#000000',H='#16141e',h='#000000',I='#3a3448',U='#2a3ab0',u='#161e70',J='#4a5ad8',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     G='#ffd23a',g='#a08010',O='#fff08a',C='#5ac8ff',c='#1a78d8',A='#e8faff'),'#6ab0ff')
