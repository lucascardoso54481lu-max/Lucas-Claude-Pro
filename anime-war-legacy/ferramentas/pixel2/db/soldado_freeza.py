import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SOLDADO DO FREEZA (ref.: anime Z — alienígena de pele ROXA com pintas, ARMADURA de batalha branca com ombreiras AMARELAS, macacão preto,
# SCOUTER verde no olho, botas e luvas brancas). Pose: inimigo avançando com a palma estendida disparando um tirinho de ki rosa. ~54px.
def build():
    t=Tela(72,60,ox=6,oy=6)
    perna(t,(21,33),(16,42),(13,51),(6,5),('U','u','J'),('W','w','Y'),-1)
    perna(t,(28,33),(33,42),(36,51),(6,5),('U','u','J'),('W','w','Y'),1)
    t.parte(poly([(16,15),(32,15),(32,34),(17,34)],'W','w','Y'))
    t.parte(poly([(12,13),(20,12),(21,18),(13,19)],'G','g','O')); t.parte(poly([(28,12),(36,13),(35,19),(28,18)],'G','g','O'))
    braco(t,(17,18),(13,25),(15,30),3.8,('U','u','J'),2.4,('W','w','Y'))
    braco(t,(32,17),(41,17),(48,16),3.8,('U','u','J'),2.4,('W','w','Y'))
    t.parte(el(53,16,3,3,'R','r','Z'),contorno=False)
    t.parte(ret(21,10,27,14,'S','s'))
    rosto(t,24,6,6,6.6,olhos=(-2.5,3),oy=0,olho='R',boca=False,sobr='s')
    px(t,[(19,3),(21,1),(29,4),(26,0)],'s')
    t.parte(ret(25,4,31,7,'C','c')); px(t,[(26,5),(27,5)],'Z')
    return t
salvar('soldado_freeza',build(),pal(S='#a07ad0',s='#6a4a9a',T='#c8a8f0',U='#1e1e24',u='#0a0a10',J='#34343e',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     G='#ffd23a',g='#a08010',O='#fff08a',R='#ff4a8a',r='#c01a5a',Z='#ffd0e0',C='#4ad84a',c='#1a8a1a'),'#ff6aa0')
