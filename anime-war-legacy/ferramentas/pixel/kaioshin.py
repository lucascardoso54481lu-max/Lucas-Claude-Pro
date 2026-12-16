from lib import *
import sys
# KAIOSHIN (Shin) — pele lilás, moicano branco, brincos Potara amarelos, colete azul-petróleo com gola, faixa laranja,
# camisa vermelha por baixo? (não: roupa de baixo azul-escura), botas brancas/vermelhas. Pose: mão aberta à frente
# lançando poder, a outra para trás. ASCENDIDO: Velho Kaioshin fundido — empunha a Z-Sword na vertical e ganha detalhes dourados.
evo=len(sys.argv)>1
def build():
    t=Tela(44,48,oy=4)
    t.parte({**poly([(13,29),(20,29),(18,37),(11,37)],'U','u','V'),**poly([(22,29),(29,29),(31,37),(24,37)],'U','u','V')})
    t.parte({**ret(10,36,18,40,'R','r'),**ret(24,36,32,40,'R','r')})
    tr=poly([(13,19),(29,19),(30,30),(12,30)],'T','t','L')
    tr.update(poly([(18,19),(24,19),(23,29),(19,29)],'U','u')); tr.update(ret(12,27,30,29,'O','o'))
    if evo: tr.update({**ret(13,19,13,29,'Y'),**ret(29,19,29,29,'Y')})
    t.parte(tr)
    t.parte(el(12.5,20,3,2.2,'T','t','L')); t.parte(el(29.5,20,3,2.2,'T','t','L'))
    if evo:
        t.parte({**linha([(34,30),(34,2)],2.6,'B','b','A'),**ret(31,28,37,29,'Y','y'),**ret(33,30,35,35,'N','n')})
        t.parte({**linha([(29,21),(32,26),(34,30)],3.4,'S','s'),**el(34,31,2,2,'S','s')})
    else:
        t.parte({**linha([(29,21),(34,23),(37,20)],3.4,'S','s'),**poly([(37,15),(40,17),(38,21),(35,20)],'S','s')})
        t.parte(el(39,13,2.4,2.4,'E','e','A'))
    t.parte({**linha([(13,21),(9,26),(10,29)],3.4,'S','s')})
    cab=massa([poly([(17,6),(21,-4),(25,6)],'H'),ret(19,-2,23,6,'H')],'H','h','A')
    cab.update(massa([el(21,9,8,6.5,'S')],'S','s','L'))
    face=ret(14,9,28,17,'S','s'); face.update(ret(15,18,27,18,'S','s')); cab.update(face)
    cab.update({(13,13):'S',(13,14):'s',(29,13):'S',(29,14):'s'})
    cab.update({**el(13,16.5,1,1.3,'Y'),**el(29,16.5,1,1.3,'Y')})
    tira(cab,[(16,11),(17,11),(18,12),(26,11),(25,11),(24,12)],'K')
    olhos(cab,[(16,13),(23,13)],'K','W',2,2)
    tira(cab,[(20,16),(21,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#1a1028','S':'#c9a6e8','s':'#9a76c0','L':'#e4cdf8','H':'#f8f8ff','h':'#c8c8dc','A':'#ffffff','T':'#2a8a96','t':'#185a64','L2':'#000',
     'U':'#283066','u':'#161a40','V':'#3c4890','O':'#ff8c2a','o':'#c05a0a','R':'#d8343e','r':'#8e1a26','Y':'#ffd23a','y':'#b88a14',
     'E':'#ffe880','e':'#e0a010','B':'#e8eef8','b':'#9aa4bf','N':'#5a3a20','n':'#3a2410','W':'#ffffff','M':'#6a3a7a'}
PAL.pop('L2'); PAL['L']='#e4cdf8'
salvar('kaioshin_evo' if evo else 'kaioshin',build(),PAL)
