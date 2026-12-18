from _rzbase import *
# OTTO — mercador gentil: cabelo cinza-claro curto bagunçado, olhos verdes, sorriso cansado, colete verde de viagem sobre camisa
# branca, bolsa de couro cheia de moedas. Pose: segurando um saco de ouro. Silhueta: saco de dinheiro grande ao lado.
def build():
    t=Tela(48,46,oy=4)
    pernas(t,'T','B'); tronco(t,'W',0,{**ret(15,18,19,31,'V','v'),**ret(26,18,30,31,'V','v')})
    braco(t,[(15,20),(12,26),(14,29)],'W'); braco(t,[(30,20),(33,25),(34,27)],'W')
    t.parte(el(37,30,4.5,4.5,'N','n')); t.parte({(37,29):'Y',(36,30):'Y',(38,31):'Y',(37,25):'n'},contorno=False)
    t.parte(cabeca(t,'S',cab_curto('H'),olho='V'))
    return t
PAL={'K':'#141414',**SK,'H':'#c8ccd4','h':'#7a8090','M':'#f0f2f6','V':'#4a8a3a','v':'#24501c','W':'#f2f2ee','w':'#b4b4ac',
     'T':'#5a4a3a','t':'#2e241a','B':'#4a3424','b':'#20160e','N':'#a07a4a','n':'#5a4024','Y':'#ffd54f','r':'#b85a4a'}
salvar('otto',build(),PAL)
