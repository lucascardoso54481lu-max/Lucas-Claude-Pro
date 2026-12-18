import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# NETERO (ref.: anime 2011 — velhinho CARECA com coque de cabelo branco no alto, sobrancelhas, BIGODE e cavanhaque brancos
# compridos, camiseta branca com o kanji "心" e calça larga, descalço). Pose: a PRECE (gassho) — mãos juntas no peito, base firme,
# uma enorme MÃO dourada do Bodhisattva surgindo atrás. ~54px.
def build():
    t=Tela(78,64,ox=6,oy=8)
    t.parte(poly([(36,4),(46,2),(54,6),(56,16),(52,24),(44,26),(38,22)],'O','o','Q'))
    for x in (44,48,52): t.parte(linha([(x,4),(x,-4)],3,'O','o','Q'))
    perna(t,(20,34),(14,42),(12,51),(6,5.4),('A','a','J'),('S','s','T'),-1)
    perna(t,(27,34),(33,42),(35,51),(6,5.4),('A','a','J'),('S','s','T'),1)
    t.parte(poly([(16,16),(31,16),(32,36),(15,36)],'W','w','Y'))
    px(t,[(19,26),(21,25),(23,26),(25,25),(22,28)],'K')
    braco(t,(17,19),(20,24),(23,21),4,('W','w','Y'))
    braco(t,(30,19),(27,24),(24,21),4,('W','w','Y'))
    t.parte(ret(20,12,26,16,'S','s'))
    rosto(t,23,7,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr=None,fecha=True)
    t.parte(poly([(18,4),(16,3),(19,5)],'M','m')); t.parte(poly([(28,4),(30,3),(27,5)],'M','m'))
    t.parte(poly([(19,10),(23,9),(27,10),(26,12),(24,11),(23,18),(22,11),(20,12)],'M','m','N'))
    t.parte(el(23,-2,2.4,2.2,'M','m','N')); t.parte(linha([(23,-4),(24,-8),(22,-10)],1.6,'M','m'))
    return t
salvar('netero',build(),pal(E='#3a2a1a',M='#f4f4f8',m='#a8a8b8',N='#ffffff',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',A='#3a3a44',a='#1a1a20',J='#55555f',
     O='#ffd23a',o='#c8900a',Q='#fff08a'),'#ffd23a')
