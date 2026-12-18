import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# FORMIGA QUIMERA (ref.: arco das Formigas Quiméricas — soldado com CABEÇA DE INSETO de mandíbulas, antenas, olhos compostos vermelhos,
# carapaça VERDE-oliva segmentada, braços humanoides com garras, cauda curta). Pose: inimigo avançando curvado, garras erguidas,
# mandíbulas abertas. ~54px.
def build():
    t=Tela(72,60,ox=6,oy=8)
    perna(t,(20,34),(13,42),(12,51),(6,5),('G','g','J'),('G','g','J'),-1)
    perna(t,(28,34),(35,42),(37,51),(6,5),('G','g','J'),('G','g','J'),1)
    t.parte(poly([(16,16),(32,14),(34,36),(18,36)],'G','g','J'))
    for y in (20,25,30): t.parte(linha([(18,y),(33,y)],1,'g'),contorno=False)
    t.parte(linha([(18,32),(10,36),(6,34)],[3,2],'G','g','J'))
    braco(t,(18,18),(12,26),(16,32),4,('G','g','J'),2.4,('G','g','J'))
    braco(t,(31,17),(40,14),(46,8),4,('G','g','J'),2.4,('G','g','J'))
    for dx in (-2,0,2): t.parte(linha([(46+dx,6),(47+dx,2)],1,'N','n'))
    t.parte(el(30,8,7,6,'G','g','J'))
    t.parte(el(33,6,2,2,'R','r')); t.parte(el(27,6,1.6,1.6,'R','r'))
    for s in (-1,1): t.parte(linha([(30+s*3,12),(30+s*5,16),(30+s*2,17)],1.4,'N','n'))
    t.parte(linha([(28,3),(24,-4),(20,-6)],1,'N'),contorno=False); t.parte(linha([(33,3),(36,-4),(40,-6)],1,'N'),contorno=False)
    return t
salvar('formiga_quimera',build(),pal(G='#6a8a3a',g='#3a5a1a',J='#8aac5a',R='#ff3a3a',r='#a01010',N='#2a2a1a',n='#141408'),'#ff4a4a')
