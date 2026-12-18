import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# HOLLOW (ref.: anime — monstro de corpo PRETO, MÁSCARA de osso BRANCA com olhos vazios e dentes, BURACO atravessando o peito, garras
# longas, corcunda). Pose: inimigo andando curvado pra frente, garras abertas, boca da máscara rosnando. ~56px.
def build():
    t=Tela(76,62,ox=6,oy=6)
    perna(t,(22,36),(14,44),(14,54),(7,6),('B','b','V'),('B','b','V'),-1,9,4)
    perna(t,(34,36),(42,44),(42,54),(7,6),('B','b','V'),('B','b','V'),1,9,4)
    t.parte(poly([(14,16),(40,12),(44,24),(40,40),(18,40),(12,28)],'B','b','V'))
    t.parte(el(28,27,4,4,'O'),contorno=True)
    braco(t,(16,20),(8,30),(8,40),5,('B','b','V'),3,('B','b','V'))
    for dx in (-2,0,2): t.parte(linha([(8+dx,42),(7+dx*1.5,48)],1.2,'W','w'))
    braco(t,(40,18),(52,24),(58,30),5,('B','b','V'),3,('B','b','V'))
    for dy in (-2,0,2): t.parte(linha([(60,30+dy),(66,32+dy*1.6)],1.2,'W','w'))
    t.parte(poly([(30,2),(36,-2),(46,0),(52,8),(50,18),(40,20),(32,14)],'W','w','Y'))
    t.parte(el(38,6,2.4,2,'K')); t.parte(el(46,6,2.4,2,'K'))
    px(t,[(38,6),(46,6)],'R')
    for x in range(38,50,2): px(t,[(x,13),(x,15)],'K')
    t.parte(linha([(34,4),(31,-4),(34,-8)],1.6,'W','w'))
    return t
salvar('hollow',build(),pal(O='#c8c0d8',B='#1e1a24',b='#0a080e',V='#3a3446',W='#f4f0e8',w='#a8a090',Y='#ffffff',R='#ff3a3a'),'#ff4a4a')
