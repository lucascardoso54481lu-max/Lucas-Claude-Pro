from kit import *
# USOPP (ref.: anime pós-timeskip — NARIZ COMPRIDO, cabelo preto cacheado volumoso com bandana amarela, óculos de atirador (goggles)
# na testa, macacão marrom com alças, bolsa de munição, pele morena). Pose: mirando com o estilingue gigante KABUTO puxado, um olho fechado. ~56px.
def build():
    t=Tela(76,62,ox=4,oy=6)
    t.parte(linha([(22,36),(17,45),(15,52)],[6,5],'O','o','Q')); bota(t,15,50,8,4,-1)
    t.parte(linha([(29,36),(34,45),(35,52)],[6,5],'O','o','Q')); bota(t,32,50,8,4,1)
    t.parte(poly([(17,17),(33,17),(34,38),(16,38)],'W','w','Z'))
    t.parte(poly([(17,26),(33,26),(34,38),(16,38)],'O','o','Q')); t.parte(linha([(19,17),(20,26)],2,'o')); t.parte(linha([(31,17),(30,26)],2,'o'))
    t.parte(ret(13,26,18,33,'N','n'))
    # braço de trás puxando o elástico
    t.parte(linha([(18,20),(14,22),(18,19)],4.4,'S','s','T')); mao(t,19,18)
    # braço da frente segurando o Kabuto
    t.parte(linha([(32,20),(40,19),(46,18)],4.4,'S','s','T')); mao(t,47,18)
    t.parte(linha([(47,20),(47,25)],2.2,'G','g'))
    t.parte(linha([(47,16),(50,8),(53,6)],2.6,'G','g','J')); t.parte(linha([(47,16),(53,12),(57,13)],2.6,'G','g','J'))
    t.parte(linha([(53,6),(20,18),(57,13)],0.8,'Y'),contorno=False); t.parte(el(20,18,1.6,1.6,'R','r'))
    t.parte(ret(22,13,28,17,'S','s'))
    rosto(t,25,8,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,fecha=False)
    px(t,[(21,9),(22,9),(23,9)],'s')
    t.parte(linha([(27,11),(35,11),(38,12)],2,'S','s','T'))
    px(t,[(24,14),(25,14),(26,14)],'m')
    t.parte(el(25,-1,10,4.6,'H','h','M'))
    for (x,y) in ((15,1),(15,5),(35,1),(35,5),(19,-5),(25,-6),(31,-5)): t.parte(el(x,y,2.6,2.6,'H','h','M'))
    t.parte(ret(16,1,34,2,'A','a'))
    t.parte(el(21,-2,2.4,2,'C','c')); t.parte(el(28,-2,2.4,2,'C','c'))
    return t
PAL={'K':'#0c0806','S':'#c89060','s':'#8a5a36','T':'#e8b080','E':'#1a1210','Y':'#ffffff','m':'#5a1a14','h':'#000000','H':'#1a1410','M':'#3a3028',
     'W':'#e8e0d0','w':'#a89c88','Z':'#ffffff','O':'#8a5a2a','o':'#5a3a16','Q':'#b07a40','N':'#5a4a2a','n':'#3a2a14',
     'A':'#ffd23a','a':'#b0900a','C':'#4ad0d8','c':'#1a7a80','G':'#3a3a40','g':'#1a1a20','J':'#5a5a64','R':'#ff3a3a','r':'#a01010',
     'B':'#5a3a1a','b':'#2a1a0a','V':'#7a5a3a'}
salvar('usopp',build(),PAL,'#ffe680')
