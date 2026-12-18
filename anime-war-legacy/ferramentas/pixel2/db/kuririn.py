import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KURIRIN (ref.: anime — baixinho e CARECA com 6 pontinhos na testa, sem nariz, olhos pretos grandes, gi LARANJA com camiseta e faixa
# AZUL). Pose: KIENZAN — braço erguido acima da cabeça segurando o DISCO dourado de energia, a outra mão fechada, pernas abertas. ~46px.
def build():
    t=Tela(64,60,ox=10,oy=16)
    perna(t,(16,28),(11,35),(9,42),(5,4.4),('O','o','Q'),('B','b','V'),-1,7,3)
    perna(t,(22,28),(27,35),(29,42),(5,4.4),('O','o','Q'),('B','b','V'),1,7,3)
    t.parte(poly([(13,14),(25,14),(26,30),(12,30)],'O','o','Q'))
    t.parte(poly([(16,14),(22,14),(19,19)],'B','b'))
    t.parte(ret(12,26,26,29,'B','b','V'))
    braco(t,(14,17),(9,22),(9,27),3.6,('O','o','Q'))
    braco(t,(24,16),(28,8),(28,0),3.6,('O','o','Q'))
    t.parte(el(28,-6,12,3,'L','l','Z'),contorno=False); t.parte(el(28,-6,8,1.2,'Z'),contorno=False)
    t.parte(ret(16,10,22,14,'S','s'))
    rosto(t,19,5,6.6,6.8,olhos=(-2.5,3),oy=1,olho='E',boca=False,sobr=None,larg=2)
    px(t,[(17,0),(19,0),(21,0),(17,2),(19,2),(21,2)],'s'); px(t,[(19,8),(20,8)],'m')
    return t
salvar('kuririn',build(),pal(E='#1a1010',O='#ff8a1f',o='#c75e0a',Q='#ffb060',B='#2a50b0',b='#162c70',V='#4a78d8',L='#ffd23a',l='#c8900a',Z='#fffbe0'),'#ffd23a')
