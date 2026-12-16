import sys
from lib import *
# DIAVOLO — cabelo rosa longo com manchas verde-escuras, olhos verde-claros, camisa de rede/teia sobre peito nu, calça roxa escura
# com padrões, pele clara. Pose: braço à frente em garra, ombros largos, ar ameaçador.
# ASCENDIDO: King Crimson atrás — stand vermelho com rede branca, rosto pequeno (Epitaph) na testa, olhos verdes; fragmentos de tempo apagado.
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
    st=massa([el(18,22,11,8,'R'),poly([(9,24),(27,24),(24,40),(12,40)],'R')],'R','r','Q')
    for i in range(6,32,4):
        for k in range(0,20): 
            p=(i+k//2,16+k); 
            if p in st: st[p]='W'
            p=(i+8-k//2,16+k)
            if p in st: st[p]='W'
    t.parte(st)
    sh=massa([el(18,9,6,7,'R')],'R','r','Q'); sh.update({(15,10):'E',(16,10):'E',(20,10):'E',(21,10):'E'})
    sh.update(massa([el(18,3,3,2.4,'R')],'R','r','Q')); sh.update({(17,3):'E',(19,3):'E'}); sh.update(ret(15,13,21,13,'W'))
    t.parte(sh)
    t.parte({**linha([(8,20),(3,28),(5,35)],4,'R','r','Q'),**linha([(28,20),(37,16)],4,'R','r','Q')})
    for (x,y) in [(4,8),(50,4),(56,14),(2,44),(57,34)]: t.parte(ret(x,y,x+2,y+1,'F'),contorno=False)
    j=Tela(60,62,oy=19,ox=10); corpo(j); return sobrepor(t,j)
PAL={'K':'#1a0c12',**SK,'H':'#f070a8','h':'#b03a70','I':'#ffb0d0','G':'#3a6a2a','N':'#2a1a1a','V':'#4a2a5a','v':'#2a1438','U':'#6a4a80',
     'X':'#1e1424','x':'#0e0a14','E':'#4ad070','W':'#ffffff','R':'#c0283a','r':'#7a1020','Q':'#e85a6a','F':'#ff3a5a'}
salvar('diavolo_evo' if evo else 'diavolo',build(),PAL)
