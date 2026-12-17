import sys
from lib import *
# DIAVOLO — cabelo rosa longo com manchas verde-escuras, olhos verde-claros, camisa de rede/teia sobre peito nu, calça roxa escura
# com padrões, pele clara. Pose: braço à frente em garra, ombros largos, ar ameaçador.
# ASCENDIDO: King Crimson atrás — volumoso, vermelho com rede branca em losango, Epitaph (rosto pequeno) na testa, dentes à mostra, mão em lança perfurando; fragmentos de tempo apagado.
evo=len(sys.argv)>1
def corpo(t,dx=0):
    t.parte({**poly([(15+dx,30),(21+dx,30),(20+dx,40),(14+dx,40)],'V','v','U'),**poly([(23+dx,30),(29+dx,30),(30+dx,40),(24+dx,40)],'V','v','U')})
    t.parte({**ret(13+dx,40,20+dx,42,'X','x'),**ret(24+dx,40,31+dx,42,'X','x')})
    tr=poly([(13+dx,17),(31+dx,17),(30+dx,31),(14+dx,31)],'S','s')
    for (x,y) in list(tr):
        if 18<=y<=28 and ((x+y)%4==0 or (x-y)%4==0): tr[(x,y)]='N'
    tr.update(ret(14+dx,29,30+dx,30,'V','v'))
    t.parte(tr)
    t.parte({**linha([(14+dx,19),(11+dx,25),(13+dx,29)],3.6,'S','s'),**el(13+dx,29.5,1.7,1.7,'S','s')})
    t.parte({**linha([(30+dx,19),(36+dx,21),(41+dx,18)],3.6,'S','s'),**el(42.5+dx,17.5,2,2,'S','s')})
    t.parte(tira({},[(44+dx,15),(45+dx,16),(44+dx,19),(45+dx,19)],'s'),contorno=False)
    cab=massa([el(22+dx,9,8,7,'H'),poly([(13+dx,8),(31+dx,8),(32+dx,20),(29+dx,17),(15+dx,17),(12+dx,20)],'H')],'H','h','I')
    for p in [(13+dx,14),(13+dx,18),(31+dx,13),(31+dx,18),(18+dx,4),(26+dx,3)]: cab[p]='G'
    cab.update(ret(16+dx,9,27+dx,16,'S','s'))
    tira(cab,[(17+dx,10),(18+dx,10),(25+dx,10),(26+dx,10)],'K')
    olhos(cab,[(18+dx,11),(24+dx,11)],'E','W',2,2)
    cab.update({(21+dx,15):'s',(22+dx,15):'s'})
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,48,oy=6); corpo(t); return t
    t=Tela(60,62,oy=5)
    # KING CRIMSON — volumoso, vermelho com rede branca em losango, Epitaph na testa, braço em lança
    t.parte(linha([(9,21),(4,29),(7,35)],5,'R','r','Q')); t.parte(el(7,37,3.2,2.8,'R','r','Q'))
    tr=massa([el(14,22,6.5,4.4,'R'),el(26,22,6.5,4.4,'R'),poly([(10,24),(30,24),(26,38),(14,38)],'R')],'R','r','Q')
    for (x,y) in list(tr):
        if (x+y)%6==0 or (x-y)%6==0:
            if tr[(x,y)]=='R': tr[(x,y)]='W'
    tira(tr,[(20,19),(20,20),(20,21),(20,22)],'r')
    t.parte(tr)
    for cx in (8,32): t.parte(el(cx,19,4.6,3.8,'R','r','Q'))
    sh=massa([el(20,10,6,6.4,'R'),ret(15,12,25,16,'R')],'R','r','Q')
    tira(sh,[(16,9),(17,10),(18,10),(22,10),(23,10),(24,9)],'K'); tira(sh,[(17,11),(18,11),(22,11),(23,11)],'E')
    tira(sh,[(17,14),(18,14),(19,14),(20,14),(21,14),(22,14),(23,14)],'W'); tira(sh,[(18,15),(20,15),(22,15)],'K')
    t.parte(sh)
    ep=el(20,4,3,2.6,'R','r','Q'); tira(ep,[(19,4),(21,4)],'E'); tira(ep,[(20,5)],'K'); t.parte(ep)
    # braço da frente: golpe perfurante (mão em lança)
    t.parte(linha([(32,21),(42,17),(50,15)],5,'R','r','Q')); t.parte(ret(43,15,45,19,'W'))
    t.parte(poly([(50,12),(57,15),(50,18)],'R','r','Q'))
    for (x,y) in [(4,8),(50,4),(56,24),(2,44),(57,34),(40,6)]: t.parte(ret(x,y,x+2,y+1,'F'),contorno=False)
    j=Tela(60,62,oy=19,ox=10); corpo(j); return sobrepor(t,j)
PAL={'K':'#1a0c12',**SK,'H':'#f070a8','h':'#b03a70','I':'#ffb0d0','G':'#3a6a2a','N':'#2a1a1a','V':'#4a2a5a','v':'#2a1438','U':'#6a4a80',
     'X':'#1e1424','x':'#0e0a14','E':'#4ad070','W':'#ffffff','R':'#c0283a','r':'#7a1020','Q':'#e85a6a','F':'#ff3a5a'}
salvar('diavolo_evo' if evo else 'diavolo',build(),PAL)
