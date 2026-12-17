import sys
from lib import *
# GOWTHER — cabelo rosa-magenta curto com franja lateral, óculos redondos, olhos amarelos sem expressão; vestido curto preto com recortes
# na gola, meia-calça branca com X pretos nas canelas, botas brancas; arco de luz rosa (Nightmare Teller) com flecha. Pose neutra, arco à frente.
# Desenho próprio: corpo fino e reto, cabeça levemente inclinada, a flecha rosa brilhando apontada pra direita.
def build():
    t=Tela(52,46,oy=4)
    t.parte({**poly([(17,31),(21,31),(21,38),(17,38)],'W','w'),**poly([(24,31),(28,31),(28,38),(24,38)],'W','w')})
    for x in (18,25): t.parte({(x,34):'K',(x+2,34):'K',(x+1,35):'K',(x,36):'K',(x+2,36):'K'},contorno=False)
    t.parte({**ret(16,38,21,42,'W','w','I'),**ret(24,38,29,42,'W','w','I')})
    tr=poly([(16,18),(29,18),(31,31),(14,31)],'B','b','Q')
    tr.update({(19,19):'S',(20,20):'S',(25,19):'S',(24,20):'S',(22,19):'S'}); tr.update(ret(14,29,31,31,'Q'))
    t.parte(tr)
    t.parte(linha([(16,20),(13,26),(15,30)],2.8,'B','b')); t.parte(el(15,30.5,1.8,1.6,'S','s'))
    t.parte(linha([(29,20),(34,22)],2.8,'B','b')); t.parte(el(35,22,1.8,1.6,'S','s'))
    arco=linha([(37,12),(40,17),(40,25),(37,31)],1.4,'P','p'); t.parte(arco,contorno=False)
    t.parte(linha([(37,12),(37,31)],0.6,'I'),contorno=False)
    t.parte(linha([(33,22),(47,22)],1.6,'I'),contorno=False); t.parte({(48,22):'I',(47,20):'P',(47,24):'P',(46,21):'P',(46,23):'P',(34,21):'P',(34,23):'P'},contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),poly([(13,8),(12,15),(16,11)],'H'),poly([(31,8),(32,15),(28,11)],'H'),
                      poly([(14,9),(24,8),(30,10),(26,13),(20,11),(16,13)],'H')],'H','h','M'))
    for x in (17,24): tira(cab,[(x,13),(x+1,13),(x+2,13),(x+3,13),(x,16),(x+1,16),(x+2,16),(x+3,16),(x,14),(x,15),(x+3,14),(x+3,15)],'O')
    olhos(cab,[(18,14),(25,14)],'E',None,2,2)
    tira(cab,[(21,14),(22,14),(23,14)],'O'); tira(cab,[(22,17)],'s')
    t.parte(cab)
    return t
PAL={'K':'#120a12',**SK,'H':'#e0407a','h':'#9a1e4e','M':'#ff8ab4','B':'#1e1a22','b':'#0e0c12','Q':'#3a3442','W':'#f4f4f8','w':'#b4b4c4','I':'#ffffff',
     'O':'#3a3a3a','E':'#ffd54f','P':'#ff6ec7','p':'#c02a8a'}
salvar('gowther',build(),PAL)
