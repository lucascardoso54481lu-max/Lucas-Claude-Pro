import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# EMILIA (ref.: anime — cabelo PRATEADO longo e liso com FLOR branca e trancinhas, olhos VIOLETA, vestido BRANCO com detalhes ROXOS e
# capa de "penas" branca, meias altas; o espírito PUCK (gatinho cinza) flutuando ao lado). Pose: mão estendida conjurando CRISTAIS de
# gelo, a outra no peito, Puck no ombro. ~56px.
def build():
    t=Tela(84,62,ox=8,oy=6)
    t.parte(poly([(14,8),(17,0),(25,-3),(33,0),(36,8),(39,42),(31,38),(30,20),(20,20),(19,38),(11,42)],'H','h','M'))
    t.parte(linha([(22,38),(21,46),(20,54)],[4,3.4],'W','w','Z')); bota(t,20,52,6,3,-1,('Y','y','W'))
    t.parte(linha([(28,38),(30,46),(31,54)],[4,3.4],'W','w','Z')); bota(t,31,52,6,3,1,('Y','y','W'))
    t.parte(poly([(19,18),(31,18),(36,40),(14,40)],'P','p','Q'))
    t.parte(linha([(15,38),(35,38)],1.4,'Y'),contorno=False); t.parte(poly([(23,18),(27,18),(25,24)],'Y','y'))
    braco(t,(20,20),(22,26),(26,25),3.4,('P','p','Q'))
    braco(t,(30,20),(38,19),(44,17),3.4,('P','p','Q'))
    for (x,y) in ((50,12),(54,18),(50,22),(57,13)): t.parte(poly([(x,y-3),(x+2,y),(x,y+3),(x-2,y)],'I','i','W'))
    t.parte(el(11,14,4,3.6,'C','c','W')); px(t,[(10,14),(12,14)],'K')
    for s in (-1,1): t.parte(poly([(11+s*2,11),(11+s*3,8),(11+s*4,11)],'C','c'))
    t.parte(ret(22,13,28,17,'S','s'))
    rosto(t,25,9,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(24,14),(25,14)],'m')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,10),(30,5),(26,4),(21,6)],'H','h','M'))
    t.parte(el(32,2,2.2,2.2,'W','w')); px(t,[(32,2)],'Y')
    return t
salvar('emilia',build(),pal(E='#8a5ad8',H='#e8eaf4',h='#9aa0b8',M='#ffffff',P='#f4f4f8',p='#a8a8c0',Q='#ffffff',Y='#8a5ad8',y='#4a2a8a',
     W='#ffffff',w='#a8a8b8',Z='#ffffff',I='#bfefff',i='#5ab0e0',C='#a8a8b8',c='#6a6a7a'),'#bfefff')
