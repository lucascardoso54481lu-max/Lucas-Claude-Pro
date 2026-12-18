import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# HISOKA (ref.: anime 2011 — cabelo RUIVO-rosado penteado pra cima, ESTRELA e LÁGRIMA pintadas nas bochechas, olhos dourados
# estreitos, roupa de MÁGICO-palhaço: blusa clara com naipes de cartas, gola alta, faixa, calça larga). Pose: cartas abertas em
# leque numa mão, a outra estendida soltando o fio rosa do BUNGEE GUM, sorriso perigoso. ~60px.
def build():
    t=Tela(84,68,ox=8,oy=10)
    perna(t,(22,38),(16,48),(13,58),(6,5.4),('B','b','J'),('R','r'),-1)
    perna(t,(29,38),(35,48),(38,58),(6,5.4),('B','b','J'),('R','r'),1)
    t.parte(poly([(17,16),(34,16),(35,39),(16,39)],'G','g','V'))
    t.parte(poly([(20,14),(31,14),(30,19),(21,19)],'G','g','V'))
    for (x,y,c) in ((20,22,'R'),(30,24,'K'),(22,32,'K'),(29,33,'R')): px(t,[(x,y),(x+1,y),(x,y+1),(x+1,y+1)],c)
    t.parte(ret(16,35,35,38,'P','p'))
    braco(t,(18,19),(12,24),(10,18),4.2,('G','g','V'))
    for k,(dx,dy) in enumerate(((-6,-6),(-3,-8),(0,-9),(3,-8))): t.parte(ret(8+dx,15+dy,12+dx,21+dy,'W','w')); px(t,[(9+dx,17+dy)],'R' if k%2 else 'K')
    braco(t,(33,19),(42,18),(50,16),4.2,('G','g','V'))
    t.parte(linha([(51,15),(58,10),(64,14),(68,8)],1.4,'Q','q'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='Z',boca=False,sobr='H')
    px(t,[(21,10),(22,11),(20,11),(21,12)],'A'); px(t,[(31,11),(31,12)],'E2') if False else px(t,[(31,11),(31,12)],'Q')
    px(t,[(24,13),(25,14),(26,14),(27,14),(28,13)],'K')
    t.parte(poly([(19,7),(18,0),(17,-6),(21,-4),(23,-9),(27,-5),(31,-9),(32,-4),(36,-5),(34,1),(34,7),(31,3),(26,2),(21,3)],'H','h','M'))
    return t
salvar('hisoka',build(),pal(E='#c8901a',Z='#ffc02a',H='#e85a6a',h='#a02a3a',M='#ff9aa8',G='#f0e6f0',g='#b0a0b8',V='#ffffff',B='#e8e0d8',b='#a8a098',J='#ffffff',
     P='#6ad0c8',p='#2a8a88',R='#d02a3a',r='#801018',W='#f4f4f8',w='#a8a8b8',A='#2a6ad8',Q='#ff8ad8',q='#c03aa0'),'#ff8ad8')
