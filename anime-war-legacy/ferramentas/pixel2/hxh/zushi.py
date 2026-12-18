import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ZUSHI (ref.: Torre Celeste — garotinho de cabelo PRETO em cuia (corte de tigela), olhos grandes determinados, KARATÊ-GI branco com
# faixa PRETA, descalço). Pose: "OSU!" — postura de karatê, um punho estendido em soco reto, o outro recolhido na cintura, base baixa. ~44px.
def build():
    t=Tela(64,54,ox=8,oy=8)
    perna(t,(17,28),(10,34),(8,42),(5,4.4),('W','w','Y'),('S','s','T'),-1,7,3)
    perna(t,(23,28),(30,34),(32,42),(5,4.4),('W','w','Y'),('S','s','T'),1,7,3)
    t.parte(poly([(13,14),(27,14),(28,30),(12,30)],'W','w','Y'))
    t.parte(poly([(17,14),(23,14),(20,20)],'S','s'))
    t.parte(ret(12,26,28,29,'K')); t.parte(poly([(14,28),(16,28),(15,34),(13,34)],'K'),contorno=False)
    braco(t,(14,17),(10,22),(14,26),3.6,('W','w','Y'))
    braco(t,(26,17),(34,17),(40,16),3.6,('W','w','Y'),2.6)
    t.parte(ret(17,10,23,14,'S','s'))
    rosto(t,20,6,6,6.4,olhos=(-2.5,2.5),oy=1,olho='E',boca=False,sobr='K',larg=3)
    t.parte(poly([(13,6),(13,0),(16,-3),(24,-3),(27,0),(27,6),(25,4),(15,4)],'H','h','M'))
    return t
salvar('zushi',build(),pal(E='#1a1010',H='#16141e',h='#000000',M='#3a3448',W='#f4f4f8',w='#a8a8b8',Y='#ffffff'),'#ffffff')
