import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KAIOSHIN (ref.: anime Z, Supremo Senhor Kaioh — baixo, pele LILÁS, MOICANO branco, brincos POTARA amarelo-verdes, roupa de colete azul
# escuro com gola alta e cruz, faixa vermelha, calça branca larga, botas). Pose: palma erguida usando telecinese, a outra mão aberta
# pra baixo, aura dourada suave. ~52px.
def build():
    t=Tela(70,62,ox=8,oy=8)
    perna(t,(19,32),(14,41),(12,50),(6,5.4),('W','w','Y'),('B','b','V'),-1)
    perna(t,(26,32),(31,41),(33,50),(6,5.4),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(15,15),(30,15),(31,33),(14,33)],'U','u','J'))
    t.parte(poly([(19,15),(26,15),(25,24),(20,24)],'G','g','O'))
    t.parte(ret(14,29,31,32,'R','r'))
    braco(t,(16,18),(11,25),(8,31),3.6,('U','u','J'))
    braco(t,(29,18),(36,14),(40,8),3.6,('U','u','J'))
    t.parte(el(41,4,5,5,'O'),contorno=False); t.parte(el(41,4,2.4,2.4,'Y'),contorno=False)
    t.parte(ret(19,11,25,15,'S','s'))
    rosto(t,22,7,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='W')
    for x in (15,29): t.parte(el(x,10,1.4,1.4,'G','g'))
    t.parte(poly([(20,2),(21,-4),(24,-6),(26,-2),(25,3)],'W','w','Y'))
    return t
salvar('kaioshin',build(),pal(S='#c8a0e0',s='#8a64a8',T='#e8c8ff',E='#2a2a3a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',U='#2a3a7a',u='#141e4a',J='#4a5aa8',
     G='#c8f04a',g='#6a9a1a',O='#ffe080',R='#c0202a',r='#701010',B='#6a3a1a',b='#3a1a0a',V='#8a5a30'),'#fff08a')
