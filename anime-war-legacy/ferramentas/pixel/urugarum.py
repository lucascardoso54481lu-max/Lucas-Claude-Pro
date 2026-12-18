from _rzbase import *
# URUGARUM — besta-cão demoníaca da floresta: lobo negro magro, pelo espetado, chifre pequeno na testa, olhos vermelhos e boca com
# presas aberta. Pose: correndo de lado. Silhueta: quadrúpede baixo com cauda.
def build():
    t=Tela(48,36,oy=2)
    for x in (12,18,28,33): t.parte(linha([(x,24),(x-1,31)],2.4,'P','p'))
    t.parte(massa([el(23,20,12,5.5,'P'),poly([(10,18),(3,13),(9,21)],'P'),poly([(16,15),(18,11),(21,15),(24,11),(26,15)],'P')],'P','p','Q'))
    h=massa([el(37,16,6,5,'P'),poly([(40,19),(46,20),(40,22)],'P'),poly([(33,11),(34,6),(36,11)],'P')],'P','p','Q')
    h.update({(38,15):'F',(39,15):'F',(42,20):'W',(44,20):'W',(36,10):'H',(37,9):'H'}); t.parte(h)
    return t
PAL={'K':'#08060a','P':'#2a2430','p':'#141018','Q':'#4a4254','F':'#ff3a2a','W':'#f2f0ea','H':'#c8b89a'}
salvar('urugarum',build(),PAL)
