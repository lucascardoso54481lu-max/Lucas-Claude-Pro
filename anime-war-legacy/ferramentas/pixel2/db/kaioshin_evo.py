import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KAIOSHIN ★ (ref.: com a Z-SWORD — o mesmo Supremo Kaioh (pele lilás, moicano branco, Potaras, colete azul) agora erguendo a lendária
# Z-SWORD: espadão enorme de lâmina larga prateada, guarda dourada e cabo vermelho). Pose: esforçando-se com o espadão sobre o ombro,
# pernas abertas firmes. ~56px.
def build():
    t=Tela(90,70,ox=8,oy=16)
    perna(t,(19,32),(12,41),(10,50),(6,5.4),('W','w','Y'),('B','b','V'),-1)
    perna(t,(26,32),(33,41),(36,50),(6,5.4),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(15,15),(30,15),(31,33),(14,33)],'U','u','J'))
    t.parte(poly([(19,15),(26,15),(25,24),(20,24)],'G','g','O'))
    t.parte(ret(14,29,31,32,'R','r'))
    t.parte(linha([(20,24),(30,18)],2.4,'R','r'))
    t.parte(linha([(18,23),(22,22)],3.6,'G','g'))
    t.parte(poly([(30,15),(62,-12),(70,-8),(36,22)],'L','l','A'))
    t.parte(linha([(34,17),(64,-8)],1,'l'),contorno=False)
    braco(t,(16,18),(14,25),(19,24),3.6,('U','u','J'))
    braco(t,(29,18),(28,23),(24,22),3.6,('U','u','J'))
    t.parte(ret(19,11,25,15,'S','s'))
    rosto(t,22,7,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='W')
    px(t,[(21,12),(22,12),(23,12)],'K')
    for x in (15,29): t.parte(el(x,10,1.4,1.4,'G','g'))
    t.parte(poly([(20,2),(21,-4),(24,-6),(26,-2),(25,3)],'W','w','Y'))
    return t
salvar('kaioshin_evo',build(),pal(S='#c8a0e0',s='#8a64a8',T='#e8c8ff',E='#2a2a3a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',U='#2a3a7a',u='#141e4a',J='#4a5aa8',
     G='#c8f04a',g='#6a9a1a',O='#ffe080',R='#c0202a',r='#701010',B='#6a3a1a',b='#3a1a0a',V='#8a5a30',L='#e0e4ec',l='#8a90a0',A='#ffffff'),'#fff08a')
