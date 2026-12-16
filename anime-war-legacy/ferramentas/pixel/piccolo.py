from lib import *
# PICCOLO — pele verde, antenas, orelhas pontudas, turbante branco e capa branca com ombreiras grandes, gi roxo,
# faixa vermelha, sapatos marrons. Pose: braços cruzados (marca dele), capa aberta atrás, pernas afastadas.
def build():
    t=Tela(44,46,oy=3)
    # capa branca atrás (aberta, mais larga embaixo)
    t.parte(poly([(10,19),(34,19),(39,40),(5,40)],'C','c','D'))
    t.parte({**poly([(13,29),(21,29),(19,37),(12,37)],'P','p','Q'),**poly([(22,29),(30,29),(32,37),(24,37)],'P','p','Q')})
    t.parte({**ret(11,37,19,40,'N','n'),**ret(24,37,33,40,'N','n')})
    tr=poly([(14,20),(29,20),(30,29),(13,29)],'P','p','Q'); tr.update(ret(13,27,30,29,'R','r'))
    t.parte(tr)
    # ombreiras da capa
    t.parte(el(12,20.5,4,2.6,'C','c','D')); t.parte(el(31,20.5,4,2.6,'C','c','D'))
    # braços cruzados no peito (verde)
    t.parte({**ret(14,22,29,25,'G','g'),**ret(14,22,15,25,'P'),**ret(28,22,29,25,'P')})
    t.parte({**poly([(15,22),(25,22),(27,25),(17,25)],'G','g','L'),**el(26.5,23.5,1.8,1.6,'G','g')})
    # cabeça: turbante branco com antenas
    cab=massa([poly([(18,4),(16,-2),(17,-3),(20,4)],'G'),poly([(24,4),(26,-2),(27,-3),(25,4)],'G')],'G','g')
    cab.update(massa([el(22,7,8,5,'C'),ret(14,6,29,9,'C')],'C','c','D'))
    face=ret(15,10,28,17,'G','g','L'); face.update(ret(16,18,27,18,'G','g')); cab.update(face)
    cab.update(massa([poly([(14,12),(9,9),(14,16)],'G')],'G','g'))
    cab.update(massa([poly([(29,12),(34,9),(29,16)],'G')],'G','g'))
    tira(cab,[(17,12),(18,12),(19,13),(26,12),(25,12),(24,13)],'K')
    olhos(cab,[(18,13),(23,13)],'K','W',1,2)
    tira(cab,[(20,16),(21,16),(22,16),(23,16)],'M')
    cab.update(ret(14,9,29,9,'R','r'))   # faixa vermelha do turbante
    t.parte(cab)
    return t
PAL={'K':'#0e1410','G':'#5cbf4a','g':'#2f7d2a','L':'#8be07a','C':'#f6f6f2','c':'#c2c6cc','D':'#ffffff','P':'#5b2f96','p':'#3a1a66','Q':'#7d4cc0',
     'R':'#d8343e','r':'#8e1a26','N':'#8b5a2b','n':'#5a3815','M':'#1e3a18','W':'#ffffff'}
salvar('piccolo',build(),PAL)
