import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# WILHELM (ref.: anime, o Demônio da Espada — velho alto e firme, cabelo GRISALHO penteado pra trás, sobrancelhas e olhar afiados,
# rugas, TERNO de mordomo preto com colete, gravata, a ESPADA longa reta). Pose: avanço de esgrima rasante, espada à frente baixa,
# corpo inclinado, o paletó esvoaçando. ~60px.
def build():
    t=Tela(90,66,ox=8,oy=8)
    perna(t,(21,36),(14,44),(10,54),(5.4,4.6),('P','p','Q'),('B','b','V'),-1)
    perna(t,(28,36),(36,44),(40,54),(5.4,4.6),('P','p','Q'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(36,40),(10,42)],'P','p','Q'))
    t.parte(poly([(22,16),(28,16),(27,24),(23,24)],'W','w')); px(t,[(25,17),(25,18),(25,19)],'R')
    braco(t,(18,19),(10,22),(4,18),3.8,('P','p','Q'))
    braco(t,(32,19),(40,24),(46,26),3.8,('P','p','Q'))
    espada(t,(44,26),(48,26),(82,30),1.4,('L','l','A'),('N','n'),('G','g'),2.2)
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    px(t,[(21,10),(29,10),(24,13),(25,13),(26,13)],'s')
    t.parte(poly([(18,7),(18,1),(22,-2),(30,-2),(33,1),(33,7),(30,3),(22,3)],'H','h','M'))
    return t
salvar('wilhelm',build(),pal(E='#3a5a8a',H='#c8ccd8',h='#7a8090',M='#f0f2f8',P='#1e1e24',p='#0a0a10',Q='#34343e',W='#f4f4f8',w='#a8a8b8',R='#2a2a34',
     B='#2a2a34',b='#121218',V='#40404c',N='#3a2a1a',n='#140a04',G='#c8a040',g='#806010',L='#d8dce6',l='#7a8090',A='#ffffff'),'#c8e0ff')
