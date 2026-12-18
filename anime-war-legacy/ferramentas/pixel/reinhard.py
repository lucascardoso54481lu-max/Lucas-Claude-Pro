import sys
from lib import *
# REINHARD — cabelo VERMELHO curto e arrumado, olhos azuis brilhantes, uniforme branco da Guarda Real com detalhes azuis e dourados,
# capa branca curta; a espada do Dragão Reid na bainha com punho dourado. Pose: mão no punho da espada, postura firme e calma de herói.
# Silhueta: alto e reto, capa saindo atrás dos ombros, bainha atravessada na cintura. ASCENDIDO: espada desembainhada brilhando dourada
# e asas de fogo da Fênix atrás (proteção divina) — forma própria.
evo=len(sys.argv)>1
def corpo(t,g):
    t.parte(poly([(14,18),(31,18),(34,36),(11,36)],'C','c'))
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'W','w'),**poly([(24,31),(29,31),(29,38),(25,38)],'W','w')})
    t.parte({**ret(14,38,21,42,'B','b'),**ret(24,38,31,42,'B','b')})
    tr=poly([(15,18),(30,18),(30,31),(15,31)],'W','w','I'); tr.update(ret(21,18,23,31,'A','a')); tr.update(ret(15,28,30,29,'Y','y'))
    tr.update({(18,21):'Y',(27,21):'Y'})
    t.parte(tr)
    if not g:
        t.parte(linha([(8,32),(30,26)],1.6,'N','n')); t.parte(ret(29,24,30,28,'Y','y'))
        t.parte(linha([(15,20),(12,25),(14,29)],3,'W','w','I')); t.parte(el(14,29.5,1.8,1.6,'S','s'))
        t.parte(linha([(30,20),(32,24),(30,27)],3,'W','w','I')); t.parte(el(30,27,1.7,1.5,'S','s'))
    else:
        t.parte(linha([(15,20),(12,25),(14,29)],3,'W','w','I')); t.parte(el(14,29.5,1.8,1.6,'S','s'))
        t.parte(linha([(30,20),(35,22),(37,21)],3,'W','w','I')); t.parte(el(38,21,1.8,1.6,'S','s'))
        t.parte(linha([(39,20),(47,0)],2.2,'L','l')); t.parte(ret(36,20,41,21,'Y','y'))
    cab=el(22,11,7.5,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9,4.5,'H'),poly([(14,8),(13,13),(17,10)],'H'),poly([(30,8),(31,13),(27,10)],'H'),
                      poly([(15,9),(29,9),(29,11),(26,10),(23,12),(21,10),(18,12),(15,11)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(25,13),(26,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(21,17),(22,17)],'s')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,48,oy=5); corpo(t,False); return t
    t=Tela(60,56,oy=10,ox=5); fx=Tela(60,56,oy=10,ox=5)
    for l in (-1,1):
        cx=22; asa=[(cx+l*6,20),(cx+l*24,2),(cx+l*20,12),(cx+l*27,14),(cx+l*19,22),(cx+l*23,28),(cx+l*10,28)]
        fx.parte(poly(asa,'F','f'),contorno=False)
        fx.parte(poly([(cx+l*8,20),(cx+l*18,10),(cx+l*16,22)],'G'),contorno=False)
    corpo(t,True)
    return sobrepor(fx,t)
PAL={'K':'#121018',**SK,'H':'#e0303a','h':'#9a1018','M':'#ff7a6a','W':'#f6f6fa','w':'#b4b8c8','I':'#ffffff','C':'#eceef4','c':'#a8aec0',
     'A':'#2a4aa8','a':'#16286a','Y':'#e8c040','y':'#a8801a','B':'#3a3a48','b':'#1c1c26','N':'#4a3a2a','n':'#2a1e14','E':'#3aa0f0',
     'L':'#fff3b0','l':'#ffca28','F':'#ff8a3d','f':'#c84a10','G':'#ffd54f'}
salvar('reinhard_evo' if evo else 'reinhard',build(),PAL)
