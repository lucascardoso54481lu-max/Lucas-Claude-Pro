import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# FELIX/FERRIS (ref.: anime — orelhas de GATO castanhas, cabelo castanho-claro curto com laço, olhos AMARELOS felinos, sorriso
# travesso, uniforme de CAVALEIRO branco e azul com saiote e capa, rabo). Pose: piscadinha com uma pata/mão de gato erguida soltando
# luz VERDE de cura, a outra mão na cintura. ~54px.
def build():
    t=Tela(76,62,ox=10,oy=8)
    t.parte(linha([(16,34),(8,32),(6,24)],[2.2,1.8],'H','h','M'))
    t.parte(linha([(22,36),(21,44),(20,51)],[4,3.4],'W','w','Y')); bota(t,20,49,6,3,-1,('U','u','J'))
    t.parte(linha([(28,36),(30,44),(31,51)],[4,3.4],'W','w','Y')); bota(t,31,49,6,3,1,('U','u','J'))
    t.parte(poly([(19,16),(31,16),(35,38),(15,38)],'W','w','Y'))
    t.parte(poly([(17,30),(33,30),(35,38),(15,38)],'U','u','J')); t.parte(linha([(25,17),(25,30)],1,'U'),contorno=False)
    braco(t,(20,19),(14,24),(18,28),3.4,('W','w','Y'))
    braco(t,(30,19),(36,14),(40,8),3.4,('W','w','Y'))
    t.parte(el(44,4,4,4,'V'),contorno=False); px(t,[(44,4),(43,3)],'Z')
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h',larg=3)
    px(t,[(27,8),(28,8),(29,8)],'K'); px(t,[(27,9),(28,9),(29,9)],'S'); px(t,[(24,13),(25,14),(26,13)],'m')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,10),(30,5),(26,4),(21,6)],'H','h','M'))
    for x in (20,30): t.parte(poly([(x-3,2),(x,-6),(x+3,2)],'H','h','M')); px(t,[(x,-2),(x,-1)],'P')
    return t
salvar('felix',build(),pal(E='#e8b020',H='#c8946a',h='#8a5a3a',M='#f0c8a0',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',U='#2a4aa8',u='#14286a',J='#4a6ad8',
     P='#ff9ac0',V='#8affa8',Z='#ffffff'),'#8affa8')
