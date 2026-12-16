from lib import *
# KAKASHI — cabelo prateado espetado inclinado para um lado, bandana cobrindo o olho esquerdo, máscara azul-escura cobrindo
# boca/nariz, colete verde jōnin, roupa azul-marinho. Pose: Raikiri na mão estendida à frente, outra mão no bolso do colete.
def build():
    t=Tela(46,46,oy=4)
    t.parte({**poly([(13,29),(20,29),(18,37),(11,37)],'U','u','V'),**poly([(21,29),(28,29),(31,37),(23,37)],'U','u','V')})
    t.parte({**ret(10,37,18,40,'U','u'),**ret(23,37,32,40,'U','u')})
    tr=poly([(12,19),(29,19),(30,30),(11,30)],'G','g','F'); tr.update(ret(20,20,21,29,'g'))
    tira(tr,[(14,23),(15,23),(16,23),(25,23),(26,23),(27,23)],'g')
    t.parte(tr)
    t.parte(el(12,20,3,2.2,'G','g','F')); t.parte(el(29,20,3,2.2,'G','g','F'))
    t.parte({**linha([(12,21),(9,25),(12,27)],3.2,'U','u','V')})
    t.parte({**linha([(29,21),(34,23),(37,22)],3.2,'U','u','V'),**el(38,22,2.2,2,'S','s')})
    t.parte({**el(40.5,21,3.4,3,'E','e','A')})
    cab=massa([poly(p,'H') for p in [[(12,10),(8,2),(16,5)],[(15,5),(16,-4),(22,3)],[(20,3),(27,-6),(27,4)],[(25,4),(35,-2),(31,8)],[(29,8),(37,6),(31,12)],[(12,12),(30,12),(30,4),(12,4)]]],'H','h','I')
    face=ret(14,9,28,17,'S','s'); face.update(ret(15,18,27,18,'S','s')); cab.update(face)
    cab.update(ret(14,14,28,18,'X','x')); cab.update(ret(15,19,27,19,'X','x'))
    cab.update(ret(12,6,30,8,'B','b')); cab.update(ret(18,6,24,8,'M','m','A'))
    cab.update(poly([(14,8),(21,8),(20,12),(14,11)],'B','b'))
    tira(cab,[(23,10),(24,10),(25,10),(26,10)],'K')
    olhos(cab,[(24,11)],'K','W',2,3)
    t.parte(cab)
    return t
PAL={'K':'#14121c',**SK,'H':'#e4e6ee','h':'#9ea2b4','I':'#ffffff','G':'#5e7a4a','g':'#3a5028','F':'#82a06a','U':'#26305a','u':'#141a38','V':'#3c4880',
     'X':'#2a3050','x':'#161a30','B':'#26305a','b':'#141a38','M':'#c8ccd6','m':'#6e7484','E':'#cfefff','e':'#3a9ad8','A':'#ffffff','W':'#ffffff'}
salvar('kakashi',build(),PAL)
