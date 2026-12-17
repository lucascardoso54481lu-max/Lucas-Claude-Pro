from lib import *
# BISKY — aparência de menina pequena: cabelo loiro em duas marias-chiquinhas presas com laço, olhos grandes rosados, vestido
# rosa com babados e gola branca, sapatinhos. Pose: segurando joias brilhantes (Magical Esthetician / pedras preciosas) com uma
# mão e piscando. Desenho próprio: vestido em sino, marias-chiquinhas laterais grandes.
def build():
    t=Tela(50,46,oy=4)
    t.parte({**ret(17,34,20,38,'S','s'),**ret(24,34,27,38,'S','s')})
    t.parte({**ret(15,38,21,40,'R','r'),**ret(23,38,29,40,'R','r')})
    tr=poly([(16,18),(28,18),(33,35),(11,35)],'P','p','Q'); tr.update(ret(11,33,33,34,'W','w'))
    tr.update(poly([(17,18),(27,18),(25,22),(19,22)],'W','w'))
    tira(tr,[(22,23),(22,26),(22,29)],'R')
    t.parte(tr)
    t.parte(linha([(16,20),(12,25),(14,28)],3.2,'P','p','Q')); t.parte(el(14,28.5,2,1.8,'S','s'))
    t.parte(linha([(28,20),(33,21),(35,19)],3.2,'P','p','Q')); t.parte(el(36,19,2,1.8,'S','s'))
    for (x,y),c in zip([(38,15),(41,18),(37,11)],'GAD'): t.parte(poly([(x,y-2),(x+2,y),(x,y+2),(x-2,y)],c,None,'L'))
    for x,y in [(43,13),(40,9),(44,21)]: t.parte({(x,y):'L'},contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9,5,'H'),poly([(14,7),(8,10),(6,22),(12,20),(15,12)],'H'),poly([(30,7),(36,10),(38,22),(32,20),(29,12)],'H'),
                      poly([(15,9),(19,13),(22,9),(25,13),(29,9)],'H')],'H','h','M'))
    tira(cab,[(13,8),(12,9),(14,9),(31,8),(32,9),(30,9)],'R')
    olhos(cab,[(17,13),(26,13)],'E','W',2,3)
    tira(cab,[(26,14),(27,14)],'K'); cab[(26,13)]='S'; cab[(27,13)]='S'; cab[(26,15)]='S'; cab[(27,15)]='S'
    tira(cab,[(21,17),(22,17)],'R')
    t.parte(cab)
    return t
PAL={'K':'#1a0e14',**SK,'H':'#f4d468','h':'#c09a30','M':'#fff4b0','P':'#f08ab8','p':'#b8547e','Q':'#ffc0dc','W':'#ffffff','w':'#d8d0d8',
     'R':'#e0304a','r':'#901828','E':'#d05a8a','G':'#40e080','A':'#40b0ff','D':'#ff5070','L':'#ffffff'}
salvar('bisky',build(),PAL)
