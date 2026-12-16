from lib import *
# GOHAN (adulto) — gi roxo de estilo Piccolo, faixa vermelha, munhequeiras pretas, botas marrons, cabelo espetado com uma mecha caindo.
# Pose: guarda de luta, punho da frente erguido perto do rosto e o outro baixo à frente, base larga.
def build():
    t=Tela(42,46,oy=2)
    t.parte({**poly([(12,29),(20,29),(18,37),(10,37)],'P','p','Q'),**poly([(21,29),(29,29),(32,37),(24,37)],'P','p','Q')})
    t.parte({**ret(9,37,18,40,'N','n'),**ret(24,37,33,40,'N','n')})
    # tronco gi roxo + faixa vermelha
    tr=poly([(13,20),(28,20),(29,29),(12,29)],'P','p','Q'); tr.update(ret(12,27,29,29,'R','r'))
    tr.update(poly([(18,20),(23,20),(20.5,23)],'S','s'))
    t.parte(tr)
    # braço de trás: punho baixo à frente da barriga
    t.parte({**linha([(28,21),(31,25),(27,27)],3.4,'P','p'),**ret(26,25,28,27,'X','x'),**el(24.5,26.5,2.2,2,'S','s')})
    # braço da frente: punho erguido perto do queixo
    t.parte({**linha([(13,21),(9,24),(10,19)],3.4,'P','p'),**ret(9,17,11,18,'X','x'),**el(10,15.6,2.2,2,'S','s')})
    cab=massa([poly(tri,'H') for tri in [[(13,13),(15,5),(9,2)],[(15,7),(20,4),(14,-2)],[(18,5),(24,5),(22,-2)],[(22,5),(28,8),(30,0)],
              [(26,8),(29,14),(34,6)],[(14,13),(28,13),(28,6),(14,6)]]],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); [face.pop(p) for p in [(15,9),(27,9)]]
    cab.update(face)
    cab.update(massa([poly([(15,8),(27,8),(27,10),(15,10)],'H'),poly([(19,9),(22,9),(20,14)],'H')],'H','h'))
    tira(cab,[(16,11),(17,11),(18,12),(26,11),(25,11),(24,12)],'K')
    olhos(cab,[(17,13),(24,13)],'K','W',2,2)
    tira(cab,[(20,16),(21,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#140c1a','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55',**SK,'P':'#5b2f96','p':'#3a1a66','Q':'#7d4cc0','R':'#d8343e','r':'#8e1a26',
     'X':'#1e1e26','x':'#0e0e14','N':'#8b5a2b','n':'#5a3815','M':'#8a4a3a','W':'#ffffff'}
salvar('gohan',build(),PAL)
