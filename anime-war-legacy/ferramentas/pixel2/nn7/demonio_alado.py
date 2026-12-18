import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DEMÔNIO ALADO (ref.: anime — demônio de baixo escalão com grandes ASAS de MORCEGO negras, pele CINZA-azulada, chifres curtos, olhos
# vermelhos, cauda fina). Pose: inimigo voando com as asas abertas, garras pra frente. ~50px.
def build():
    t=Tela(84,58,ox=6,oy=6)
    for s in (-1,1): t.parte(poly([(32+s*4,16),(32+s*16,4),(32+s*30,8),(32+s*24,14),(32+s*28,22),(32+s*18,20),(32+s*16,26),(32+s*6,24)],'W','w','Z'))
    t.parte(linha([(30,34),(24,42),(28,48)],1.4,'S','s'))
    perna(t,(29,32),(26,40),(24,46),(4.4,3.8),('S','s','T'),('S','s','T'),-1,6,3)
    perna(t,(35,32),(38,40),(40,46),(4.4,3.8),('S','s','T'),('S','s','T'),1,6,3)
    t.parte(poly([(26,16),(38,16),(39,34),(25,34)],'S','s','T'))
    braco(t,(27,19),(20,24),(18,28),3.4,('S','s','T'),2.2,('S','s','T'))
    braco(t,(37,19),(44,24),(48,26),3.4,('S','s','T'),2.2,('S','s','T'))
    t.parte(el(32,10,6,6,'S','s','T')); px(t,[(30,10),(34,10)],'R')
    for s in (-1,1): t.parte(poly([(32+s*3,5),(32+s*6,-1),(32+s*5,5)],'W','w'))
    t.parte(ret(30,13,35,14,'K'))
    return t
salvar('demonio_alado',build(),pal(S='#7a8898',s='#4a5868',T='#a0b0c0',R='#ff2a2a',W='#2a2434',w='#141018',Z='#4a4258'),'#ff4a4a')
