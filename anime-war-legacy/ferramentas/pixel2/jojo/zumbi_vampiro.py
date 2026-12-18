import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ZUMBI VAMPÍRICO (ref.: Phantom Blood — morto-vivo de pele CINZA-esverdeada com veias, olhos vermelhos brilhando, roupa de camponês
# RASGADA, dentes à mostra, unhas compridas). Pose: inimigo cambaleando pra frente com os braços esticados e garras abertas. ~54px.
def build():
    t=Tela(72,60,ox=6,oy=6)
    perna(t,(21,33),(16,42),(14,51),(6,5),('J','j','L'),('S','s','T'),-1)
    perna(t,(28,33),(33,42),(34,51),(6,5),('J','j','L'),('S','s','T'),1)
    t.parte(poly([(17,15),(32,13),(34,35),(18,36)],'W','w','Y'))
    t.parte(poly([(26,28),(30,36),(22,36)],'S','s')); px(t,[(20,20),(30,22),(24,24)],'w')
    braco(t,(19,18),(30,22),(44,20),4,('W','w','Y'),2.4)
    braco(t,(31,16),(42,14),(52,14),4,('W','w','Y'),2.4)
    for (x,y) in ((47,18),(47,20),(55,12),(55,14)): px(t,[(x,y),(x+1,y)],'K')
    t.parte(ret(23,10,29,14,'S','s'))
    rosto(t,27,6,6.2,6.8,olhos=(-2.5,3),oy=0,olho='R',boca=False,sobr='s')
    t.parte(ret(25,11,30,12,'K')); px(t,[(26,11),(28,11)],'Y')
    t.parte(poly([(21,4),(21,-1),(25,-3),(31,-2),(33,2),(32,5),(29,1),(24,1)],'H','h'))
    return t
salvar('zumbi_vampiro',build(),pal(S='#9aa890',s='#62705a',T='#bcc8b0',R='#ff2a2a',W='#8a7a5a',w='#5a4a30',Y='#a8987a',J='#5a5040',j='#342e22',L='#7a7060',
     H='#3a3028',h='#1e1810'),'#ff4a4a')
