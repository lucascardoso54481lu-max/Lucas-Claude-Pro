from _rzbase import *
# CULTISTA — fiel do culto da bruxa: manto preto com capuz fundo, rosto na sombra só com olhos vermelhos, faixa roxa, adaga.
# Silhueta: triângulo escuro encapuzado, sem cabelo visível.
def build():
    t=Tela(44,44,oy=4)
    t.parte(poly([(15,18),(30,18),(33,38),(12,38)],'R','r'))
    t.parte(ret(14,27,31,28,'V','v'))
    braco(t,[(30,21),(35,24),(37,23)],'R'); t.parte(poly([(37,22),(42,18),(38,24)],'W','w'))
    c=massa([el(22,11,9,8,'R'),poly([(14,12),(30,12),(32,19),(12,19)],'R')],'R','r','Q')
    c.update(el(22,14,5,4,'k')); c.update({(20,14):'F',(24,14):'F'}); t.parte(c)
    return t
PAL={'K':'#0a080c','R':'#1e1a24','r':'#0c0a10','Q':'#34303e','k':'#060408','F':'#ff3030','V':'#5a2a8a','v':'#341458','W':'#d8dce4','w':'#8a90a0',**SK}
salvar('cultista',build(),PAL)
