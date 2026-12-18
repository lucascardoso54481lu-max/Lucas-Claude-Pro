import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GUARDA REAL (ref.: anime — soldado da Guarda Real de Lugunica: armadura prateada com SOBREVESTE AZUL e brasão de DRAGÃO dourado,
# elmo aberto, LANÇA longa e escudo pequeno). Pose: inimigo em marcha, lança apontada pra frente, escudo junto ao peito. ~56px.
def build():
    t=Tela(84,62,ox=8,oy=10)
    perna(t,(21,35),(15,44),(12,54),(5.4,4.6),('A','a','Z'),('A','a','Z'),-1)
    perna(t,(28,35),(34,44),(37,54),(5.4,4.6),('A','a','Z'),('A','a','Z'),1)
    t.parte(poly([(17,16),(32,16),(33,38),(16,38)],'A','a','Z'))
    t.parte(poly([(19,18),(30,18),(31,40),(18,40)],'C','c','D')); t.parte(el(24.5,26,2.4,2.4,'G','g'))
    braco(t,(18,19),(26,24),(34,22),3.8,('A','a','Z'),2.4,('A','a','Z'))
    t.parte(linha([(10,28),(70,16)],1.6,'N','n')); t.parte(poly([(70,14),(78,15),(70,18)],'L','l','A'))
    braco(t,(31,19),(36,26),(32,30),3.8,('A','a','Z'),2.4,('A','a','Z'))
    t.parte(poly([(28,24),(36,24),(36,34),(32,38),(28,34)],'C','c','D'))
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(17,10),(17,2),(21,-3),(29,-3),(33,2),(33,10),(30,10),(30,4),(20,4),(20,10)],'A','a','Z'))
    return t
salvar('guarda_real',build(),pal(E='#2a2a3a',A='#c8ccd8',a='#7a8090',Z='#f0f2f8',C='#2a4aa8',c='#14286a',D='#4a6ad8',G='#ffd23a',g='#a08010',
     N='#6a3a1a',n='#3a1a0a',L='#d8dce6',l='#7a8090'),'#8ac8ff')
