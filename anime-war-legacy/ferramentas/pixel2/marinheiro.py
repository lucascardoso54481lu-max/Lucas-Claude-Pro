from kit import *
# MARINHEIRO (ref.: soldado da Marinha — uniforme BRANCO com gola AZUL de marinheiro e lenço, boné branco com "MARINE",
# calça azul-clara, botas, rifle). Pose: ajoelhado mirando o rifle. ~50px.
def build():
    t=Tela(70,56,ox=4,oy=4)
    t.parte(linha([(22,34),(14,40),(12,46)],[6,5],'C','c','D')); t.parte(el(13,47,3,1.6,'B','b'))
    t.parte(linha([(28,34),(36,38),(36,47)],[6,5],'C','c','D')); bota(t,34,45,8,3,1)
    t.parte(poly([(16,16),(32,16),(33,35),(15,35)],'W','w','Z'))
    t.parte(poly([(15,16),(33,16),(30,22),(18,22)],'A','a','E')); px(t,[(19,17),(29,17)],'W')
    t.parte(poly([(22,22),(26,22),(24,27)],'R','r'))
    # rifle
    t.parte(poly([(10,22),(34,20),(58,18),(58,20),(34,23),(12,26)],'N','n','O'))
    t.parte(ret(30,19,40,22,'G','g')); t.parte(linha([(50,17),(52,15)],1,'G'))
    t.parte(linha([(17,19),(22,24),(28,24)],4.4,'W','w','Z')); mao(t,29,23)
    t.parte(linha([(31,19),(38,22),(42,21)],4.4,'W','w','Z')); mao(t,43,21)
    t.parte(ret(21,12,27,16,'S','s'))
    rosto(t,24,8,6,6.4,olhos=(-2.5,3),oy=0,olho='E',boca=True,fecha=False)
    px(t,[(20,8),(21,8),(22,8)],'K'); px(t,[(20,9),(21,9),(22,9)],'S')
    t.parte(el(24,2,7.4,3.6,'W','w','Z')); t.parte(ret(17,2,31,4,'A','a')); t.parte(ret(23,3,29,4,'W','w'))
    return t
PAL={'h':'#3a2a1a','K':'#0c0c12','S':'#f0c8a4','s':'#c0987a','T':'#ffe0c4','E':'#2a3a6a','Y':'#ffffff','m':'#8a4a3a','W':'#f0f2f6','w':'#a8aec0','Z':'#ffffff',
     'A':'#2a5ab0','a':'#163a7a','R':'#2a5ab0','r':'#163a7a','C':'#8ab0e0','c':'#5a7ab0','D':'#b0d0ff',
     'N':'#6a4a2a','n':'#3a2614','O':'#8a6a4a','G':'#44444e','g':'#1e1e24','B':'#2a2a30','b':'#121216','V':'#44444e'}
salvar('marinheiro',build(),PAL,'#ffe680')
