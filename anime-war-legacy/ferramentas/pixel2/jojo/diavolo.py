import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DIAVOLO (ref.: Vento Aureo — cabelo ROSA longo e volumoso com PINTAS verdes, olhos frios, blusa de REDE (malha) sobre o peito, calça
# verde-escura com estampa, KING CRIMSON: o braço vermelho do stand cortando). Pose: braço estendido em corte de mão, dedos juntos,
# outro braço atrás, olhar de desprezo. ~60px.
def build():
    t=Tela(80,68,ox=8,oy=8)
    t.parte(poly([(17,8),(18,0),(25,-4),(33,-1),(36,6),(38,24),(33,22),(20,22),(15,26)],'H','h','M'))
    for (x,y) in ((19,12),(35,14),(20,20),(36,20),(23,-1),(31,0)): px(t,[(x,y),(x+1,y)],'G')
    perna(t,(22,38),(17,48),(14,58),(6,5.4),('G','g','J'),('B','b','V'),-1)
    perna(t,(29,38),(34,48),(37,58),(6,5.4),('G','g','J'),('B','b','V'),1)
    t.parte(poly([(18,16),(33,16),(34,38),(17,38)],'S','s','T'))
    for y in range(18,36,3): t.parte(linha([(18,y),(33,y)],1,'g'),contorno=False)
    for x in range(19,34,3): t.parte(linha([(x,17),(x,36)],1,'g'),contorno=False)
    t.parte(ret(17,34,34,37,'P','p'))
    braco(t,(19,19),(12,24),(10,30),4.2)
    braco(t,(32,19),(42,18),(54,16),4.6,('R','r','Q'),2.4,('R','r','Q'))
    t.parte(poly([(56,14),(64,13),(56,18)],'R','r','Q'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,10),(18,2),(22,-2),(30,-2),(34,2),(34,10),(31,4),(26,2),(21,4)],'H','h','M'))
    px(t,[(22,1),(29,0)],'G')
    return t
salvar('diavolo',build(),pal(E='#3a6a5a',H='#ff8ab4',h='#c0507a',M='#ffc0d4',G='#2a6a4a',g='#163a2a',J='#3a8a5a',P='#3a2a1e',p='#1e140e',
     B='#2a2a34',b='#121218',V='#40404c',R='#d02a3a',r='#801018',Q='#ff6a7a'),'#ff4a6a')
