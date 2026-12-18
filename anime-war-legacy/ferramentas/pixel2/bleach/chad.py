import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# CHAD (ref.: anime — gigante de pele morena, cabelo CASTANHO ondulado cobrindo os olhos, camisa havaiana aberta / regata, calça,
# BRAZO DERECHA DE GIGANTE: braço direito blindado PRETO com listras VERMELHAS e escudo no ombro). Pose: soco pra frente com o braço
# blindado, base firme, o braço esquerdo pra trás. ~64px.
def build():
    t=Tela(88,72,ox=6,oy=6)
    perna(t,(24,42),(18,52),(15,62),(8,7),('J','j','L'),('B','b','V'),-1,10,5)
    perna(t,(33,42),(39,52),(41,62),(8,7),('J','j','L'),('B','b','V'),1,10,5)
    t.parte(poly([(17,18),(38,18),(39,44),(16,44)],'S','s','T'))
    t.parte(poly([(16,18),(23,18),(24,44),(15,44)],'R','r','O')); t.parte(poly([(32,18),(39,18),(40,44),(31,44)],'R','r','O'))
    px(t,[(18,24),(19,30),(17,36),(34,26),(36,33),(35,40)],'O')
    braco(t,(19,22),(12,32),(12,40),6,('S','s','T'),3.6)
    t.parte(el(41,21,6,5,'A','a','C'))
    t.parte(linha([(40,24),(52,26),(62,24)],[8,7],'A','a','C'))
    t.parte(el(66,24,5.6,5.2,'A','a','C'))
    for (a,b) in [((44,23),(50,24)),((52,23),(58,22)),((64,20),(68,22))]: t.parte(linha([a,b],1.4,'G','g'),contorno=False)
    t.parte(ret(23,14,31,18,'S','s'))
    rosto(t,27,9,7,7.4,olhos=(-3,3),oy=0,olho='E',boca=False)
    px(t,[(26,14),(27,14),(28,14)],'m')
    t.parte(poly([(19,10),(18,4),(21,0),(27,-1),(33,0),(36,4),(35,10),(32,12),(31,8),(27,9),(23,8),(22,12)],'H','h','M'))
    px(t,[(22,2),(26,0),(30,1),(33,4),(24,5),(29,5)],'M')
    return t
salvar('chad',build(),pal(S='#b57a50',s='#80522e',T='#d89a6a',H='#4a2a1a',h='#2a160a',M='#7a4a2a',R='#c03a2a',r='#7a1a10',O='#ffd23a',
     J='#5a4a3a',j='#342a20',L='#7a6a58',B='#3a2a1e',b='#1e140e',V='#5a4a3a',A='#1e1e26',a='#0a0a10',C='#4a4a58',G='#e02a2a',g='#8a1010'),'#ff5a5a')
