import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# YAMCHA (ref.: anime Z — cabelo PRETO curto rebelde, CICATRIZES em X na bochecha e no olho, gi LARANJA com faixa azul, munhequeiras).
# Pose: ROGAFUFUKEN — postura do lobo, curvado, mãos em GARRA uma alta e outra baixa, o fantasma de lobo azul-claro atrás. ~56px.
def build():
    t=Tela(80,64,ox=6,oy=8)
    t.parte(poly([(36,4),(48,0),(58,6),(54,10),(60,14),(48,16),(40,14)],'C','c'),contorno=False)
    perna(t,(20,35),(12,42),(9,52),(6,5),('O','o','Q'),('B','b','V'),-1)
    perna(t,(27,35),(35,42),(38,52),(6,5),('O','o','Q'),('B','b','V'),1)
    t.parte(poly([(17,17),(31,15),(34,35),(16,36)],'O','o','Q'))
    t.parte(poly([(21,16),(28,15),(25,21)],'B','b'))
    t.parte(ret(16,31,34,34,'B','b','V'))
    braco(t,(19,20),(14,28),(20,32),4.2,('O','o','Q'))
    braco(t,(31,18),(38,14),(44,10),4.2,('O','o','Q'))
    for dx in (-2,0,2): t.parte(linha([(44+dx,8),(46+dx,4)],1,'S','s'))
    for dx in (-2,0,2): t.parte(linha([(21+dx,34),(24+dx,38)],1,'S','s'))
    t.parte(ret(23,11,29,15,'S','s'))
    rosto(t,26,7,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(29,9),(30,10),(31,11),(31,9),(29,11)],'s'); px(t,[(22,4),(23,5),(24,6),(24,7)],'s')
    t.parte(poly([(19,8),(17,3),(19,-1),(23,-3),(29,-3),(33,0),(35,4),(33,8),(31,4),(27,2),(24,3),(21,4)],'H','h','M'))
    px(t,[(23,0),(28,-1)],'M')
    return t
salvar('yamcha',build(),pal(E='#1a1010',H='#16141e',h='#000000',M='#3a3448',O='#ff8a1f',o='#c75e0a',Q='#ffb060',B='#2a50b0',b='#162c70',V='#4a78d8',
     C='#a8d8ff',c='#5aa0e0'),'#8ac8ff')
