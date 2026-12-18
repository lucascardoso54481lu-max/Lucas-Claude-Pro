import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DIAVOLO ★ (ref.: com KING CRIMSON atrás — o stand VERMELHO musculoso com rosto de listras e o pequeno rosto EPITÁFIO na testa, padrão
# de malha branca no corpo; o tempo apagado em volta). Diavolo na frente de braços cruzados, cabelo rosa com pintas. ~70px.
def build():
    t=Tela(96,80,ox=8,oy=8)
    t.parte(poly([(32,14),(56,14),(54,40),(36,40)],'R','r','Q'))
    for y in (20,26,32): t.parte(linha([(36,y),(52,y)],1,'W'),contorno=False)
    t.parte(el(44,8,6,7,'R','r','Q')); px(t,[(41,8),(42,8),(46,8),(47,8)],'W'); t.parte(el(44,2,2,2,'G','g')); px(t,[(44,2)],'W')
    for s in (-1,1): t.parte(linha([(44+s*2,10),(44+s*2,14)],1,'r'),contorno=False)
    braco(t,(54,18),(64,20),(74,16),5,('R','r','Q'),3,('R','r','Q'))
    t.parte(poly([(10,4),(18,0),(26,4),(18,8)],'E2','e2')) if False else None
    t.parte(poly([(17,20),(18,12),(25,8),(33,11),(36,18),(38,36),(33,34),(20,34),(15,38)],'H','h','M'))
    for (x,y) in ((19,24),(35,26),(20,32),(36,32)): px(t,[(x,y),(x+1,y)],'G')
    perna(t,(22,50),(17,60),(14,70),(6,5.4),('G','g','J'),('B','b','V'),-1)
    perna(t,(29,50),(34,60),(37,70),(6,5.4),('G','g','J'),('B','b','V'),1)
    t.parte(poly([(18,28),(33,28),(34,50),(17,50)],'S','s','T'))
    for y in range(30,48,3): t.parte(linha([(18,y),(33,y)],1,'g'),contorno=False)
    t.parte(ret(17,46,34,49,'P','p'))
    braco(t,(19,31),(28,38),(33,34),4.2); braco(t,(32,31),(24,36),(18,34),4.2)
    t.parte(ret(23,24,29,28,'S','s'))
    rosto(t,26,20,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,22),(18,14),(22,10),(30,10),(34,14),(34,22),(31,16),(26,14),(21,16)],'H','h','M'))
    return t
salvar('diavolo_evo',build(),pal(E='#3a6a5a',H='#ff8ab4',h='#c0507a',M='#ffc0d4',G='#2a6a4a',g='#163a2a',J='#3a8a5a',P='#3a2a1e',p='#1e140e',
     B='#2a2a34',b='#121218',V='#40404c',R='#d02a3a',r='#801018',Q='#ff6a7a',W='#f4f4f8'),'#ff4a6a')
