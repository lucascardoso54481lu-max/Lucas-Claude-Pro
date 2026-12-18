import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# RAM (ref.: anime — gêmea de Rem: cabelo ROSA curto em chanel com franja cobrindo o olho ESQUERDO, presilha, olhos rosa-avermelhados de
# desdém, uniforme de EMPREGADA preto e branco). Pose: braço estendido com o dedo apontando lançando FURA (lâminas de vento verde-claras),
# a outra mão na cintura, nariz empinado. ~54px.
def build():
    t=Tela(82,62,ox=8,oy=8)
    t.parte(linha([(22,36),(21,44),(20,51)],[4,3.4],'W','w','Q')); bota(t,20,49,6,3,-1,('B','b','Q'))
    t.parte(linha([(28,36),(30,44),(31,51)],[4,3.4],'W','w','Q')); bota(t,31,49,6,3,1,('B','b','Q'))
    t.parte(poly([(19,16),(31,16),(36,38),(14,38)],'B','b','Q'))
    t.parte(poly([(21,22),(29,22),(32,36),(18,36)],'W','w','Y'))
    t.parte(poly([(21,16),(29,16),(29,20),(21,20)],'W','w','Y')); t.parte(el(25,18,2,1.4,'B','b'))
    braco(t,(20,19),(14,24),(18,28),3.4,('B','b','Q'))
    braco(t,(30,19),(38,18),(46,16),3.4,('B','b','Q'))
    for k in range(3): t.parte(poly([(52+k*7,10+k*3),(58+k*7,13+k*3),(52+k*7,16+k*3),(55+k*7,13+k*3)],'V','v'),contorno=False)
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,12),(18,2),(22,-2),(29,-2),(33,2),(33,12),(30,11),(30,4),(26,3),(22,4),(21,12)],'H','h','M'))
    t.parte(poly([(21,3),(25,4),(23,9),(20,11)],'H','h'))
    t.parte(ret(20,-2,31,0,'W','w','Y'))
    return t
salvar('ram',build(),pal(E='#d05a7a',H='#ff9ac0',h='#c05a80',M='#ffd0e4',B='#1e1e2a',b='#0a0a14',Q='#3a3a4a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',V='#c8ffd8',v='#6ad890'),'#c8ffd8')
