from _rzbase import *
# JULIUS — o "cavaleiro dos cavaleiros": cabelo ROXO ondulado com franja lateral, olhos amarelos, uniforme branco da guarda com capa
# roxa e gola alta, espada fina; 6 espíritos-quase-espíritos coloridos (bolinhas) giram em volta. Pose: espada à frente, elegante.
def build():
    t=Tela(52,46,oy=4)
    t.parte(poly([(14,18),(31,18),(34,36),(11,36)],'V','v'))
    pernas(t,'W','B'); tronco(t,'W',0,{**ret(21,18,23,31,'V','v'),**ret(15,28,30,29,'Y','y')})
    braco(t,[(15,20),(12,26),(14,29)],'W'); braco(t,[(30,20),(35,22),(38,22)],'W')
    t.parte(linha([(39,22),(49,18)],1.4,'L','l'))
    for (x,y),c in zip([(6,6),(4,14),(40,4),(44,10),(8,24),(42,30)],'RZGOAC'): t.parte(el(x,y,1.8,1.8,c,c),contorno=False)
    def cab(c): c.update(massa([el(22,7,9,4.5,'H'),poly([(15,9),(29,9),(29,11),(22,13),(15,11)],'H'),poly([(14,8),(13,16),(17,11)],'H')],'H','h','M'))
    t.parte(cabeca(t,'S',cab,olho='O'))
    return t
PAL={'K':'#14121a',**SK,'H':'#6a3aa8','h':'#3a1a6a','M':'#9a6ad8','O':'#f0c040','W':'#f6f6fa','w':'#b4b8c8','V':'#5a2a8a','v':'#341458',
     'Y':'#e8c040','y':'#a8801a','B':'#3a3a48','b':'#1c1c26','L':'#e8eef8','l':'#8a94a8','k':'#2a2a2a',
     'R':'#ff5a4a','Z':'#5ac8ff','G':'#7ae05a','A':'#ffd54f','C':'#d87aff','r':'#c86a7a'}
salvar('julius',build(),PAL)
