import sys
from lib import *
# HAWK — o porco falante: corpo redondo rosa, focinho grande com duas narinas, orelhas pontudas caídas, olhos pequenos pretos,
# rabinho enrolado e uma marca vermelha na lateral. Patinhas curtas com casco escuro. Farm: moedas saindo (a hora dos restos!).
# Desenho próprio: visto de frente meio de lado (focinho à direita), bem gordinho e baixo, sem roupa nenhuma.
def build():
    t=Tela(48,42,oy=8)
    for x in (13,19,26,32): t.parte({**ret(x,26,x+3,31,'P','p'),**ret(x,31,x+3,32,'O','o')})
    t.parte(el(22,18,14,10,'P','p','L'))
    t.parte({(10,22):'r',(11,22):'r',(10,23):'r',(11,23):'r'},contorno=False)
    t.parte(linha([(8,16),(5,14),(6,11),(8,12)],1.2,'P','p'))
    t.parte(el(35,19,6,5,'P','p','L'))
    t.parte(el(39,20,3.4,3.6,'N','n','L'))
    t.parte({(38,19):'K',(38,20):'K',(40,19):'K',(40,20):'K'},contorno=False)
    t.parte({**poly([(27,10),(30,4),(33,10)],'P','p'),**poly([(32,11),(37,6),(37,13)],'P','p')})
    t.parte({(31,15):'K',(31,16):'K',(35,15):'K',(35,16):'K',(31,14):'W'},contorno=False)
    t.parte({(33,24):'n',(34,24):'n',(35,24):'n'},contorno=False)
    for x,y in [(14,4),(19,1),(25,3)]: t.parte(el(x,y,1.8,1.8,'Y','y'))
    return t
PAL={'K':'#1a0e10','P':'#f4a8b8','p':'#c46a82','L':'#ffd0dc','N':'#f08aa2','n':'#b04a64','O':'#3a2a2a','o':'#1e1414','r':'#e03a4a','W':'#ffffff','Y':'#ffd54f','y':'#c8a020'}
salvar('hawk',build(),PAL)
