from lib import *
import sys
# VEGETTO — cabelo preto espetado do Goku com franja do Vegeta (uma mecha), brincos Potara, gi azul-marinho,
# regata laranja, faixa azul-clara, luvas brancas, botas brancas com ponta amarela. Pose: dedo/espada de ki apontada à frente.
# ASCENDIDO: Super Vegetto — cabelo dourado espetado pra cima, olhos verde-água, aura dourada.
evo=len(sys.argv)>1
def build():
    t=Tela(46,48,oy=4)
    t.parte({**poly([(13,29),(20,29),(18,37),(11,37)],'U','u','V'),**poly([(22,29),(29,29),(32,37),(24,37)],'U','u','V')})
    t.parte({**ret(10,36,18,40,'C','c'),**ret(24,36,33,40,'C','c'),**ret(10,36,18,37,'Y','y'),**ret(24,36,33,37,'Y','y')})
    tr=poly([(13,19),(29,19),(30,30),(12,30)],'U','u','V'); tr.update(poly([(17,19),(25,19),(21,26)],'O','o')); tr.update(ret(12,27,30,29,'B','b'))
    t.parte(tr)
    t.parte({**linha([(13,21),(9,26),(12,28)],3.6,'U','u','V'),**el(12,28,2,2,'C','c')})
    t.parte({**linha([(29,21),(34,23),(37,22)],3.6,'U','u','V'),**el(38,22,2.2,2,'C','c')})
    t.parte(linha([(40,21),(45,15)],2,'E','e','W'))
    if evo:
        tris=[[(13,11),(10,0),(17,6)],[(15,6),(16,-6),(21,4)],[(19,5),(23,-8),(25,5)],[(23,5),(30,-6),(29,6)],[(27,6),(35,0),(30,11)],[(13,11),(30,11),(30,4),(13,4)]]
        H=('H2','h2','I2')
    else:
        tris=[[(13,13),(8,6),(15,6)],[(14,7),(13,-1),(20,4)],[(18,5),(23,-3),(25,5)],[(23,5),(31,0),(29,8)],[(28,8),(35,8),(30,14)],[(13,13),(30,13),(30,5),(13,5)]]
        H=('H','h','I')
    cab=massa([poly(tr_,'H') for tr_ in tris],'H','h','I')
    face=ret(15,9,28,17,'S','s'); face.update(ret(16,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(15,8),(28,8),(28,10),(15,10)],'H'),poly([(19,9),(22,9),(21,15)],'H')],'H','h','I'))
    cab.update({**el(14,16.5,1,1.3,'Y'),**el(29,16.5,1,1.3,'Y')})
    tira(cab,[(16,11),(17,11),(18,12),(26,11),(25,11),(24,12)],'K')
    olhos(cab,[(17,13),(24,13)],'G' if evo else 'K','W',2,2)
    tira(cab,[(20,16),(21,16)],'M')
    if evo:
        for k,(a,b) in {'H':('#ffe24a',0),'h':('#e0a010',0),'I':('#fff7b0',0)}.items(): pass
    t.parte(cab)
    return t
PAL={'K':'#14101e','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55',**SK,'U':'#1d2a6a','u':'#101640','V':'#34459a','O':'#ff8a1f','o':'#c75e0a',
     'B':'#7cc8f0','b':'#3a86b8','C':'#f6f6f2','c':'#b8bcc4','Y':'#ffd23a','y':'#b88a14','E':'#9fe0ff','e':'#3a9ad8','W':'#ffffff','M':'#8a4a3a','G':'#2ab89a'}
if evo: PAL.update({'H':'#ffe24a','h':'#d89a10','I':'#fff7b0','E':'#ffe880','e':'#e0a010'})
salvar('vegetto_evo' if evo else 'vegetto',build(),PAL)
