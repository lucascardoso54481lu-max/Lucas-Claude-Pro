import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GON (ref.: anime 2011 — cabelo PRETO espetado pra cima em mechas grossas com pontas VERDES, olhos castanhos grandes, jaqueta VERDE
# de gola com camiseta, short verde, botas, VARA de pescar nas costas). Pose: JAJANKEN "Pedra!" — agachado, punho puxado pra trás carregando
# a aura dourada, o outro braço apontando o alvo. ~52px.
def build():
    t=Tela(72,62,ox=8,oy=12)
    t.parte(linha([(8,40),(34,0)],1.2,'N','n'))
    perna(t,(19,30),(12,38),(10,47),(5.4,4.6),('O','o','Q'),('B','b','V'),-1)
    perna(t,(25,30),(31,38),(33,47),(5.4,4.6),('O','o','Q'),('B','b','V'),1)
    t.parte(poly([(15,15),(29,15),(30,32),(14,32)],'G','g','V'))
    t.parte(poly([(19,15),(25,15),(22,20)],'W','w'))
    braco(t,(16,18),(10,22),(4,22),4,('G','g','V'),3)
    t.parte(el(3,22,6,6,'L'),contorno=False); t.parte(el(4,22,3.4,3.2,'S','s','T'))
    braco(t,(28,18),(35,20),(42,19),4,('G','g','V'))
    t.parte(ret(19,11,25,15,'S','s'))
    rosto(t,22,7,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='K',larg=3)
    t.parte(poly([(16,7),(13,2),(15,-4),(17,-1),(17,-9),(20,-5),(22,-13),(25,-5),(28,-10),(28,-2),(32,-5),(30,2),(28,7),(26,2),(22,1),(18,3)],'H','h','M'))
    px(t,[(17,-8),(22,-12),(28,-9),(15,-3),(32,-4)],'G')
    return t
salvar('gon',build(),pal(E='#6a3a1a',H='#16141e',h='#000000',M='#3a3448',G='#2a8a3a',g='#165a22',V='#4ab85a',O='#2a7a3a',o='#14501e',Q='#4aa85a',
     W='#f4f4f8',w='#a8a8b8',B='#6a3a1a',b='#3a1a0a',N='#8a5a30',n='#4a2a10',L='#ffe080') ,'#ffe04a')
