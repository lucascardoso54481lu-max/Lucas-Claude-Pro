import sys
from lib import *
# KIRA — cabelo loiro ondulado repartido de lado caindo na testa, olhos lilás frios, terno lilás/roxo-claro, camisa verde listrada,
# gravata roxa com caveira. Pose: mão erguida pronta pra apertar o botão (Killer Queen), outra no bolso.
# ASCENDIDO (Bites the Dust): Killer Queen atrás — rosa esguia, orelhas de gato, olhos fendidos, ombreiras e cinto de caveiras douradas, polegar no detonador; faíscas de explosão.
evo=len(sys.argv)>1
def corpo(t,dx=0):
    t.parte({**poly([(15+dx,30),(21+dx,30),(20+dx,40),(14+dx,40)],'V','v','U'),**poly([(23+dx,30),(29+dx,30),(30+dx,40),(24+dx,40)],'V','v','U')})
    t.parte({**ret(13+dx,40,20+dx,42,'X','x'),**ret(24+dx,40,31+dx,42,'X','x')})
    tr=poly([(14+dx,17),(30+dx,17),(31+dx,31),(13+dx,31)],'V','v','U')
    tr.update(poly([(19+dx,17),(25+dx,17),(23+dx,26),(21+dx,26)],'G','g'))
    tr.update({(19+dx,19):'g',(24+dx,19):'g',(20+dx,22):'g',(23+dx,22):'g'})
    tr.update(ret(21+dx,18,22+dx,26,'P','p')); tr.update({(21+dx,23):'W',(22+dx,23):'W'})
    t.parte(tr)
    t.parte({**linha([(14+dx,19),(12+dx,25),(14+dx,29)],3.4,'V','v','U')})
    t.parte({**linha([(30+dx,19),(35+dx,18),(37+dx,12)],3.4,'V','v','U'),**el(37+dx,11,2,2,'S','s'),**ret(37+dx,7,37+dx,9,'S','s')})
    cab=massa([el(22+dx,9,8,7,'H')],'H','h','I')
    cab.update(ret(15+dx,9,28+dx,16,'S','s'))
    cab.update(massa([poly([(13+dx,12),(14+dx,4),(22+dx,1),(30+dx,4),(30+dx,11),(26+dx,7),(22+dx,8),(18+dx,11),(16+dx,8)],'H')],'H','h','I'))
    tira(cab,[(17+dx,11),(18+dx,10),(25+dx,10),(26+dx,10)],'K')
    olhos(cab,[(18+dx,12),(24+dx,12)],'E','W',2,2)
    cab.update({(21+dx,15):'s',(22+dx,15):'s'})
    t.parte(cab)
def build():
    if not evo:
        t=Tela(48,48,oy=6); corpo(t); return t
    t=Tela(58,62,oy=5)
    # KILLER QUEEN — rosa esguia, orelhas de gato, cinto de caveiras, mão erguida apertando o "botão"
    t.parte(linha([(10,21),(5,28),(7,34)],3.6,'Q','q','R')); t.parte(el(7,36,2.4,2.2,'Q','q','R'))
    tr=massa([el(15,22,5,3.6,'Q'),el(25,22,5,3.6,'Q'),poly([(12,24),(28,24),(25,38),(15,38)],'Q')],'Q','q','R')
    tira(tr,[(20,20),(20,21),(20,22),(20,23),(17,28),(18,28),(22,28),(23,28)],'q')
    tr.update(ret(13,32,27,34,'B','b'))
    for x in (14,18,22,26): tr.update({(x,33):'C',(x+1,33):'C',(x,32):'C'})
    t.parte(tr)
    # ombreiras com caveira
    for cx in (10,30):
        o=el(cx,19,3.6,3.2,'Q','q','R'); o.update({(cx-1,19):'C',(cx,19):'C',(cx+1,19):'C',(cx,20):'c'}); t.parte(o)
    sh=massa([el(20,10,5.5,6,'Q'),poly([(14,7),(13,-1),(18,4)],'Q'),poly([(26,7),(27,-1),(22,4)],'Q')],'Q','q','R')
    tira(sh,[(16,9),(17,10),(18,10),(22,10),(23,10),(24,9)],'K')
    tira(sh,[(17,11),(23,11)],'E')
    tira(sh,[(19,14),(20,14),(21,14)],'q'); tira(sh,[(18,5),(19,6),(21,6),(22,5)],'q')
    t.parte(sh)
    # braço erguido com o polegar no "detonador"
    t.parte(linha([(30,21),(38,17),(41,10)],3.6,'Q','q','R')); t.parte(el(41,8,2.6,2.4,'Q','q','R'))
    t.parte(linha([(42,7),(43,4)],1,'Q','q'))
    for (x,y) in [(4,8),(52,6),(54,20),(3,42),(48,1)]: t.parte({**el(x,y,1.8,1.8,'F'),(x,y):'L'},contorno=False)
    j=Tela(58,62,oy=19,ox=10); corpo(j); return sobrepor(t,j)
PAL={'K':'#160e1a',**SK,'H':'#f0d060','h':'#b8901a','I':'#fff2a8','V':'#a08ad8','v':'#6a52a0','U':'#c8b8f0','G':'#5ac070','g':'#2a7040',
     'P':'#5a2a80','p':'#3a1050','X':'#2a1e3a','x':'#140c1e','E':'#8a6ad0','W':'#ffffff',
     'Q':'#f0a8d8','q':'#b06098','R':'#ffd8f0','B':'#2a1a2a','b':'#140c14','C':'#ffd23a','c':'#a07010','F':'#ffb030','L':'#ffffff'}
salvar('kira_evo' if evo else 'kira',build(),PAL)
