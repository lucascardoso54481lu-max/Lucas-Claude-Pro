from _rzbase import *
# REGULUS — Arcebispo da Ganância: cabelo BRANCO curto arrumado, olhos amarelos arrogantes, roupa branca de nobre com faixa dourada,
# mão estendida com o "tempo parado" (aura dourada tremida). Silhueta: tudo branco, postura de braço apontando.
def build():
    t=Tela(48,46,oy=4)
    pernas(t,'W','B'); tronco(t,'W',0,{**ret(15,26,30,27,'Y','y'),**ret(21,18,23,26,'Y','y')})
    braco(t,[(15,20),(12,26),(14,29)],'W'); braco(t,[(30,20),(36,20),(40,19)],'W')
    for x,y in [(43,15),(45,20),(43,24)]: t.parte({(x,y):'Y',(x+1,y):'y',(x,y+1):'y'},contorno=False)
    t.parte(cabeca(t,'S',cab_curto('H'),olho='O'))
    return t
PAL={'K':'#16141a',**SK,'H':'#f2f2f6','h':'#a8a8b8','M':'#ffffff','O':'#f0c020','W':'#f6f6fa','w':'#b4b8c8','Y':'#e8c040','y':'#a8801a',
     'B':'#c8c8d0','b':'#7a7a88','r':'#c86a7a'}
salvar('regulus',build(),PAL)
