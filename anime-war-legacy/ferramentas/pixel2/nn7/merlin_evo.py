import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MERLIN ★ (ref.: INFINITY — Merlin flutuando de pernas cruzadas com o cabelo preto longo esvoaçando, olhos dourados brilhando, vários
# círculos MÁGICOS violeta girando em volta e três orbes de Aldan em órbita). ~62px.
def build():
    t=Tela(90,72,ox=8,oy=10)
    import math
    t.parte(el(34,30,30,8,'R','r'),contorno=False); t.parte(el(34,30,27,6,'K2','r')) if False else t.parte(el(34,30,26,5.6,'C'),contorno=False)
    t.parte(poly([(26,8),(29,0),(36,-3),(43,0),(46,8),(50,40),(42,36),(41,20),(30,20),(28,36),(22,40)],'H','h','M'))
    t.parte(poly([(24,18),(46,18),(50,46),(20,46)],'C2','c2','D2')) if False else t.parte(poly([(24,18),(46,18),(50,46),(20,46)],'P','p','Q'))
    t.parte(linha([(22,44),(36,48),(48,44)],[4,4],'S','s','T'))
    braco(t,(28,21),(20,26),(14,22),3.4,('P','p','Q')); braco(t,(42,21),(50,26),(56,22),3.4,('P','p','Q'))
    for k in range(3):
        a=k*2.09; x=36+math.cos(a)*30; y=24+math.sin(a)*14; t.parte(el(x,y,4,4,'A','a','Z'))
    t.parte(ret(33,13,38,17,'S','s'))
    rosto(t,35.5,9,6,6.8,olhos=(-2.5,3),oy=0,olho='O',boca=False,sobr='h')
    t.parte(poly([(28,10),(29,2),(35,0),(41,2),(43,10),(40,5),(36,4),(31,6)],'H','h','M'))
    return t
salvar('merlin_evo',build(),pal(O='#ffd23a',H='#16141e',h='#000000',M='#3a3448',P='#4a2a7a',p='#2a1450',Q='#7a5ab0',R='#c070ff',r='#7a2ad8',C='#f0d8ff',
     A='#5ac8ff',a='#1a78d8',Z='#e8faff'),'#c070ff')
