from lib import *
# KAGUYA ASCENDIDA (construção própria, não reaproveita a base frontal): flutuando de lado em ataque, cabelo branco
# esvoaçando para trás, chifres, Rinne-Sharingan vermelho na testa, Byakugan, quimono branco com faixa roxa e gola preta/dourada,
# lança de osso Yomotsu Hirasaka/ Tomogoroshi saindo da palma estendida. Separação clara cabelo/rosto/manga/osso.
def build():
    t=Tela(48,46,oy=6)
    t.parte(massa([poly([(14,6),(4,12),(2,30),(8,24),(6,36),(14,26),(16,10)],'W'),ret(13,6,18,26,'W')],'W','w','A'))
    t.parte(massa([poly([(14,24),(30,24),(34,40),(10,40)],'C')],'C','c','A'))
    t.parte({**ret(11,38,33,39,'P','p')})
    tr=poly([(15,17),(29,17),(30,25),(14,25)],'C','c','A')
    tr.update(poly([(18,17),(26,17),(22,22)],'X','x')); tr.update(linha([(19,17),(22,21)],1,'Y')); tr.update(linha([(25,17),(22,21)],1,'Y'))
    tr.update(ret(14,23,30,25,'P','p','L'))
    t.parte(tr)
    t.parte(linha([(15,18),(10,24),(9,29)],3.6,'C','c','A'))
    t.parte(massa([poly([(28,18),(36,18),(38,24),(32,24)],'C')],'C','c','A'))
    t.parte({**el(38.5,21,1.6,1.6,'S','s')})
    t.parte({**linha([(40,21),(47,15)],1.8,'B','b','A'),**poly([(46,13),(48,14),(47,16)],'B','b')})
    cab=massa([el(22,9,8,7,'W')],'W','w','A')
    face=ret(16,8,28,16,'S','s'); face.update(ret(17,17,27,17,'S','s')); cab.update(face)
    cab.update(massa([poly([(15,7),(29,7),(29,9),(23,9),(22,8),(21,9),(15,11)],'W')],'W','w','A'))
    tira(cab,[(18,11),(19,11),(20,11),(24,11),(25,11),(26,11)],'K')
    for x in (18,24): cab.update({(x,12):'E',(x+1,12):'e',(x+2,12):'E'})
    cab.update({(22,9):'R',(22,10):'R'})
    tira(cab,[(21,15),(22,15),(23,15)],'M')
    t.parte(cab)
    t.parte(massa([poly([(17,4),(14,-2),(13,-5),(16,-3),(19,3)],'H'),poly([(27,4),(30,-2),(31,-5),(28,-3),(25,3)],'H')],'H','h'))
    return t
PAL={'K':'#120c18','W':'#e6e2f0','w':'#a99bc8','A':'#ffffff','C':'#f6f4fa','c':'#c6bedc','P':'#7a4ab0','p':'#3e2466','L':'#a878e0',
     'X':'#1a1424','x':'#0a0810','Y':'#e8c84a','S':'#f8dccd','s':'#e3b9a8','E':'#ece6ff','e':'#8e7cc0','R':'#d0102a','M':'#c0607a',
     'H':'#eee6d2','h':'#b8a882','B':'#f4efe2','b':'#bdb294'}
salvar('kaguya_evo',build(),PAL)
