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
    if not g:
        tr=poly([(11,19),(35,19),(33,33),(13,33)],'W','w','L')
        tr.update(poly([(19,19),(27,19),(25,26),(21,26)],S0,s0)); tr.update({(22,24):s0,(24,24):s0,(23,22):s0})
        tr.update(ret(13,31,33,33,'Y','y')); tr.update(ret(21,31,25,33,'G','y'))
        t.parte(tr)
        t.parte(linha([(12,21),(8,27),(10,32)],4.6,'W','w')); t.parte(el(10,33,2.6,2.2,S0,s0))
        t.parte(linha([(34,21),(37,17),(36,12)],4.6,'W','w')); t.parte(el(35.5,11,2.6,2.4,S0,s0))
    else:
        # THE ONE: sem camisa, peitoral e braços enormes (só a capa branca nas costas)
        t.parte(poly([(6,18),(40,18),(38,36),(8,36)],'W','w','L'))
        tr=poly([(9,18),(37,18),(34,33),(12,33)],S0,s0,'m')
        for x in range(14,33): tr[(x,24)]=s0                       # linha do peitoral
        tr.update({(23,19):s0,(23,20):s0,(23,21):s0,(23,22):s0,(23,23):s0})
        for y in (27,30): tr.update({(x,y):s0 for x in (19,20,26,27)})   # gomos da barriga
        tr.update({(23,26):s0,(23,28):s0,(23,30):s0})
        tr.update(ret(12,31,34,33,'Y','y')); tr.update(ret(21,31,25,33,'G','y'))
        t.parte(tr)
        t.parte(el(9,21,5,4.5,S0,s0)); t.parte(el(37,21,5,4.5,S0,s0))      # ombros
        t.parte(linha([(9,23),(5,29),(8,34)],6.4,S0,s0)); t.parte(el(8,35,3.2,2.8,S0,s0))
        t.parte(linha([(37,22),(41,17),(38,12)],6.4,S0,s0)); t.parte(el(37.5,11,3.2,3,S0,s0))
    H0,h0,M0=('H','h','M') if not g else ('N','n','m')
    cab=el(23,10,7,6.5,S0,s0); cab.update(ret(17,10,29,16,S0,s0))
    cab.update(massa([el(23,5,8,4,'H'),poly([(15,6),(16,0),(23,-2),(31,0),(31,6),(28,4),(18,4)],'H'),poly([(15,6),(14,11),(17,9)],'H'),poly([(31,6),(32,11),(29,9)],'H')],H0,h0,M0))
    tira(cab,[(18,10),(19,10),(20,10),(21,10),(25,10),(26,10),(27,10),(28,10)],'K')
    olhos(cab,[(19,11),(26,11)],'E' if not g else 'J','W',2,2)
    cab.update(massa([poly([(16,15),(23,13),(30,15),(28,17),(23,15),(18,17)],H0 if not g else 'Z')],h0 if not g else 'z','K'))   # bigode (escuro no The One pra aparecer)
    tira(cab,[(22,17),(23,17),(24,17)],s0)
    t.parte(cab)
def build():
    if not evo:
        t=Tela(52,48,oy=5); corpo(t,False); return t
    t=Tela(60,58,oy=10,ox=4)
    sol=Tela(60,58,oy=10,ox=4)
    import math
    for a in range(8):   # só um halo de raios atrás da cabeça (sem o disco do sol cobrindo tudo)
        an=a*0.785+0.39; x0,y0=23+math.cos(an)*13,8+math.sin(an)*13; x1,y1=23+math.cos(an)*18,8+math.sin(an)*18
        sol.parte(linha([(x0,y0),(x1,y1)],1.6,'J'),contorno=False)
    corpo(t,True)
    return sobrepor(sol,t)
PAL={'K':'#1a1008',**SK,'U':'#f7c890','u':'#cf8a50','H':'#7a5030','h':'#4a2e18','M':'#a8784a','W':'#f6f4ee','w':'#bdb8aa','L':'#ffffff',
     'P':'#4a3a6a','p':'#2c2244','O':'#3a2a1e','o':'#1e140e','Y':'#d4a020','y':'#8a6410','G':'#ffe07a','E':'#3a2a1a','N':'#ffc830','n':'#d08a10','m':'#fff3b0','J':'#ffb300','I':'#fff3b0',
     'A':'#ff9a1a','a':'#c0560a','X':'#7a3a1a','x':'#4a200c','F':'#ff6d00','f':'#ffd54f','Z':'#8a4a10','z':'#5a2a08'}
salvar('escanor_evo' if evo else 'escanor',build(),PAL)
