import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# POUF (ref.: Guarda Real — elegante e magro, cabelo ROSA-claro comprido de lado, pele clara, ASAS DE BORBOLETA grandes cor de rosa/
# lilás com olhos nas asas, roupa BRANCA de gola alta tipo terno). Pose: flutuando com um braço aberto teatral, as asas abertas
# espalhando escamas brilhantes. ~60px.
def build():
    t=Tela(90,68,ox=8,oy=8)
    for s in (-1,1):
        t.parte(poly([(30+s*4,18),(30+s*26,4),(30+s*30,16),(30+s*22,26),(30+s*28,36),(30+s*16,40),(30+s*6,30)],'A','a','Z'))
        t.parte(el(30+s*20,14,3,3,'P','p')); t.parte(el(30+s*18,32,2.4,2.4,'P','p'))
    perna(t,(26,38),(22,48),(22,58),(5,4.4),('W','w','Y'),('W','w','Y'),-1)
    perna(t,(32,38),(36,48),(36,56),(5,4.4),('W','w','Y'),('W','w','Y'),1)
    t.parte(poly([(22,16),(38,16),(38,40),(22,40)],'W','w','Y'))
    t.parte(linha([(30,17),(30,38)],1,'w'),contorno=False)
    braco(t,(23,19),(16,26),(14,32),3.8,('W','w','Y'))
    braco(t,(37,19),(46,16),(54,10),3.8,('W','w','Y'))
    for (x,y) in ((58,6),(62,10),(60,2)): px(t,[(x,y)],'Z')
    t.parte(ret(27,12,33,16,'S','s'))
    rosto(t,30,8,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(22,14),(22,2),(26,-2),(33,-2),(37,2),(36,8),(32,4),(28,3),(26,6),(25,16)],'H','h','M'))
    return t
salvar('pouf',build(),pal(S='#f6e0d0',s='#c8a898',T='#fff4ea',E='#5a3a6a',H='#f0a0c8',h='#b0608a',M='#ffd0e4',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     A='#e8a0e0',a='#a85aa8',Z='#ffe0ff',P='#5a2a6a',p='#2a0a3a'),'#f0a0e0')
