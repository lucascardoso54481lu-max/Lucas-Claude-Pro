import sys
from lib import *
# ZELDRIS — cabelo preto com topete espetado pra cima e franja em pontas, olhos verdes-escuros sérios; roupa vermelho-vinho colada com
# gola alta em labaredas, cinto dourado com fivela, botas vinho; espada reta com guarda dourada pra baixo ao lado. Pose firme, frio.
# ASCENDIDO: Ira do Rei Demônio — marca de demônio negra subindo pelo rosto, olhos negros, asas de trevas abertas e chamas escuras-vermelhas.
# Desenho próprio: silhueta reta e esguia, topete alto em 3 pontas, gola em chamas emoldurando o pescoço.
evo=len(sys.argv)>1
def corpo(t,g):
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'R','r'),**poly([(24,31),(29,31),(29,38),(25,38)],'R','r')})
    t.parte({**ret(14,38,21,42,'V','v'),**ret(24,38,31,42,'V','v')})
    tr=poly([(15,18),(30,18),(30,31),(15,31)],'R','r','Q')
    tr.update(ret(15,28,30,29,'Y','y')); tr.update(ret(21,27,24,30,'Y','y')); tr.update({(22,22):'r',(23,24):'r',(19,21):'r',(26,21):'r'})
    t.parte(tr)
    t.parte(massa([poly([(14,16),(12,12),(17,15),(18,11),(21,17)],'R'),poly([(31,16),(33,12),(28,15),(27,11),(24,17)],'R')],'R','r','Q'))
    t.parte(linha([(15,20),(12,26),(14,30)],3,'R','r','Q')); t.parte(el(14,30.5,1.8,1.6,'S','s'))
    t.parte(linha([(37,25),(39,44)],1.6,'B','b')); t.parte(ret(34,24,40,25,'Y','y'))
    t.parte(linha([(30,20),(34,23),(36,22)],3,'R','r','Q')); t.parte(el(37,22.5,1.8,1.6,'S','s'))
    cab=el(22,11,7.5,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9,4.5,'H'),poly([(16,5),(15,-6),(20,2)],'H'),poly([(19,3),(22,-9),(25,3)],'H'),poly([(24,2),(30,-6),(29,5)],'H'),
                      poly([(14,8),(13,14),(16,11)],'H'),poly([(30,8),(31,14),(28,11)],'H'),poly([(15,9),(17,13),(19,10),(21,13),(23,10),(25,13),(27,10),(29,12),(29,8)],'H')],'H','h','M'))
    if g:
        tira(cab,[(26,11),(27,12),(28,13),(27,14),(28,15),(29,16)],'D'); tira(cab,[(21,10),(22,10),(23,10),(22,11)],'D')
        olhos(cab,[(18,14),(25,14)],'D','F',2,2)
    else:
        tira(cab,[(17,13),(18,13),(19,13),(25,13),(26,13),(27,13)],'K')
        olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(21,17),(22,17)],'s')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,48,oy=10); corpo(t,False); return t
    t=Tela(62,58,oy=13,ox=6); fx=Tela(62,58,oy=13,ox=6)
    for lado in (-1,1):
        cx=22; asa=[(cx+lado*6,18),(cx+lado*26,0),(cx+lado*24,10),(cx+lado*28,14),(cx+lado*22,20),(cx+lado*25,26),(cx+lado*12,26)]
        fx.parte(poly(asa,'D','d'),contorno=False)
        for k in range(3): fx.parte(linha([(cx+lado*8,20),(cx+lado*(20+k*2),4+k*8)],0.8,'d'),contorno=False)
    for pts in [[(10,42),(6,34),(10,28)],[(34,42),(38,34),(35,28)]]: fx.parte(linha(pts,2.6,'d','F'),contorno=False)
    corpo(t,True)
    return sobrepor(fx,t)
PAL={'K':'#100608',**SK,'H':'#1a1a22','h':'#0a0a10','M':'#3e3e52','R':'#9a1a22','r':'#5a0a12','Q':'#d0404a','Y':'#e0b030','y':'#9a7010','V':'#6a1418','v':'#3a080c',
     'B':'#d8dce6','b':'#8a90a0','E':'#2a7a4a','W':'#ffffff','D':'#120810','d':'#3a0a16','F':'#ff3040'}
salvar('zeldris_evo' if evo else 'zeldris',build(),PAL)
