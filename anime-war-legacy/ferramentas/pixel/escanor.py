import sys
from lib import *
# ESCANOR (dia) — gigante musculoso, cabelo castanho penteado pra trás, bigodão, sobrancelha grossa e olhar arrogante; camisa branca aberta
# no peito, calça roxa-escura com cinto dourado; o machado divino Rhitta (lâmina laranja-dourada enorme) apoiado no ombro.
# ASCENDIDO: The One — pele e cabelo dourados brilhando, um sol atrás dele, Rhitta em chamas, raios de luz.
# Desenho próprio: ombros largos (corpo bem mais largo que o padrão), cabeça proporcionalmente menor, peito à mostra.
evo=len(sys.argv)>1
def corpo(t,g):
    S0,s0=('S','s') if not g else ('U','u')
    # Rhitta: cabo atrás, lâmina grande sobre o ombro direito
    t.parte(linha([(12,40),(36,2)],2.4,'X','x'))
    t.parte(poly([(30,3),(35,-3),(43,-5),(48,1),(47,9),(41,14),(38,9),(33,7)],'A','a','I'))
    t.parte({**ret(35,4,38,6,'a')})
    t.parte({**poly([(15,33),(22,33),(21,39),(15,39)],'P','p'),**poly([(24,33),(31,33),(32,39),(25,39)],'P','p')})
    t.parte({**ret(13,39,22,43,'O','o'),**ret(24,39,33,43,'O','o')})
    tr=poly([(11,19),(35,19),(33,33),(13,33)],'W','w','L')
    tr.update(poly([(19,19),(27,19),(25,26),(21,26)],S0,s0)); tr.update({(22,24):s0,(24,24):s0,(23,22):s0})
    tr.update(ret(13,31,33,33,'Y','y')); tr.update(ret(21,31,25,33,'G','y'))
    t.parte(tr)
    t.parte(linha([(12,21),(8,27),(10,32)],4.6,'W','w')); t.parte(el(10,33,2.6,2.2,S0,s0))
    t.parte(linha([(34,21),(37,17),(36,12)],4.6,'W','w')); t.parte(el(35.5,11,2.6,2.4,S0,s0))
    H0,h0,M0=('H','h','M') if not g else ('N','n','m')
    cab=el(23,10,7,6.5,S0,s0); cab.update(ret(17,10,29,16,S0,s0))
    cab.update(massa([el(23,5,8,4,'H'),poly([(15,6),(16,0),(23,-2),(31,0),(31,6),(28,4),(18,4)],'H'),poly([(15,6),(14,11),(17,9)],'H'),poly([(31,6),(32,11),(29,9)],'H')],H0,h0,M0))
    tira(cab,[(18,10),(19,10),(20,10),(21,10),(25,10),(26,10),(27,10),(28,10)],'K')
    olhos(cab,[(19,11),(26,11)],'E' if not g else 'J','W',2,2)
    cab.update(massa([poly([(17,15),(23,13),(29,15),(27,16),(23,15),(19,16)],H0)],h0,'K'))   # bigode
    tira(cab,[(22,17),(23,17),(24,17)],s0)
    t.parte(cab)
def build():
    if not evo:
        t=Tela(52,48,oy=5); corpo(t,False); return t
    t=Tela(60,58,oy=10,ox=4)
    sol=Tela(60,58,oy=10,ox=4)
    sol.parte(el(23,8,15,15,'J','I'),contorno=False); sol.parte(el(23,8,11,11,'I','J'),contorno=False)
    for a in range(12):
        import math
        x0,y0=23+math.cos(a*0.5236)*17,8+math.sin(a*0.5236)*17; x1,y1=23+math.cos(a*0.5236)*22,8+math.sin(a*0.5236)*22
        sol.parte(linha([(x0,y0),(x1,y1)],1.6,'J'),contorno=False)
    corpo(t,True)
    for x,y in [(46,-2),(48,4),(42,-6),(50,10)]: t.parte({(x,y):'F',(x,y+1):'f'},contorno=False)
    return sobrepor(sol,t)
PAL={'K':'#1a1008',**SK,'U':'#ffe08a','u':'#e0a830','H':'#7a5030','h':'#4a2e18','M':'#a8784a','W':'#f6f4ee','w':'#bdb8aa','L':'#ffffff',
     'P':'#4a3a6a','p':'#2c2244','O':'#3a2a1e','o':'#1e140e','Y':'#d4a020','y':'#8a6410','G':'#ffe07a','E':'#3a2a1a','N':'#ffc830','n':'#d08a10','m':'#fff3b0','J':'#ffb300','I':'#fff3b0',
     'A':'#ff9a1a','a':'#c0560a','X':'#7a3a1a','x':'#4a200c','F':'#ff6d00','f':'#ffd54f'}
salvar('escanor_evo' if evo else 'escanor',build(),PAL)
