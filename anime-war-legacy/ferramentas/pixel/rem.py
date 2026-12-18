import sys
from lib import *
# REM — cabelo azul curto com franja cobrindo o olho direito e presilha de flor, olhos azuis, tiara de empregada branca; uniforme
# de empregada preto com avental e babados brancos, laço no peito, meias brancas. Pose: girando a MORNINGSTAR (bola de espinhos na corrente).
# Silhueta: corpo pequeno com saia rodada; a corrente sai da mão direita até a bola cinza de espinhos do lado. ASCENDIDA: ONI — chifre
# branco brilhante na testa, olhos acesos e aura azul subindo (forma própria, cabelo arrepiado pela fúria).
evo=len(sys.argv)>1
def corpo(t,g):
    t.parte({**poly([(17,33),(20,33),(20,39),(17,39)],'W','w'),**poly([(24,33),(27,33),(27,39),(24,39)],'W','w')})
    t.parte({**ret(16,39,20,42,'B','b'),**ret(24,39,28,42,'B','b')})
    sa=poly([(16,25),(28,25),(32,34),(12,34)],'B','b','Q'); sa.update(ret(12,33,32,34,'W','w')); sa.update(poly([(18,25),(26,25),(27,32),(17,32)],'W','w'))
    t.parte(sa)
    tr=poly([(16,18),(28,18),(28,26),(16,26)],'B','b','Q'); tr.update(ret(19,19,25,25,'W','w')); tr.update({(21,19):'C',(22,19):'C',(23,19):'C',(22,20):'c'})
    t.parte(tr)
    t.parte(linha([(16,20),(13,24),(15,27)],2.8,'B','b')); t.parte(el(15,27.5,1.7,1.5,'S','s'))
    t.parte(linha([(28,20),(32,22),(34,21)],2.8,'B','b')); t.parte(el(35,21,1.8,1.6,'S','s'))
    t.parte(linha([(36,21),(40,24),(41,29)],0.8,'G'),contorno=False)
    bola=el(42,32,4,4,'G','g','L')
    for x,y in [(42,26),(37,32),(47,32),(42,37),(38,28),(46,28),(38,36),(46,36)]: bola[(x,y)]='g'
    t.parte(bola)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9.5,5,'H'),poly([(13,8),(12,18),(16,15)],'H'),poly([(31,8),(32,18),(28,15)],'H'),
                      poly([(15,8),(29,8),(29,16),(27,16),(26,11),(24,13),(22,10),(19,12),(16,11)],'H')],'H','h','M'))
    cab.update(ret(16,3,28,4,'W','w')); cab.update({(17,2):'W',(20,2):'W',(23,2):'W',(26,2):'W'})
    cab.update({(15,6):'C',(15,7):'c'})
    if g:
        cab.update(poly([(21,4),(22,-4),(24,4)],'I','i'))
        olhos(cab,[(18,14)],'O','W',2,2)
    else:
        olhos(cab,[(18,14)],'E','W',2,3)
    tira(cab,[(17,13),(18,13),(19,13)],'K'); tira(cab,[(21,17),(22,17)],'r')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(52,48,oy=4); corpo(t,False); return t
    t=Tela(56,54,oy=9,ox=2); fx=Tela(56,54,oy=9,ox=2)
    for pts in [[(10,42),(6,30),(10,18)],[(34,42),(39,30),(35,16)]]: fx.parte(linha(pts,2.2,'O','o'),contorno=False)
    corpo(t,True)
    return sobrepor(fx,t)
PAL={'K':'#12121c',**SK,'H':'#5aa6f0','h':'#2a64b0','M':'#a6d4ff','B':'#22222e','b':'#101018','Q':'#3a3a4c','W':'#f6f6f8','w':'#b4b4c4',
     'C':'#ff8ab0','c':'#c04a74','G':'#9aa6b0','g':'#4a545e','L':'#dce4ea','E':'#3a7ae0','r':'#e88a9a','I':'#ffffff','i':'#b3e5fc','O':'#80d8ff','o':'#1e88e5'}
salvar('rem_evo' if evo else 'rem',build(),PAL)
