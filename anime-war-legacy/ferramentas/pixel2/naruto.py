from kit import *
# NARUTO (ref.: anime Shippuden — cabelo LOIRO espetado (espinhos são canônicos dele), bandana azul com placa de metal da Folha,
# olhos azuis, 3 riscos de bigode em cada bochecha, macacão LARANJA com ombros/gola PRETOS, sandálias). Pose: correndo agachado
# com o RASENGAN na mão da frente (esfera azul em espiral), braço de trás estendido pra trás. ~58px.
def build():
    t=Tela(66,64,ox=3,oy=4)
    t.parte(linha([(22,38),(14,46),(9,52)],[6,5],'O','o','Q')); bota(t,10,50,8,4,-1,('C','c','D'))
    t.parte(linha([(29,38),(35,46),(36,53)],[6,5],'O','o','Q')); bota(t,33,51,8,4,1,('C','c','D'))
    t.parte(poly([(18,20),(33,20),(34,40),(17,40)],'O','o','Q'))
    t.parte(poly([(18,20),(33,20),(31,27),(20,27)],'B','b','N')); t.parte(linha([(26,22),(26,39)],1,'o'),contorno=False)
    px(t,[(24,30),(25,30)],'b'); t.parte(ret(17,36,34,37,'b'))
    t.parte(linha([(18,23),(10,28),(4,26)],4.6,'O','o','Q')); mao(t,3,26)
    t.parte(linha([(33,23),(40,28),(45,30)],4.6,'O','o','Q')); mao(t,46.5,30)
    t.parte(el(50,26,6.4,6,'A','a','I')); t.parte(el(50,26,3.6,3.4,'I','A'),contorno=False)
    for pts in [[(46,24),(50,21),(54,24)],[(47,29),(51,31),(54,28)]]: t.parte(linha(pts,1,'W'),contorno=False)
    t.parte(ret(23,16,28,20,'S','s'))
    rosto(t,25.5,11,6.2,6.8,olhos=(-2.5,3),oy=1,olho='E')
    for (x,y) in ((20,14),(20,15),(31,14),(31,15)): px(t,[(x,y),(x+1,y)],'s')
    t.parte(poly([(19,7),(32,7),(32,9),(19,9)],'N','n')); t.parte(ret(23,7,28,9,'G','g')); px(t,[(25,8)],'g')
    hair=[(18,8),(14,6),(17,3),(15,-2),(20,1),(21,-4),(25,0),(28,-5),(30,0),(35,-2),(32,3),(37,5),(33,8)]
    t.parte(poly(hair,'H','h','M'))
    t.parte(poly([(18,9),(16,13),(19,11)],'H','h')); t.parte(poly([(33,9),(35,13),(32,11)],'H','h'))
    return t
PAL={'K':'#120a06','S':'#f4c8a0','s':'#c08a64','T':'#ffe0c0','E':'#2a7ae8','Y':'#ffffff','m':'#9c4a3a','h':'#c08a10',
     'H':'#ffd23a','M':'#fff2a0','O':'#ff8a1f','o':'#c45a0a','Q':'#ffb060','B':'#26262e','b':'#121216','N':'#2a4a8a','n':'#14284a',
     'G':'#c8ccd8','g':'#7a8094','C':'#2a3a6a','c':'#141e3a','D':'#4a5a8a','A':'#4ab4ff','a':'#1a6ad8','I':'#d8f2ff','W':'#ffffff'}
salvar('naruto',build(),PAL,'#4ab4ff')
