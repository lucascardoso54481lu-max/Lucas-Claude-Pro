import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# OTTO (ref.: anime — mercador de cabelo CINZA-claro curto, olhos verdes, sorriso nervoso, roupa de viajante verde e bege com
# lenço, bolsa de couro de comerciante; fala com animais). Farm: segurando uma bolsa de moedas aberta e um papel de contrato, um
# passarinho no ombro. ~54px.
def build():
    t=Tela(70,62,ox=8,oy=8)
    perna(t,(21,35),(17,44),(14,54),(5.4,4.6),('J','j','L'),('B','b','V'),-1)
    perna(t,(28,35),(32,44),(35,54),(5.4,4.6),('J','j','L'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(34,37),(16,37)],'G','g','Q'))
    t.parte(poly([(20,15),(30,15),(28,20),(22,20)],'W','w'))
    t.parte(linha([(18,17),(32,34)],1.6,'N','n'))
    braco(t,(18,19),(12,24),(8,20),3.8,('G','g','Q'))
    t.parte(ret(2,12,10,18,'W','w','Y')); px(t,[(4,14),(6,14),(8,14),(4,16),(7,16)],'w')
    braco(t,(32,19),(38,24),(40,30),3.8,('G','g','Q'))
    t.parte(el(42,34,5,5,'N','n','O')); px(t,[(40,30),(42,30),(44,30)],'C')
    t.parte(el(34,14,2.4,2,'Y2','R')) if False else t.parte(el(34,13,2.4,2,'R','r'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(25,13),(26,14),(27,13)],'m')
    t.parte(poly([(19,8),(19,1),(23,-3),(30,-3),(33,1),(33,8),(30,3),(26,4),(22,3)],'H','h','M'))
    return t
salvar('otto',build(),pal(E='#3a8a5a',H='#c8ccd8',h='#7a8090',M='#f0f2f8',G='#4a7a4a',g='#2a4a2a',Q='#6aa06a',W='#e8e0c8',w='#a89c80',Y='#ffffff',
     N='#7a4a20',n='#4a2a0a',O='#a87040',C='#ffd23a',J='#8a7a5a',j='#5a4a34',L='#aa9a78',B='#3a2a1e',b='#1e140e',V='#5a4a3a',R='#e8a03a',r='#a0600a'),'#ffd23a')
