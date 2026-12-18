import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ESTAROSSA (ref.: anime — alto, cabelo PRETO volumoso e espetado caindo no rosto, olhos escuros, roupa ESCURA de gola alta com
# capa, as marcas de demônio ondulando no rosto, uma espada em cada mão (Full Counter das trevas)). Pose: caminhando calmo com as duas
# espadas abaixadas pros lados, aura escura. ~62px.
def build():
    t=Tela(90,70,ox=10,oy=8)
    t.parte(poly([(16,16),(38,16),(44,56),(10,56)],'C','c','D'))
    perna(t,(23,40),(18,50),(15,60),(6,5.4),('P','p','Q'),('B','b','V'),-1)
    perna(t,(31,40),(36,50),(39,60),(6,5.4),('P','p','Q'),('B','b','V'),1)
    t.parte(poly([(19,16),(35,16),(36,42),(18,42)],'P','p','Q'))
    t.parte(linha([(27,17),(27,40)],1,'G'),contorno=False)
    braco(t,(20,19),(12,28),(8,36),4,('P','p','Q'))
    espada(t,(8,36),(6,39),(-4,56),1.4,('L','l','A'),('N','n'),('G','g'),2)
    braco(t,(34,19),(42,28),(46,36),4,('P','p','Q'))
    espada(t,(46,36),(48,39),(58,56),1.4,('L','l','A'),('N','n'),('G','g'),2)
    t.parte(ret(24,12,30,16,'S','s'))
    rosto(t,27,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    px(t,[(22,4),(21,6),(22,8)],'K')
    t.parte(poly([(20,10),(17,4),(19,-2),(23,-6),(30,-7),(36,-4),(38,2),(36,9),(34,4),(30,2),(27,7),(24,3),(22,6)],'H','h','M'))
    return t
salvar('estarossa',build(),pal(E='#3a2a3a',H='#16141e',h='#000000',M='#3a3448',P='#2a2a3a',p='#141420',Q='#40404c',C='#3a2a4a',c='#1a1024',D='#5a4a6a',
     G='#c8a040',g='#806010',B='#2a2a34',b='#121218',V='#40404c',N='#3a2a3a',n='#140a14',L='#c8ccd8',l='#6a7080',A='#ffffff'),'#7a3aaa')
