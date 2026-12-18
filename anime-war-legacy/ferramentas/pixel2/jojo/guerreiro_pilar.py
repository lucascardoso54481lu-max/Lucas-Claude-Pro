import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GUERREIRO DO PILAR (ref.: Battle Tendency, Homens do Pilar — gigante musculoso de pele bronzeada, ADORNO de cabeça com CHIFRE no meio
# da testa, cabelo longo, tanga e braceletes, faixas cruzadas, tubos/veias no corpo). Pose: inimigo avançando com os braços abertos de
# garra, imponente. ~64px.
def build():
    t=Tela(84,72,ox=6,oy=8)
    t.parte(poly([(20,8),(22,0),(30,-3),(38,0),(40,8),(42,24),(36,20),(24,20),(18,24)],'H','h','M'))
    perna(t,(24,42),(17,52),(14,62),(8,7),('S','s','T'),('N','n','O'),-1,9,4)
    perna(t,(36,42),(42,52),(45,62),(8,7),('S','s','T'),('N','n','O'),1,9,4)
    t.parte(poly([(18,16),(42,16),(40,42),(20,42)],'S','s','T'))
    px(t,[(25,22),(26,23),(35,22),(34,23),(29,28),(31,28),(29,33),(31,33)],'s')
    t.parte(linha([(19,17),(40,36)],1.6,'G','g')); t.parte(linha([(41,17),(20,36)],1.6,'G','g'))
    t.parte(poly([(20,38),(40,38),(38,48),(22,48)],'R','r','Q'))
    braco(t,(20,20),(10,24),(4,18),6,('S','s','T'),3.4)
    braco(t,(40,20),(50,24),(56,18),6,('S','s','T'),3.4)
    for x in (8,52): t.parte(ret(x-2,22,x+3,25,'G','g'))
    t.parte(ret(26,12,34,16,'S','s'))
    rosto(t,30,8,6.6,7,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(22,4),(23,0),(30,-2),(37,0),(38,4),(30,3)],'G','g','O'))
    t.parte(poly([(28,0),(30,-8),(32,0)],'W','w'))
    return t
salvar('guerreiro_pilar',build(),pal(S='#c8925a',s='#8a5a30',T='#e8b07a',E='#3aa8a8',H='#1e2a3a',h='#0e141e',M='#3a4a5a',G='#ffd23a',g='#a08010',O='#fff08a',
     R='#c03a2a',r='#701a10',Q='#e86a4a',N='#5a3a2a',n='#2e1e14',W='#f0ead8',w='#a8a090'),'#ffd23a')
