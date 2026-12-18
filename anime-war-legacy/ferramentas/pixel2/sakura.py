from kit import *
# SAKURA (ref.: Shippuden — cabelo ROSA curto na altura do queixo, bandana da Folha usada como faixa no cabelo, olhos verdes,
# blusa vermelha sem manga com gola alta e o círculo branco, saia/shorts, luvas pretas). Pose: soco carregado — punho de trás
# puxado com brilho de chakra verde, braço da frente em guarda, base firme com o pé da frente avançado.
def build():
    t=Tela(60,62,ox=3,oy=4)
    t.parte(linha([(20,36),(14,46),(11,53)],[5,4.4],'S','s','T')); bota(t,11,51,8,4,-1)
    t.parte(linha([(27,36),(32,45),(34,53)],[5,4.4],'S','s','T')); bota(t,31,51,8,4,1)
    t.parte(poly([(17,30),(31,30),(33,38),(15,38)],'P','p','Q'))
    t.parte(poly([(18,17),(30,17),(31,32),(17,32)],'R','r','U')); t.parte(el(24,24,2,2,'W','w'),contorno=False)
    t.parte(linha([(18,20),(10,24),(6,22)],4,'S','s','T')); t.parte(el(5,22,3.2,3,'B','b','V'))
    t.parte(el(4,22,5.6,5.6,'G','g','I'),contorno=False); t.parte(el(5,22,3.2,3,'B','b','V'))
    t.parte(linha([(30,20),(37,25),(38,18)],4,'S','s','T')); t.parte(el(38.5,16.5,3,2.8,'B','b','V'))
    t.parte(ret(22,14,26,17,'S','s'))
    rosto(t,24,9,5.8,6.6,olhos=(-2.5,2.5),oy=1,olho='E')
    hair=[(17,14),(16,6),(18,2),(23,0),(28,1),(31,4),(32,14),(30,10),(28,7),(25,5),(22,7),(19,10)]
    t.parte(poly(hair,'H','h','M'))
    t.parte(poly([(17,3),(31,4),(31,6),(17,5)],'N','n')); t.parte(ret(21,3,26,5,'L','l'))
    return t
PAL={'K':'#120a10','S':'#f6d4c0','s':'#c89a86','T':'#ffeadf','E':'#3aa06a','Y':'#ffffff','m':'#c0505a','h':'#c0507a',
     'H':'#ff9ec4','M':'#ffd0e4','R':'#c62838','r':'#7a1018','U':'#ee5a68','W':'#ffffff','w':'#c8c8d0',
     'P':'#2a2a32','p':'#141418','Q':'#44444e','B':'#2a2a32','b':'#141418','V':'#4a4a56','N':'#2a4a8a','n':'#14284a','L':'#c8ccd8','l':'#7a8094',
     'G':'#5aff9a','g':'#1aa85a','I':'#d8ffe8'}
salvar('sakura',build(),PAL,'#5aff9a')
