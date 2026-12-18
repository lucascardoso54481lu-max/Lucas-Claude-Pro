from _rzbase import *
# GARFIEL — meio-homem-fera do Santuário: cabelo LOIRO-alaranjado curto espetado, olhos verdes de gato, presas, cicatriz na testa,
# corpo forte com faixa/curativo, protetores de garra (escudos de mão) prateados nos punhos, calça larga laranja. Pose: punhos erguidos.
def build():
    t=Tela(50,46,oy=4)
    pernas(t,'O','B'); tronco(t,'S',1,{**ret(14,26,31,31,'O','o'),**ret(16,20,29,21,'W','w')})
    braco(t,[(14,20),(9,22),(7,17)],'S',g=4); t.parte(el(7,15,3,2.6,'G','g'))
    braco(t,[(31,20),(36,22),(38,17)],'S',g=4); t.parte(el(38,15,3,2.6,'G','g'))
    h=cabeca(t,'S',cab_curto('H',True),olho='V',boca=False); tira(h,[(20,17),(21,17),(22,17),(23,17)],'r'); h[(20,18)]='W'; h[(23,18)]='W'
    h.update({(21,11):'W',(22,11):'W',(23,11):'W'}); t.parte(h)
    return t
PAL={'K':'#16120e',**SK,'H':'#f0a838','h':'#a8641a','M':'#ffd47a','V':'#6ad04a','O':'#e07a2a','o':'#8a4214','W':'#f2f0ea','w':'#b8b4a8',
     'G':'#c8ccd4','g':'#6a7080','B':'#3a2a20','b':'#1a1410','r':'#7a2a2a'}
salvar('garfiel',build(),PAL)
