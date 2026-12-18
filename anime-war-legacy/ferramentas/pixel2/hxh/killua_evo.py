import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KILLUA ★ (ref.: GODSPEED / Kanmuru — cabelo branco eriçado pelo raio, olhos azuis brilhando, o CORPO coberto de eletricidade azul
# que escapa em arcos; mesma roupa branca/roxa). Pose: arrancada pra frente quase horizontal, rastro de relâmpago atrás, garras à frente. ~54px.
def build():
    t=Tela(90,58,ox=8,oy=8)
    for pts in [[(0,20),(8,18),(6,24),(14,22)],[(2,34),(10,30),(8,36),(16,34)],[(4,10),(12,12)]]: t.parte(linha(pts,1.2,'C'),contorno=False)
    perna(t,(24,30),(14,36),(8,40),(5,4.4),('N','n','D'),('P','p','R'),-1)
    perna(t,(28,30),(36,38),(40,46),(5,4.4),('N','n','D'),('P','p','R'),1)
    t.parte(poly([(20,14),(34,12),(38,30),(20,33)],'W','w','L'))
    braco(t,(32,16),(42,16),(50,14),3.8,('W','w','L'))
    braco(t,(22,17),(30,22),(42,22),3.8,('W','w','L'))
    for pts in [[(52,10),(58,14),(56,16),(62,20)],[(44,26),(50,28),(48,30),(54,34)],[(56,6),(62,4)],[(30,8),(36,4)],[(16,30),(22,36)]]: t.parte(linha(pts,1.2,'C'),contorno=False)
    t.parte(ret(28,9,34,13,'S','s'))
    rosto(t,32,5,6,6.6,olhos=(-2.5,2.5),oy=0,olho='C',boca=False,sobr='w')
    t.parte(poly([(26,6),(20,2),(24,-2),(22,-8),(28,-6),(30,-12),(34,-6),(40,-8),(38,-2),(42,2),(38,7),(36,2),(32,1),(28,2)],'W','w','L'))
    return t
salvar('killua_evo',build(),pal(W='#f0f2f8',w='#a8b0c4',L='#ffffff',N='#2a2a5a',n='#141432',D='#4a4a80',P='#6a3a9a',p='#3a1a6a',R='#8a5ac0',C='#6ad8ff'),'#6ad8ff')
