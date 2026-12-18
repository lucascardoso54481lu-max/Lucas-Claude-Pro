from _rzbase import *
# BALEIA BRANCA — a enorme baleia voadora da névoa: corpo branco-acinzentado arredondado, várias cicatrizes, chifre na testa,
# olho pequeno vermelho, barbatanas e névoa em volta. Silhueta: oval longa com cauda bifurcada, flutuando.
def build():
    t=Tela(56,36,oy=2)
    t.parte(massa([el(28,18,20,9,'W'),poly([(8,16),(1,9),(5,18),(1,26),(9,20)],'W'),poly([(24,24),(20,32),(30,26)],'W'),poly([(46,12),(52,8),(48,15)],'W')],'W','w','I'))
    t.parte({(42,16):'F',(43,16):'F',(30,14):'w',(31,15):'w',(32,16):'w',(20,13):'w',(21,14):'w',(36,22):'w',(37,22):'w'},contorno=False)
    for x in range(14,44,4): t.parte({(x,24):'w'},contorno=False)
    return t
PAL={'K':'#2a2a34','W':'#e4e6ec','w':'#9aa0b0','I':'#ffffff','F':'#e0303a'}
salvar('baleia_branca',build(),PAL)
