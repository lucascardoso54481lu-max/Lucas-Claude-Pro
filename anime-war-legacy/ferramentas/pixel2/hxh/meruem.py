import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MERUEM (ref.: o Rei das Formigas Quiméricas — pele VERDE-azulada clara, cabeça em forma de ELMO com cristas, listras escuras no rosto,
# olhos grandes, CAUDA segmentada com ferrão, corpo esguio e forte, tronco com placas). Pose: ereto e soberano, braços relaxados,
# a cauda curvando ao lado pronta pra atacar. ~62px.
def build():
    t=Tela(86,70,ox=8,oy=8)
    t.parte(linha([(30,40),(46,46),(58,40),(62,28),(58,20)],[5,4,3.4,2.6],'G','g','J'))
    t.parte(poly([(57,22),(62,14),(61,22)],'P','p'))
    perna(t,(22,38),(18,48),(15,58),(6,5.4),('G','g','J'),('G','g','J'),-1)
    perna(t,(30,38),(34,48),(37,58),(6,5.4),('G','g','J'),('G','g','J'),1)
    t.parte(poly([(17,16),(35,16),(34,40),(18,40)],'G','g','J'))
    t.parte(poly([(20,18),(32,18),(30,30),(22,30)],'P','p','Q'))
    t.parte(ret(18,36,34,40,'P','p'))
    braco(t,(18,19),(12,28),(13,36),4.4,('G','g','J'),2.4,('G','g','J'))
    braco(t,(34,19),(40,28),(39,36),4.4,('G','g','J'),2.4,('G','g','J'))
    t.parte(ret(23,12,29,16,'G','g'))
    t.parte(poly([(18,8),(19,0),(22,-6),(26,-9),(30,-6),(33,0),(34,8),(32,14),(26,16),(20,14)],'G','g','J'))
    px(t,[(22,6),(23,6),(29,6),(30,6)],'K'); px(t,[(22,7),(23,7),(29,7),(30,7)],'E')
    for x in (21,31): t.parte(linha([(x,9),(x,13)],1,'p'),contorno=False)
    t.parte(linha([(26,-8),(26,2)],1,'g'),contorno=False)
    return t
salvar('meruem',build(),pal(G='#9ad8c0',g='#5a9a84',J='#c8f4e4',E='#a03a5a',P='#4a3a8a',p='#2a1a5a',Q='#7a6ac0'),'#9a6aff')
