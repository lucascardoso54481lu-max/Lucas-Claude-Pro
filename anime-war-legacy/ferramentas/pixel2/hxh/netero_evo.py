import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# NETERO ★ (ref.: ZERO HAND — o gigantesco BODHISATTVA DE MIL MÃOS dourado atrás dele: estátua com rosto sereno, halo e dezenas de
# braços em leque; Netero pequenino na frente em prece). ~76px.
def build():
    t=Tela(100,86,ox=8,oy=8)
    import math
    for k in range(11):
        a=math.pi*(0.08+0.84*k/10); x=46-math.cos(a)*40; y=36-math.sin(a)*34
        t.parte(linha([(46,36),(x,y)],3,'O','o','Q')); t.parte(el(x,y,2.6,2.4,'O','o','Q'))
    t.parte(el(46,10,11,11,'Z','O'),contorno=False)
    t.parte(el(46,12,7,8,'O','o','Q')); px(t,[(43,12),(44,12),(48,12),(49,12)],'o'); t.parte(el(46,4,2,2,'O','o'))
    t.parte(poly([(36,20),(56,20),(58,46),(34,46)],'O','o','Q'))
    perna(t,(42,64),(36,72),(34,80),(5,4.4),('A','a','J'),('S','s','T'),-1,7,3)
    perna(t,(48,64),(54,72),(56,80),(5,4.4),('A','a','J'),('S','s','T'),1,7,3)
    t.parte(poly([(38,48),(52,48),(53,66),(37,66)],'W','w','Y'))
    braco(t,(39,51),(42,56),(45,53),3.6,('W','w','Y')); braco(t,(51,51),(48,56),(45,53),3.6,('W','w','Y'))
    t.parte(ret(42,44,48,48,'S','s'))
    rosto(t,45,40,5.4,6,olhos=(-2,2.5),oy=0,olho='E',boca=False,sobr=None,fecha=True)
    t.parte(poly([(41,43),(45,42),(49,43),(48,45),(45,44),(45,50),(44,44),(42,45)],'M','m','N'))
    t.parte(el(45,33,2,2,'M','m','N'))
    return t
salvar('netero_evo',build(),pal(E='#3a2a1a',M='#f4f4f8',m='#a8a8b8',N='#ffffff',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',A='#3a3a44',a='#1a1a20',J='#55555f',
     O='#ffd23a',o='#c8900a',Q='#fff08a',Z='#fff6c8'),'#ffd23a')
