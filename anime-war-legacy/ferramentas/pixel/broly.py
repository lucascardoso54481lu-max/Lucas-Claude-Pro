from lib import *
import sys
# BROLY (Z) — enorme e musculoso, cabelo preto espetado, tiara dourada na testa, colar/coleira dourada, pulseiras douradas,
# calça branca larga, faixa vermelha, botas douradas. Peito nu. Pose: braços abertos para os lados, punhos fechados (poder bruto).
# ASCENDIDO: Lendário Super Saiyajin — cabelo verde-dourado enorme, olhos brancos sem pupila, corpo ainda maior, aura verde.
evo=len(sys.argv)>1
def build():
    t=Tela(50,50,oy=4)
    t.parte({**poly([(14,31),(24,31),(22,41),(11,41)],'C','c','D'),**poly([(26,31),(36,31),(39,41),(28,41)],'C','c','D')})
    t.parte({**ret(10,40,20,44,'Y','y'),**ret(28,40,39,44,'Y','y')})
    tr=poly([(13,18),(37,18),(34,31),(16,31)],'S','s','L'); tr.update(ret(15,29,35,31,'R','r'))
    tira(tr,[(25,21),(25,22),(25,23),(20,25),(21,25),(29,25),(30,25),(22,27),(28,27)],'s')
    t.parte(tr)
    t.parte({**ret(19,17,31,18,'Y','y')})
    t.parte({**linha([(14,19),(7,22),(4,27)],4.6,'S','s','L'),**ret(4,25,8,27,'Y','y'),**el(5,30,2.6,2.4,'S','s')})
    t.parte({**linha([(36,19),(43,22),(46,27)],4.6,'S','s','L'),**ret(42,25,46,27,'Y','y'),**el(45,30,2.6,2.4,'S','s')})
    if evo:
        cab=massa([poly(p,'H') for p in [[(12,12),(6,0),(17,6)],[(15,6),(14,-6),(22,3)],[(20,4),(25,-8),(29,4)],[(28,3),(36,-6),(34,6)],[(33,6),(44,0),(37,12)],[(14,12),(36,12),(36,4),(14,4)]]],'H','h','I')
    else:
        cab=massa([poly(p,'H') for p in [[(15,11),(11,4),(18,5)],[(17,5),(19,-2),(23,4)],[(22,4),(27,-3),(28,5)],[(27,5),(34,0),(32,8)],[(31,8),(37,8),(34,13)],[(16,12),(34,12),(34,4),(16,4)]]],'H','h','I')
    face=ret(17,8,33,17,'S','s','L'); face.update(ret(18,18,32,18,'S','s')); cab.update(face)
    cab.update(ret(17,7,33,8,'Y','y'))
    tira(cab,[(19,11),(20,11),(21,12),(30,11),(29,11),(28,12)],'K')
    if evo: olhos(cab,[(20,13),(27,13)],'W','W',2,3)
    else: olhos(cab,[(20,13),(27,13)],'K','W',2,3)
    tira(cab,[(22,16),(23,16),(24,16),(25,16),(26,16),(27,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#1a1018','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','S':'#f0c6a6','s':'#c89272','L':'#ffe2cc','C':'#f6f6f2','c':'#b8bcc4','D':'#ffffff',
     'Y':'#ffd23a','y':'#b88a14','R':'#d8343e','r':'#8e1a26','W':'#ffffff','M':'#6a2a2a'}
if evo: PAL.update({'H':'#a8f05a','h':'#4aa830','I':'#e6ffb0'})
salvar('broly_evo' if evo else 'broly',build(),PAL)
