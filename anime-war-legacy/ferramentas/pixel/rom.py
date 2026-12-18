from _rzbase import *
# ROM — gigante careca da tribo dos gigantes: corpo largo e alto, cabeça careca com barba branca grossa, cicatriz, roupas marrons de
# taverneiro e um porrete enorme com pregos. Pose: porrete no ombro. Silhueta: o maior dos comuns, ombros largos, porrete atravessado.
def build():
    t=Tela(52,48,oy=4)
    t.parte(linha([(31,24),(40,6)],3.6,'N','n')); t.parte(el(41,4,3.4,3.2,'N','n'))
    pernas(t,'P','B'); tronco(t,'R',3,{**ret(18,27,27,28,'N','n')})
    braco(t,[(13,20),(10,26),(12,30)],'S',g=4); braco(t,[(32,20),(35,24),(33,26)],'S',g=4)
    def cab(c): c.update(massa([el(22,18,6,3,'W'),poly([(17,17),(27,17),(24,22),(20,22)],'W')],'W','w'))
    h=cabeca(t,'S',cab,boca=False); h.update({(26,10):'s',(27,11):'s',(28,12):'s'}); t.parte(h)
    return t
PAL={'K':'#1a1410',**SK,'S':'#c89a72','s':'#8e6448','W':'#f2f0ea','w':'#b8b4aa','E':'#4a3a2a','r':'#7a3a2a','R':'#6a4a2a','r':'#3e2a14',
     'P':'#4a3a2a','p':'#2a2014','B':'#2a2420','b':'#141010','N':'#8a6a4a','n':'#4a3420'}
salvar('rom',build(),PAL)
