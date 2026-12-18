import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# PICCOLO (ref.: anime — pele VERDE com braços rosados nos músculos, ANTENAS na testa, orelhas pontudas, TURBANTE branco e CAPA branca
# com ombreiras grandes, gi ROXO com faixa azul, sapatos marrons). Pose: MAKANKOSAPPO — dois dedos na testa carregando a espiral amarela,
# a capa aberta atrás, base firme. ~62px.
def build():
    t=Tela(84,70,ox=8,oy=10)
    t.parte(poly([(12,16),(40,16),(46,58),(6,58)],'W','w','Y'))
    perna(t,(22,38),(18,47),(15,57),(7,6),('P','p','Q'),('N','n','O'),-1)
    perna(t,(30,38),(34,47),(37,57),(7,6),('P','p','Q'),('N','n','O'),1)
    t.parte(poly([(17,17),(35,17),(36,39),(16,39)],'P','p','Q'))
    t.parte(ret(16,34,36,38,'B','b'))
    t.parte(poly([(10,14),(22,13),(20,20),(9,21)],'W','w','Y')); t.parte(poly([(30,13),(42,14),(43,21),(32,20)],'W','w','Y'))
    braco(t,(19,22),(13,30),(15,37),4.6,('G','g','J'))
    px(t,[(14,25),(15,26),(14,27)],'R')
    braco(t,(34,20),(40,14),(34,6),4.6,('G','g','J'))
    px(t,[(38,16),(39,17)],'R')
    t.parte(el(36,2,4,4,'L','l','Z'),contorno=False); px(t,[(36,2),(37,1),(35,3)],'Z')
    t.parte(ret(23,12,29,16,'G','g'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='g')
    t.parte(poly([(19,7),(15,4),(19,9)],'G','g')); t.parte(poly([(33,7),(37,4),(33,9)],'G','g'))
    t.parte(poly([(19,5),(19,-1),(23,-4),(30,-4),(33,-1),(33,5),(30,3),(22,3)],'W','w','Y'))
    t.parte(ret(23,-2,29,1,'V','v'))
    for s in (-1,1): t.parte(linha([(26+s*2,4),(26+s*3,1)],1,'g'),contorno=False)
    return t
salvar('piccolo',build(),pal(S='#5ab84a',s='#2e7a2a',T='#8ad870',G='#5ab84a',g='#2e7a2a',J='#8ad870',R='#e08aa0',E='#1a1010',
     W='#f4f4f8',w='#a8a8b8',Y='#ffffff',P='#5a3a9a',p='#341e6a',Q='#7a5ac0',B='#2a50b0',b='#162c70',N='#6a3a1a',n='#3a1a0a',O='#8a5a30',
     V='#c0202a',v='#701010',L='#ffe04a',l='#d89a1a',Z='#fffbe0'),'#ffe04a')
