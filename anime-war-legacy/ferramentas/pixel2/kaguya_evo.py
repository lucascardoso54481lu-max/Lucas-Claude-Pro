from kit import *
# KAGUYA ★ (ref.: anime — a forma de batalha final: cabelo branco ERGUIDO e esvoaçando como chamas, mangas e cabelo viram
# braços/garras, Rinne-Sharingan aceso, OSSOS de cinza (Yomotsu Hirasaka) e portais roxos ao redor). Pose: flutuando de braços
# abertos, cabelo e mangas espalhados em leque; muito mais larga que a forma base.
def build():
    t=Tela(90,76,ox=5,oy=4)
    for pts in [[(30,10),(16,0),(4,4),(0,12)],[(36,8),(34,-2),(26,-6)],[(42,10),(54,0),(66,4),(70,12)],[(34,12),(20,18),(8,26),(4,36)],[(40,12),(54,18),(66,26),(70,36)]]:
        t.parte(linha(pts,[6,5,3],'H','h','M'))
    for (x,y) in ((8,50),(70,52)): t.parte(el(x,y,6,7,'P','p','I')); t.parte(el(x,y,3,4,'p'),contorno=False)
    t.parte(poly([(28,22),(46,22),(52,62),(44,68),(30,68),(22,62)],'W','w','Z'))
    t.parte(ret(28,34,46,36,'V','v'))
    t.parte(poly([(28,24),(16,30),(6,30),(4,36),(18,38),(30,32)],'W','w','Z')); t.parte(poly([(46,24),(58,30),(68,30),(70,36),(56,38),(44,32)],'W','w','Z'))
    for (x,y) in ((2,34),(72,34)): t.parte(poly([(x-3,y-3),(x+3,y-3),(x,y+5)],'X','x'))
    t.parte(ret(35,17,39,21,'S','s'))
    rosto(t,37,12,5.6,6.4,olhos=(-2.5,2.5),oy=1,olho='E',sobr=None)
    px(t,[(37,9),(37,10)],'R'); px(t,[(36,9),(38,9)],'r')
    t.parte(poly([(31,10),(31,6),(34,3),(40,3),(43,6),(43,10),(40,7),(34,7)],'H','h','M'))
    t.parte(poly([(33,5),(30,-2),(34,3)],'Z','w')); t.parte(poly([(41,5),(44,-2),(40,3)],'Z','w'))
    return t
PAL={'K':'#14101a','S':'#f6e6e0','s':'#c8b0a8','T':'#ffffff','E':'#e8e4f4','Y':'#ffffff','m':'#b06070','R':'#e01a2a','r':'#8a0a14',
     'H':'#e6e0f2','h':'#a49cc0','M':'#ffffff','W':'#f2f0f6','w':'#b0acc0','Z':'#ffffff','V':'#7a6aa8','v':'#4a3e74',
     'P':'#7a3ae0','p':'#2a0a5a','I':'#c8a0ff','X':'#e8e4d8','x':'#9a9484'}
salvar('kaguya_evo',build(),PAL,'#c8a0ff')
