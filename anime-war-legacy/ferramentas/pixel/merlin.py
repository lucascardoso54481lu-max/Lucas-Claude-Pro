import sys,math
from lib import *
# MERLIN — cabelo preto liso e longo até a cintura com franja reta, olhos roxos semicerrados (ar de quem sabe demais), roupa preta colada
# com detalhes roxos e ombros de fora, botas altas; a orbe Aldan (esfera azul com anel laranja) flutuando ao lado da mão.
# ASCENDIDO: Infinity — círculos mágicos roxos em volta, olhos brilhando, cubos de luz orbitando e a Aldan maior.
# Desenho próprio: silhueta fina e alta, o cabelo preto emoldura o corpo dos dois lados até as coxas.
evo=len(sys.argv)>1
def corpo(t,g):
    t.parte(massa([poly([(12,8),(32,8),(34,34),(10,34)],'H')],'H','h','M'))           # cabelo de trás (até a cintura)
    t.parte({**poly([(17,32),(21,32),(21,40),(17,40)],'B','b'),**poly([(24,32),(28,32),(28,40),(24,40)],'B','b')})
    t.parte({**ret(16,38,21,42,'V','v','Q'),**ret(24,38,29,42,'V','v','Q')})
    tr=poly([(16,19),(29,19),(30,33),(15,33)],'B','b','R')
    tr.update(ret(16,19,29,20,'S','s')); tr.update(ret(21,21,24,22,'S','s')); tr.update(ret(15,27,30,28,'V','v'))
    tr.update({(22,24):'R',(23,25):'R'})
    t.parte(tr)
    t.parte(linha([(16,21),(13,27),(15,31)],2.8,'S','s'))
    t.parte(linha([(29,21),(34,25),(37,23)],2.8,'S','s'))
    orb=(41,19) if not g else (42,16); r=3.2 if not g else 4.2
    t.parte(el(orb[0],orb[1],r,r,'A','a','I'))
    t.parte(linha([(orb[0]-r-1.5,orb[1]+1),(orb[0]+r+1.5,orb[1]-1)],1,'O','o'),contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),ret(13,7,15,20,'H'),ret(29,7,31,20,'H'),ret(14,7,30,10,'H')],'H','h','M'))
    tira(cab,[(18,13),(19,13),(25,13),(26,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E' if not g else 'I','W' if not g else 'A',2,1)
    tira(cab,[(22,17),(23,17)],'r')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,46,oy=4); corpo(t,False); return t
    t=Tela(60,58,oy=10,ox=5); fx=Tela(60,58,oy=10,ox=5)
    pts=set()
    for a in range(120):
        x=22+math.cos(a/120*6.283)*21; y=39+math.sin(a/120*6.283)*5; pts.add((round(x),round(y)))
    fx.parte({p:'R' for p in pts},contorno=False)
    for a in range(6):
        x=22+math.cos(a*1.047)*21; y=39+math.sin(a*1.047)*5; fx.parte({(round(x),round(y)):'I'},contorno=False)
    corpo(t,True)
    for (x,y) in [(4,6),(38,-4),(2,26),(10,-6)]:
        t.parte(ret(x,y,x+2,y+2,'R','r','I'))
    return sobrepor(fx,t)
PAL={'K':'#0c0814',**SK,'H':'#1e1a2a','h':'#0e0c16','M':'#4a4266','B':'#2a2236','b':'#16121e','R':'#b07cff','r':'#6a3ab0','V':'#6a3a9a','v':'#3e1e60',
     'Q':'#8a5ac0','E':'#9a5ad8','W':'#ffffff','A':'#4dc0ff','a':'#1a6ab0','I':'#e8f8ff','O':'#ff9a1a','o':'#c05a0a'}
salvar('merlin_evo' if evo else 'merlin',build(),PAL)
