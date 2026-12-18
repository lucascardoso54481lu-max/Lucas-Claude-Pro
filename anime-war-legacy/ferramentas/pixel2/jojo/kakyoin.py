import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KAKYOIN (ref.: Stardust Crusaders — cabelo RUIVO com a famosa mecha ondulada caindo na frente do rosto, uniforme escolar VERDE longo
# com gola alta, brincos de CEREJA. HIEROPHANT GREEN: EMERALD SPLASH). Pose: braços cruzados à frente lançando as esmeraldas verdes, de
# lado, elegante. ~60px.
def build():
    t=Tela(84,68,ox=6,oy=8)
    perna(t,(22,40),(17,50),(14,60),(6,5.4),('G','g','J'),('B','b','B'),-1)
    perna(t,(29,40),(34,50),(37,60),(6,5.4),('G','g','J'),('B','b','B'),1)
    t.parte(poly([(17,16),(34,16),(38,48),(13,48)],'G','g','J'))
    t.parte(linha([(25.5,17),(25.5,40)],1,'O'),contorno=False)
    t.parte(ret(16,34,36,37,'O','o'))
    braco(t,(19,19),(28,24),(40,20),4.2,('G','g','J'))
    braco(t,(32,19),(36,26),(42,24),4.2,('G','g','J'))
    for (x,y) in ((50,14),(56,20),(62,12),(66,22),(58,28),(70,16),(52,26)):
        t.parte(poly([(x,y-2),(x+2,y),(x,y+2),(x-2,y)],'E','e','Q'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='V',boca=False,sobr='h')
    t.parte(poly([(18,10),(18,2),(22,-2),(30,-2),(34,2),(34,10),(31,4),(26,2),(21,4)],'H','h','M'))
    t.parte(linha([(28,2),(31,6),(29,10),(31,14)],1.6,'H','h'))
    t.parte(el(19,13,1.4,1.4,'R','r'))
    return t
salvar('kakyoin',build(),pal(E='#5a3a2a',V='#7a3a5a',H='#d0402a',h='#801a10',M='#ff7a5a',G='#2a7a4a',g='#144a2a',J='#3aa868',O='#ffd23a',o='#a08010',
     B='#3a2a1e',b='#1e140e',R='#d02a3a',r='#801018',E2='#5aff8a',e='#1a8a3a',Q='#c8ffd0') ,'#5aff8a')
