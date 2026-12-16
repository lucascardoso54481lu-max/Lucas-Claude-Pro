from lib import *
# ICHIGO — cabelo laranja espetado, cara de bravo (testa franzida), olhos castanhos, shihakusho preto, faixa branca,
# Zangetsu: espadão enorme tipo cutelo sem guarda, cabo com fita branca. Pose: Getsuga — Zangetsu na mão erguida atrás do ombro.
def build():
    t=Tela(50,48,oy=6)
    t.parte({**poly([(27,32),(41,2),(47,4),(34,34)],'B','b','A'),**linha([(31,33),(27,40)],1.4,'C','c')})
    t.parte({**poly([(13,30),(20,30),(18,38),(11,38)],'X','x','Z'),**poly([(22,30),(29,30),(32,38),(24,38)],'X','x','Z')})
    t.parte({**ret(10,38,18,41,'C','c'),**ret(24,38,33,41,'C','c')})
    tr=poly([(13,19),(29,19),(30,31),(12,31)],'X','x','Z'); tr.update(poly([(17,19),(25,19),(21,24)],'C','c')); tr.update(ret(12,28,30,29,'C','c'))
    t.parte(tr)
    t.parte({**linha([(29,21),(31,26),(30,31)],3.4,'X','x','Z'),**el(30,32,2.2,2.2,'S','s')})
    t.parte({**linha([(13,21),(9,25),(10,29)],3.4,'X','x','Z'),**el(10,30,2,2,'S','s')})
    cab=massa([poly(p,'H') for p in [[(12,12),(6,7),(14,6)],[(13,6),(11,-1),(18,3)],[(17,3),(21,-4),(24,3)],[(23,3),(31,-2),(29,6)],[(28,6),(36,7),(30,13)],[(13,13),(30,13),(30,4),(13,4)]]],'H','h','I')
    face=ret(15,9,28,17,'S','s'); face.update(ret(16,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(15,8),(28,8),(28,10),(25,9),(23,11),(20,9),(17,11),(15,10)],'H')],'H','h','I'))
    tira(cab,[(16,11),(17,11),(18,12),(19,12),(27,11),(26,11),(25,12),(24,12),(21,11),(22,11)],'K')
    olhos(cab,[(17,13),(24,13)],'E','W',2,2)
    tira(cab,[(20,16),(21,16),(22,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10',**SK,'H':'#ff8a1a','h':'#c0560a','I':'#ffc060','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff',
     'B':'#c8d0e0','b':'#6a7490','E':'#8a4a1a','W':'#ffffff','M':'#8a4a3a'}
salvar('ichigo',build(),PAL)
