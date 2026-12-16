import sys
from lib import *
# GIORNO — cabelo dourado com 3 cachos redondos na testa e trança atrás, terno rosa-magenta justo com recorte de coração no peito,
# broches de joaninha, olhos verde-azulados, expressão calma. Pose: mão aberta à frente (Gold Experience), outra no peito.
# ASCENDIDO (Requiem): Gold Experience Requiem atrás — stand bege-dourado com manchas laranja, flecha na testa, olhar vazio; brilho dourado.
evo=len(sys.argv)>1
def corpo(t,dx=0):
    t.parte({**poly([(15+dx,30),(21+dx,30),(20+dx,40),(14+dx,40)],'M','m','N'),**poly([(23+dx,30),(29+dx,30),(30+dx,40),(24+dx,40)],'M','m','N')})
    t.parte({**ret(13+dx,40,20+dx,42,'X','x'),**ret(24+dx,40,31+dx,42,'X','x')})
    tr=poly([(14+dx,17),(30+dx,17),(31+dx,31),(13+dx,31)],'M','m','N')
    tr.update(poly([(19+dx,18),(25+dx,18),(24+dx,22),(22+dx,24),(20+dx,22)],'S','s'))
    tr.update({(16+dx,20):'L',(17+dx,20):'l',(28+dx,20):'L',(27+dx,20):'l'}); tr.update(ret(21+dx,25,23+dx,30,'Y','y'))
    t.parte(tr)
    t.parte({**linha([(14+dx,19),(12+dx,24),(18+dx,24)],3.4,'M','m','N'),**el(18.5+dx,23.5,1.7,1.6,'S','s')})
    t.parte({**linha([(30+dx,19),(36+dx,22),(41+dx,19)],3.4,'M','m','N'),**el(42.5+dx,18.5,2,2,'S','s')})
    cab=massa([el(22+dx,9,8,7,'H')],'H','h','I')
    cab.update(massa([linha([(29+dx,10),(32+dx,16),(31+dx,22)],2.6,'H')],'H','h','I'))
    cab.update(ret(15+dx,9,28+dx,16,'S','s'))
    tira(cab,[(17+dx,10),(18+dx,10),(25+dx,10),(26+dx,10)],'K')
    olhos(cab,[(18+dx,11),(24+dx,11)],'E','W',2,2)
    cab.update({(21+dx,15):'s',(22+dx,15):'s'})
    t.parte(cab); cab={}
    for cx in (17,22,27): cab.update(massa([el(cx+dx,6.5,2.5,2.5,'H')],'H','h','I')); cab[(cx+dx,6)]='h'; cab[(cx+dx,7)]='h'
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,48,oy=6); corpo(t); return t
    t=Tela(60,62,oy=5)
    t.parte(massa([el(18,22,10,7,'T'),poly([(10,24),(26,24),(23,42),(13,42)],'T')],'T','t','U'))
    for (x,y) in [(13,21),(23,21),(15,30),(21,34),(18,27)]: t.parte(el(x,y,1.6,1.6,'O','o'),contorno=False)
    t.parte(poly([(15,26),(21,26),(18,31)],'P','p'),contorno=False)
    sh=massa([el(18,8,6,7,'T')],'T','t','U'); sh.update({(15,8):'W',(16,8):'W',(20,8):'W',(21,8):'W'}); sh.update(ret(17,11,19,12,'O','o'))
    t.parte(sh)
    t.parte({**linha([(18,2),(18,-3)],1.2,'Y','y'),**poly([(16,-3),(20,-3),(18,-6)],'Y','y')})
    t.parte({**linha([(9,20),(4,28),(6,34)],3.6,'T','t','U'),**linha([(27,20),(36,16)],3.6,'T','t','U')})
    for (x,y) in [(4,12),(56,10),(52,4),(2,40),(58,30)]: t.parte({(x,y):'L',(x+1,y):'Y',(x,y+1):'Y'},contorno=False)
    j=Tela(60,62,oy=19,ox=10); corpo(j); return sobrepor(t,j)
PAL={'K':'#1a0c14',**SK,'H':'#ffd23a','h':'#c08a10','I':'#fff090','M':'#d0408a','m':'#8a1e58','N':'#f070b0','X':'#3a1a2a','x':'#1e0c16',
     'L':'#e83030','l':'#1a1a1a','Y':'#ffcc33','y':'#a07010','E':'#30a8a0','W':'#ffffff',
     'T':'#e8d4a0','t':'#a88a50','U':'#fff6d0','O':'#ff8a30','o':'#b05010','P':'#e070a0','p':'#a03060'}
salvar('giorno_evo' if evo else 'giorno',build(),PAL)
