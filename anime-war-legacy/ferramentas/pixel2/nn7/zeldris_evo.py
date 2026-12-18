import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ZELDRIS ★ (ref.: com o poder do REI DEMÔNIO — marcas negras subindo pelo rosto, olhos todos negros, a aura escura em forma de
# DRAGÃO negro se enrolando atrás, a espada envolta em trevas). Pose: espada erguida em diagonal, o dragão de sombra rugindo atrás. ~58px.
def build():
    t=Tela(90,68,ox=10,oy=14)
    t.parte(linha([(0,40),(4,20),(16,6),(34,0),(46,6)],[6,7,6,5],'F','f','I'))
    t.parte(poly([(44,2),(56,0),(58,6),(50,10)],'F','f','I')); px(t,[(52,3)],'R')
    t.parte(poly([(10,14),(28,14),(30,46),(4,44)],'R','r','Q'))
    perna(t,(16,29),(10,36),(8,45),(5,4.4),('P','p','D'),('B','b','V'),-1,7,3)
    perna(t,(22,29),(29,36),(32,45),(5,4.4),('P','p','D'),('B','b','V'),1,7,3)
    t.parte(poly([(12,14),(26,14),(27,31),(11,31)],'P','p','D'))
    for y in (18,23,28): t.parte(linha([(12,y),(26,y)],1,'G'),contorno=False)
    braco(t,(13,17),(8,24),(8,30),3.6,('P','p','D'))
    braco(t,(25,17),(32,12),(36,6),3.6,('P','p','D'))
    t.parte(linha([(35,6),(38,3)],2.4,'N','n'))
    lamina(t,(38,3),(64,-14),2,('L','l','A'),3)
    for (a,b) in [((42,0),(60,-14)),((44,-4),(62,-18))]: t.parte(linha([a,b],1.6,'F','f'),contorno=False)
    t.parte(ret(16,10,22,14,'S','s'))
    rosto(t,19,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='K',boca=False,sobr='K',larg=3,brilho=False)
    px(t,[(14,7),(13,9),(14,11),(24,7),(25,9),(24,11)],'K')
    t.parte(poly([(12,7),(11,1),(14,-3),(19,-4),(24,-3),(27,1),(27,7),(24,3),(20,2),(16,3)],'H','h','M'))
    return t
salvar('zeldris_evo',build(),pal(H='#16141e',h='#000000',M='#3a3448',P='#1e1e24',p='#0a0a10',D='#34343e',G='#ffd23a',g='#a08010',R='#b02030',r='#600a14',Q='#e04a5a',
     B='#2a2a34',b='#121218',V='#40404c',N='#3a2a3a',n='#140a14',L='#c8ccd8',l='#6a7080',A='#ffffff',F='#2a1a3a',f='#0a0010',I='#5a3a7a'),'#7a3aaa')
