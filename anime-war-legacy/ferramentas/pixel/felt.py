from _rzbase import *
# FELT — ladrazinha rápida: cabelo LOIRO curto e espetado preso, olhos vermelhos, dente afiado no sorriso, cachecol/lenço vermelho,
# roupa curta marrom de rua, faca na mão. Pose: inclinada pra frente correndo. Silhueta: pequena com o lenço esvoaçando atrás.
def build():
    t=Tela(48,46,oy=4)
    t.parte(poly([(16,19),(4,16),(2,21),(14,22)],'R','r'))
    pernas(t,'T','B'); tronco(t,'T',0,{**ret(15,18,30,20,'R','r')})
    braco(t,[(15,21),(12,26),(14,29)],'S'); braco(t,[(30,21),(35,23),(38,22)],'S')
    t.parte(poly([(39,21),(45,18),(40,23)],'W','w'))
    h=cabeca(t,'S',cab_curto('H',True),olho='O',boca=False); tira(h,[(20,17),(21,17),(22,17),(23,17)],'r'); h[(22,18)]='W'; t.parte(h)
    return t
PAL={'K':'#16120e',**SK,'H':'#f6d24a','h':'#b8901a','M':'#fff0a0','O':'#e0303a','R':'#d8302a','r':'#8a1414','T':'#8a6a4a','t':'#4e3a24',
     'B':'#3a2a20','b':'#1a1410','W':'#e8ecf4','w':'#9aa4b4'}
salvar('felt',build(),PAL)
