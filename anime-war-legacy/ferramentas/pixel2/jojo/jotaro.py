import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JOTARO (ref.: Stardust Crusaders — alto, BONÉ escolar preto fundido ao cabelo com a placa dourada, GAKURAN preto longo com gola alta
# e CORRENTE dourada no colarinho, camisa verde escura, cinto com fivelas, olhos verde-água). Pose: o famoso dedo apontado ("Yare yare
# daze") — braço esticado apontando, a outra mão no bolso, casaco abrindo. ~62px.
def build():
    t=Tela(78,70,ox=6,oy=6)
    perna(t,(22,40),(18,50),(15,60),(6,5.4),('C','c','D'),('B','b','V'),-1)
    perna(t,(30,40),(34,50),(37,60),(6,5.4),('C','c','D'),('B','b','V'),1)
    t.parte(poly([(16,16),(35,16),(40,52),(31,46),(21,46),(11,52)],'C','c','D'))
    t.parte(poly([(22,18),(29,18),(28,34),(23,34)],'N','n'))
    t.parte(ret(19,34,32,37,'G','g')); px(t,[(25,35),(26,35)],'Y')
    t.parte(linha([(30,17),(33,22),(36,24)],1,'G'),contorno=False)
    braco(t,(18,19),(14,28),(18,36),4.4,('C','c','D'))
    braco(t,(33,19),(42,16),(52,13),4.4,('C','c','D'))
    t.parte(linha([(53,12),(57,11)],1.2,'S','s'))
    t.parte(poly([(18,13),(33,13),(34,19),(17,19)],'C','c','D'))
    t.parte(ret(22,11,29,15,'S','s'))
    rosto(t,25.5,7,6.4,7,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(17,4),(19,-3),(25,-5),(32,-3),(34,4),(36,6),(30,4),(22,4),(16,7)],'H','h','I'))
    t.parte(poly([(16,6),(13,12),(17,10),(19,6)],'H','h','I'))
    t.parte(ret(21,-1,27,2,'G','g'))
    return t
salvar('jotaro',build(),pal(E='#2a9a8a',C='#1e1e2a',c='#0a0a14',D='#383848',N='#2a5a4a',n='#163a2a',G='#ffd23a',g='#a08010',
     H='#1e1e2a',h='#0a0a14',I='#383848',B='#2a2a34',b='#121218',V='#40404c'),'#b48cff')
