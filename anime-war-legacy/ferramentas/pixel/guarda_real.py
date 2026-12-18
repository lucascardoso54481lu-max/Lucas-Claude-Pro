from _rzbase import *
# GUARDA REAL — soldado genérico do reino: elmo prateado com pluma azul, armadura de placas cinza sobre túnica azul com brasão do
# dragão dourado, lança longa. Pose: lança em pé ao lado. Silhueta: elmo pontudo + lança vertical bem visível.
def build():
    t=Tela(48,48,oy=5)
    t.parte(linha([(33,40),(33,2)],1.6,'N','n')); t.parte(poly([(31,4),(33,-2),(35,4)],'W','w'))
    pernas(t,'A','B'); tronco(t,'G',0,{**ret(20,21,25,27,'A','a'),(22,23):'Y',(23,24):'Y'})
    braco(t,[(15,20),(13,26),(15,30)],'G'); braco(t,[(30,20),(32,24),(33,25)],'G')
    def cab(c): c.update(massa([el(22,8,9,5.5,'G'),poly([(13,9),(31,9),(31,13),(13,13)],'G'),poly([(21,2),(22,-4),(27,1)],'A')],'G','g','I'))
    t.parte(cabeca(t,'S',cab))
    return t
PAL={'K':'#121418',**SK,'G':'#a8b0bc','g':'#5e6674','I':'#e4e8f0','A':'#2a4aa8','a':'#16286a','Y':'#e8c040','B':'#3a3a48','b':'#1c1c26',
     'N':'#6a4a2a','n':'#3a2814','W':'#e4e8f0','w':'#8a94a4','E':'#3a4a6a','r':'#a85a4a'}
salvar('guarda_real',build(),PAL)
