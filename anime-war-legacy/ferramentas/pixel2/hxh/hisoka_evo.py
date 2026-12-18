import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# HISOKA ★ (ref.: luta contra Chrollo — cabelo SOLTO e caído (sem gel), maquiagem de estrela e lágrima, olhar insano, a mesma roupa de
# mágico agora com a aura ROSA de Bungee Gum envolvendo o corpo e várias cartas voando presas nos fios). Pose: inclinado lambendo o dedo,
# os fios rosa ligando cartas no ar. ~60px.
def build():
    t=Tela(90,68,ox=8,oy=8)
    perna(t,(22,38),(16,48),(13,58),(6,5.4),('B','b','J'),('R','r'),-1)
    perna(t,(29,38),(35,48),(38,58),(6,5.4),('B','b','J'),('R','r'),1)
    t.parte(poly([(17,16),(34,16),(35,39),(16,39)],'G','g','V'))
    for (x,y,c) in ((20,22,'R'),(30,24,'K'),(22,32,'K'),(29,33,'R')): px(t,[(x,y),(x+1,y),(x,y+1),(x+1,y+1)],c)
    t.parte(ret(16,35,35,38,'P','p'))
    braco(t,(18,19),(14,24),(22,14),4.2,('G','g','V'))
    braco(t,(33,19),(42,18),(50,16),4.2,('G','g','V'))
    for (x,y) in ((60,4),(70,16),(62,28),(74,30)):
        t.parte(linha([(51,15),(x,y)],1,'Q'),contorno=False); t.parte(ret(x-2,y-3,x+2,y+3,'W','w')); px(t,[(x-1,y-1)],'R')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='Z',boca=False,sobr='H')
    px(t,[(21,10),(22,11),(20,11),(21,12)],'A'); px(t,[(31,11),(31,12)],'Q')
    px(t,[(24,13),(25,14),(26,14),(27,14),(28,13)],'K')
    t.parte(poly([(17,14),(17,2),(21,-2),(30,-2),(35,2),(36,16),(33,12),(32,4),(26,3),(21,4),(20,12)],'H','h','M'))
    return t
salvar('hisoka_evo',build(),pal(E='#c8901a',Z='#ffc02a',H='#e85a6a',h='#a02a3a',M='#ff9aa8',G='#f0e6f0',g='#b0a0b8',V='#ffffff',B='#e8e0d8',b='#a8a098',J='#ffffff',
     P='#6ad0c8',p='#2a8a88',R='#d02a3a',r='#801018',W='#f4f4f8',w='#a8a8b8',A='#2a6ad8',Q='#ff8ad8'),'#ff8ad8')
