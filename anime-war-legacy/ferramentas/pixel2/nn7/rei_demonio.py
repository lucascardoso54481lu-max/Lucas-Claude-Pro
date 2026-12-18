import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# REI DEMÔNIO (ref.: anime — figura colossal de pele CINZA-escura, cabelo BRANCO longo e esvoaçante, COROA de chifres negros, olhos
# vermelhos sem pupila, marcas demoníacas no rosto, manto preto de gola alta com detalhes roxos, ASAS de trevas). Pose: flutuando com um
# braço estendido de palma aberta soltando trevas, o manto se abrindo. Grande ~80px.
def build():
    t=Tela(110,96,ox=10,oy=12)
    for s in (-1,1): t.parte(poly([(40+s*8,20),(40+s*34,2),(40+s*40,18),(40+s*30,24),(40+s*36,40),(40+s*20,36),(40+s*12,40)],'F','f','I'))
    t.parte(poly([(28,10),(30,0),(40,-4),(50,0),(52,10),(56,50),(48,44),(32,44),(24,50)],'W','w','Y'))
    t.parte(poly([(26,20),(54,20),(62,80),(18,80)],'P','p','Q'))
    t.parte(linha([(40,22),(40,78)],1.4,'V'),contorno=False)
    t.parte(poly([(28,18),(52,18),(50,26),(30,26)],'P','p','Q'))
    braco(t,(28,24),(18,34),(16,44),6,('P','p','Q'),3.4,('S','s','T'))
    braco(t,(52,24),(64,24),(76,20),6,('P','p','Q'),3.6,('S','s','T'))
    t.parte(el(84,18,6,6,'F','f'),contorno=False); t.parte(el(84,18,3,3,'I'),contorno=False)
    t.parte(ret(36,14,44,18,'S','s'))
    rosto(t,40,9,7.4,7.8,olhos=(-3,3.5),oy=0,olho='R',boca=False,sobr='K',brilho=False)
    px(t,[(34,12),(33,14),(46,12),(47,14),(40,3),(39,4),(41,4)],'K')
    for (x,h) in ((32,-8),(36,-12),(40,-14),(44,-12),(48,-8)): t.parte(poly([(x-2,2),(x,h),(x+2,2)],'K','B'))
    t.parte(poly([(31,8),(32,1),(40,-1),(48,1),(49,8),(45,3),(40,2),(35,3)],'W','w','Y'))
    return t
salvar('rei_demonio',build(),pal(S='#6a6a78',s='#40404c',T='#8a8a98',R='#ff2a2a',W='#e8e8f0',w='#a0a0b0',Y='#ffffff',P='#1e1a24',p='#0a080e',Q='#3a3446',
     V='#9a3ad8',B='#2a2a34',F='#2a1a3a',f='#0a0010',I='#7a4aaa'),'#9a3ad8')
