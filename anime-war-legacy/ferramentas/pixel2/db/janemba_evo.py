import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JANEMBA ★ (ref.: SUPER JANEMBA — demônio VERMELHO esguio e alto, chifres/espinhos amarelos na cabeça e nas costas, olhos amarelos,
# boca de dentes, cauda longa, a ESPADA demoníaca de lâmina larga dentada). Pose: avançando curvado com a espada cortando por baixo,
# cauda em S. ~66px.
def build():
    t=Tela(92,74,ox=8,oy=8)
    t.parte(linha([(18,40),(8,46),(4,56),(10,60)],[4,3,2],'R','r','Q'))
    perna(t,(24,42),(16,52),(12,62),(6,5),('R','r','Q'),('R','r','Q'),-1,9,4)
    perna(t,(32,42),(40,52),(42,62),(6,5),('R','r','Q'),('R','r','Q'),1,9,4)
    t.parte(poly([(18,16),(38,14),(38,44),(20,44)],'R','r','Q'))
    for (a,b) in [((18,20),(12,16)),((18,28),(11,26)),((19,36),(13,36))]: t.parte(linha([a,b],2,'G','g'))
    t.parte(ret(20,38,38,42,'P','p'))
    braco(t,(20,20),(14,28),(18,34),4.4,('R','r','Q'))
    braco(t,(36,19),(46,24),(54,30),4.4,('R','r','Q'))
    t.parte(linha([(54,30),(56,33)],2.4,'N','n'))
    t.parte(poly([(55,32),(82,52),(84,58),(76,56),(70,54),(66,52),(62,48),(54,36)],'L','l','A'))
    for x in (64,70,76): px(t,[(x,52)],'l')
    t.parte(el(30,8,7,7,'R','r','Q'))
    for pts in [[(24,4),(18,-4)],[(30,1),(30,-8)],[(36,4),(42,-4)]]: t.parte(linha(pts,2,'G','g'))
    px(t,[(27,7),(28,7),(33,7),(34,7)],'G')
    t.parte(poly([(26,11),(34,11),(33,14),(27,14)],'K'),contorno=False); px(t,[(28,11),(30,11),(32,11)],'Y')
    return t
salvar('janemba_evo',build(),pal(R='#d02a3a',r='#801018',Q='#ff6a6a',G='#ffd23a',g='#a08010',P='#3a1a4a',p='#1a0a24',N='#4a2a1a',n='#200a04',
     L='#c8ccd8',l='#6a7080',A='#ffffff'),'#ff4a6a')
