import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# OKUYASU (ref.: Diamond is Unbreakable — grandalhão, cabelo curto arrepiado escuro com cicatriz em X na testa, uniforme escolar aberto
# com camiseta, símbolo de cifrão ($) nos broches; THE HAND: a mão direita do stand azul que APAGA o espaço). Pose: braço direito
# levantado passando a mão de cima pra baixo, o rastro apagando em linhas azuis. ~62px.
def build():
    t=Tela(84,70,ox=6,oy=10)
    perna(t,(23,40),(17,50),(14,60),(7,6),('C','c','D'),('B','b','V'),-1,9,4)
    perna(t,(31,40),(37,50),(40,60),(7,6),('C','c','D'),('B','b','V'),1,9,4)
    t.parte(poly([(16,16),(38,16),(39,42),(15,42)],'C','c','D'))
    t.parte(poly([(23,16),(31,16),(30,36),(24,36)],'W','w'))
    for x in (18,35): t.parte(el(x,20,1.6,1.4,'G','g'))
    braco(t,(18,19),(12,28),(14,36),5,('C','c','D'),3)
    braco(t,(36,19),(44,12),(50,4),5,('C','c','D'),3,('A','a','Q'))
    for k in range(5): t.parte(linha([(54+k*2,-2+k*4),(62+k*2,2+k*4)],1,'Q'),contorno=False)
    t.parte(ret(23,12,31,16,'S','s'))
    rosto(t,27,7,7,7,olhos=(-3,3),oy=0,olho='E',boca=False,sobr='K')
    px(t,[(26,1),(27,2),(28,1),(26,3),(28,3)],'s'); px(t,[(25,12),(26,12),(27,12),(28,12),(29,12)],'K')
    t.parte(poly([(19,7),(18,1),(20,-3),(25,-5),(31,-5),(35,-2),(36,4),(35,7),(32,2),(22,2)],'H','h','M'))
    return t
salvar('okuyasu',build(),pal(E='#3a2a1a',H='#2a3a4a',h='#141e28',M='#4a5a6a',C='#1e2240',c='#0e1024',D='#343a64',W='#f4f4f8',w='#a8a8b8',
     G='#ffd23a',g='#a08010',B='#2a2a34',b='#121218',V='#40404c',A='#5a8ad8',a='#2a4a9a',Q='#a8d0ff'),'#8ab0ff')
