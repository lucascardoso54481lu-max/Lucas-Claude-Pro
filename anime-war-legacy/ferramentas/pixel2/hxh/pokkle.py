import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# POKKLE (ref.: Exame Hunter — baixinho, GORRO/chapéu de pano marrom com aba, cabelo castanho curto, olhos pequenos, colete sobre
# camisa, ARCO e aljava de flechas nas costas). Pose: arco esticado mirando, uma flecha pronta, pernas abertas firmes. ~50px.
def build():
    t=Tela(72,58,ox=6,oy=8)
    t.parte(poly([(10,14),(16,12),(14,30),(8,30)],'N','n','O'))
    for x in (10,13): t.parte(linha([(x,13),(x,8)],1,'W'),contorno=False)
    perna(t,(19,30),(14,38),(12,46),(5,4.4),('J','j','L'),('B','b','V'),-1)
    perna(t,(25,30),(30,38),(32,46),(5,4.4),('J','j','L'),('B','b','V'),1)
    t.parte(poly([(15,14),(29,14),(30,32),(14,32)],'G','g','Q'))
    t.parte(poly([(17,14),(21,14),(20,30),(16,30)],'W','w')); 
    braco(t,(16,17),(22,14),(28,12),3.6,('W','w'))
    braco(t,(28,17),(36,15),(42,14),3.6,('W','w'))
    t.parte(poly([(44,0),(47,6),(48,14),(47,22),(44,28),(46,22),(46,14),(45,6)],'N','n','O'))
    t.parte(linha([(44,0),(28,12),(44,28)],1,'w'),contorno=False)
    t.parte(linha([(28,12),(54,13)],1,'n'),contorno=False); t.parte(poly([(54,11),(58,13),(54,15)],'L2','l2')) if False else t.parte(poly([(54,11),(58,13),(54,15)],'X','x'))
    t.parte(ret(19,10,25,14,'S','s'))
    rosto(t,22,6,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,larg=2)
    t.parte(poly([(14,4),(16,-2),(22,-4),(28,-2),(30,4),(33,5),(11,5)],'H','h','M'))
    return t
salvar('pokkle',build(),pal(E='#2a1a0a',H='#8a5a30',h='#5a3418',M='#b07a48',G='#3a7a5a',g='#1e4a34',Q='#5aa07a',W='#f0ead8',w='#a8a090',
     J='#5a4a3a',j='#342a20',L='#7a6a58',B='#3a2a1e',b='#1e140e',V='#5a4a3a',N='#7a4a20',n='#4a2a0a',O='#a87040',X='#c8ccd8',x='#6a7080'),'#ffe04a')
