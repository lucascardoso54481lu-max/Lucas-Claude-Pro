import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ESCANOR (ref.: anime, de dia — homem ENORME e musculoso, BIGODE grosso, cabelo preto penteado pra trás, sobrancelhas fortes, olhar
# arrogante, camisa vermelha aberta, colete creme sem mangas, calça escura, o machado divino RHITTA com o SOL no topo). Pose: o famoso
# "Quem decidiu isso?" — Rhitta apoiado no ombro, o dedo erguido pro céu. ~70px.
def build():
    t=Tela(96,84,ox=8,oy=14)
    perna(t,(28,44),(22,56),(19,66),(9,8),('N','n','O'),('B','b','V'),-1,10,5)
    perna(t,(40,44),(46,56),(49,66),(9,8),('N','n','O'),('B','b','V'),1,10,5)
    t.parte(poly([(19,18),(49,18),(48,46),(20,46)],'P','p','Q'))
    t.parte(poly([(27,18),(41,18),(37,32),(31,32)],'S','s','T'))
    t.parte(poly([(19,18),(27,18),(28,46),(20,46)],'W','w','L')); t.parte(poly([(41,18),(49,18),(48,46),(40,46)],'W','w','L'))
    braco(t,(21,22),(14,12),(16,0),6,('P','p','Q'),3.2)
    t.parte(linha([(16,-3),(16,-8)],1.6,'S','s'))
    braco(t,(47,22),(54,18),(52,10),6,('P','p','Q'),3.2)
    t.parte(linha([(40,30),(72,-6)],2.6,'N','n'))
    t.parte(poly([(64,-8),(78,-18),(86,-6),(74,2)],'X','x','A'))
    t.parte(el(72,-14,4,4,'G','g','Y')); px(t,[(72,-14)],'Y')
    t.parte(ret(30,13,38,18,'S','s'))
    rosto(t,34,8,7,7.4,olhos=(-3,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(27,12),(34,10),(41,12),(42,15),(38,13),(34,14),(30,13),(26,15)],'H','h','M'))
    t.parte(poly([(26,6),(26,0),(30,-4),(38,-4),(42,0),(42,6),(38,2),(30,2)],'H','h','M'))
    return t
salvar('escanor',build(),pal(E='#3a2a1a',H='#1a1418',h='#000000',M='#3a3440',P='#c0302a',p='#7a1410',Q='#e86a5a',W='#e8dcc0',w='#a89c80',L='#fff4dc',
     N='#2a2a34',n='#121218',O='#40404c',B='#3a2a1e',b='#1e140e',V='#5a4a3a',X='#d8dce6',x='#7a8090',A='#ffffff',G='#ffb020',g='#c86a0a',Y='#fff4a0'),'#ffb020')
