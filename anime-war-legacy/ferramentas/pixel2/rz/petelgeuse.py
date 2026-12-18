import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# PETELGEUSE (ref.: anime, Arcebispo da Preguiça — cabelo VERDE escuro desgrenhado em cuia, olhos esbugalhados insanos, rosto magro,
# HÁBITO preto de culto com capuz caído e gola, dedos sangrando; as MÃOS INVISÍVEIS negras). Pose: curvado pra trás em êxtase, a cabeça
# torta mordendo o dedo, mãos de sombra saindo das costas. ~60px.
def build():
    t=Tela(84,70,ox=8,oy=10)
    for (a,b) in [((20,18),(4,2)),((32,18),(50,0)),((34,26),(56,20)),((18,26),(0,22))]:
        t.parte(linha([a,b],2.4,'F','f')); t.parte(el(b[0],b[1],3,2.6,'F','f'))
    t.parte(poly([(16,16),(36,16),(40,58),(12,58)],'P','p','Q'))
    bota(t,18,56,6,3,-1,('B','b','V')); bota(t,32,56,6,3,1,('B','b','V'))
    t.parte(poly([(19,14),(33,14),(34,20),(18,20)],'P','p','Q'))
    braco(t,(19,19),(14,26),(20,14),3.4,('P','p','Q'),2.2)
    px(t,[(21,12),(21,13)],'R')
    braco(t,(33,19),(40,26),(44,32),3.4,('P','p','Q'),2.2)
    t.parte(ret(22,10,28,14,'S','s'))
    rosto(t,25,6,6,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr=None,larg=3)
    px(t,[(22,4),(23,4),(28,4),(29,4)],'Y'); px(t,[(23,6),(28,6)],'Y')
    px(t,[(23,10),(24,11),(25,11),(26,11),(27,10)],'K')
    t.parte(poly([(18,7),(18,0),(22,-3),(29,-3),(33,0),(33,7),(31,3),(28,5),(25,2),(22,5),(20,3)],'H','h','M'))
    return t
salvar('petelgeuse',build(),pal(S='#e0c8a8',s='#a89070',T='#f4e0c8',E='#3a8a3a',H='#2a6a3a',h='#143a1e',M='#4a9a5a',P='#1e1a24',p='#0a080e',Q='#3a3446',
     B='#2a2a34',b='#121218',V='#40404c',R='#d02a2a',F='#2a1a3a',f='#0a0010'),'#6a3aaa')
