from _rzbase import *
# SATELLA — a Bruxa da Inveja (chefe final): sombra feminina de cabelo prateado longuíssimo, vestido preto que se desfaz em
# sombra, olhos vermelhos brilhando, várias mãos negras saindo do corpo. Silhueta: grande, escura, mãos de sombra espalhadas.
def build():
    t=Tela(60,54,oy=6,ox=4); fx=Tela(60,54,oy=6,ox=4)
    for pts in [[(16,22),(4,10),(0,2)],[(28,22),(40,10),(44,2)],[(16,28),(0,30),(-4,26)],[(28,28),(44,32),(48,28)],[(14,34),(2,44)],[(30,34),(42,44)]]:
        fx.parte(linha(pts,[3,2],'D','d'),contorno=False); x,y=pts[-1]; fx.parte(el(x,y,2,2,'D','d'),contorno=False)
    t.parte(poly([(14,18),(30,18),(38,44),(6,44)],'P','p','Q'))
    c=massa([el(22,9,9.5,6,'H'),poly([(12,10),(8,40),(16,30),(16,12)],'H'),poly([(32,10),(36,40),(28,30),(28,12)],'H')],'H','h','M')
    c.update(el(22,13,5.5,5,'k')); c.update({(20,13):'F',(24,13):'F'}); t.parte(c)
    return sobrepor(fx,t)
PAL={'K':'#08060a','H':'#d8d8e4','h':'#8a8aa0','M':'#ffffff','P':'#1a1420','p':'#08060c','Q':'#342a40','k':'#0a060e','F':'#ff2a3a','D':'#2a0a3a','d':'#120418'}
salvar('satella',build(),PAL)
