import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# CAVALEIRO SAGRADO (ref.: anime — cavaleiro genérico de Liones: ARMADURA prateada completa com elmo de viseira e PLUMA azul, ESCUDO
# com a cruz de Liones, espada longa, capa azul). Pose: inimigo avançando escudo à frente e espada erguida atrás. ~58px.
def build():
    t=Tela(80,66,ox=8,oy=14)
    t.parte(poly([(14,16),(32,16),(34,50),(10,48)],'C','c','D'))
    perna(t,(21,36),(15,45),(12,54),(5.4,4.6),('A','a','Z'),('A','a','Z'),-1)
    perna(t,(28,36),(34,45),(37,54),(5.4,4.6),('A','a','Z'),('A','a','Z'),1)
    t.parte(poly([(17,16),(32,16),(33,38),(16,38)],'A','a','Z'))
    braco(t,(18,19),(10,14),(8,4),3.8,('A','a','Z'),2.4,('A','a','Z'))
    espada(t,(8,6),(8,2),(6,-14),1.4,('L','l','Y'),('N','n'),('G','g'),2.2)
    braco(t,(31,19),(36,24),(40,24),3.8,('A','a','Z'),2.4,('A','a','Z'))
    t.parte(poly([(38,14),(50,14),(50,30),(44,36),(38,30)],'C','c','D'))
    t.parte(linha([(44,16),(44,32)],1.6,'G','g')); t.parte(linha([(40,22),(48,22)],1.6,'G','g'))
    t.parte(el(25,7,7,7.6,'A','a','Z'))
    t.parte(ret(19,6,31,8,'K')); px(t,[(22,7),(28,7)],'Y')
    t.parte(linha([(25,0),(22,-6),(16,-8)],2.4,'C','c'))
    return t
salvar('cavaleiro_sagrado',build(),pal(A='#c8ccd8',a='#7a8090',Z='#f0f2f8',C='#2a4aa8',c='#14286a',D='#4a6ad8',L='#d8dce6',l='#7a8090',Y='#ffffff',
     N='#3a2a3a',n='#140a14',G='#ffd23a',g='#a08010'),'#8ac8ff')
