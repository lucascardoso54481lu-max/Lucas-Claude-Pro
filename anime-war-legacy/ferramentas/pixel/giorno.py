import sys
from lib import *
# GIORNO — cabelo dourado com 3 cachos redondos na testa e trança atrás, terno rosa-magenta justo com recorte de coração no peito,
# broches de joaninha, olhos verde-azulados, expressão calma. Pose: mão aberta à frente (Gold Experience), outra no peito.
# ASCENDIDO (Requiem): Gold Experience Requiem atrás — stand esguio bege-dourado de braços abertos, manchas laranja, joaninhas nos ombros, flecha-besouro na testa, auréola de luz.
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
    # GOLD EXPERIENCE REQUIEM — corpo esguio bege-dourado, braços abertos como divindade; auréola de luz
    t.parte(massa([el(20,20,17,17,'A')],'A','a'),contorno=False)
    t.parte({**linha([(10,21),(4,18),(1,11)],3.6,'T','t','U'),**el(1,9,2.2,2,'T','t','U')})
    t.parte({**linha([(30,21),(38,18),(43,12)],3.6,'T','t','U'),**el(44,10,2.2,2,'T','t','U')})
    tr=massa([el(15,22,4.6,3.6,'T'),el(25,22,4.6,3.6,'T'),poly([(12,24),(28,24),(24,38),(16,38)],'T')],'T','t','U')
    for (x,y) in [(14,27),(25,27),(20,31),(17,34),(23,34)]: tr.update({(x,y):'O',(x+1,y):'O',(x,y+1):'o',(x+1,y+1):'O'})
    tira(tr,[(20,20),(20,21),(20,22),(20,23)],'t')
    t.parte(tr)
    # joaninhas nos ombros
    for cx in (10,30):
        o=el(cx,19,3.4,3,'T','t','U'); o.update({(cx,18):'P',(cx+1,18):'P',(cx,19):'p',(cx+1,19):'P'}); t.parte(o)
    # cabeça alongada com "capacete" e a flecha (besouro) na testa
    sh=massa([el(20,10,5,6.4,'T'),poly([(15,6),(20,0),(25,6)],'T')],'T','t','U')
    tira(sh,[(17,10),(18,10),(22,10),(23,10)],'W'); tira(sh,[(17,11),(23,11)],'t')
    tira(sh,[(19,14),(20,14),(21,14)],'t')
    for k,(x,y) in enumerate([(16,7),(17,8),(23,8),(24,7),(16,13),(24,13)]): sh[(x,y)]='O'
    t.parte(sh)
    t.parte({**linha([(20,4),(20,-2)],1.4,'Y','y'),**poly([(17,-2),(23,-2),(20,-6)],'Y','y'),**el(20,3,1.6,1.4,'P','p')})
    for (x,y) in [(4,30),(56,8),(50,2),(2,44),(57,28),(34,2)]: t.parte({(x,y):'L',(x+1,y):'Y',(x,y+1):'Y'},contorno=False)
    j=Tela(60,62,oy=19,ox=10); corpo(j); return sobrepor(t,j)
PAL={'K':'#1a0c14',**SK,'H':'#ffd23a','h':'#c08a10','I':'#fff090','M':'#d0408a','m':'#8a1e58','N':'#f070b0','X':'#3a1a2a','x':'#1e0c16',
     'L':'#e83030','l':'#1a1a1a','Y':'#ffcc33','y':'#a07010','E':'#30a8a0','W':'#ffffff',
     'T':'#e8d4a0','t':'#a88a50','U':'#fff6d0','O':'#ff8a30','o':'#b05010','P':'#e070a0','p':'#a03060'}
PAL.update({'A':'#fff4c8','a':'#f4e0a0'})
salvar('giorno_evo' if evo else 'giorno',build(),PAL)
