from lib import *
# SASUKE — cabelo azul-escuro espetado para trás com franjas laterais, Sharingan vermelho, camisa azul de gola alta,
# bermuda branca, faixas no braço, kunai. Pose: Chidori — mão direita baixa com raios azuis, a outra segura o pulso.
def build():
    t=Tela(44,46,oy=4)
    t.parte({**ret(13,29,19,34,'C','c'),**ret(22,29,28,34,'C','c')})
    t.parte({**ret(14,34,18,37,'S','s'),**ret(23,34,27,37,'S','s')})
    t.parte({**ret(12,37,19,40,'B','b'),**ret(22,37,29,40,'B','b')})
    tr=poly([(13,19),(28,19),(29,30),(12,30)],'U','u','V'); tr.update(ret(15,18,26,20,'U','u'))
    t.parte(tr)
    t.parte({**linha([(13,21),(10,26),(15,29)],3.2,'U','u','V')})
    t.parte({**linha([(28,21),(32,26),(33,31)],3.2,'U','u','V'),**el(33,32,2,2,'S','s')})
    t.parte({**el(34,33,4,3.2,'E','e','A')})
    cab=massa([poly(p,'H') for p in [[(28,6),(37,0),(32,9)],[(28,8),(38,7),(31,13)],[(24,4),(32,-3),(30,6)],[(14,6),(22,0),(26,5)],[(13,14),(29,14),(29,4),(13,4)],[(12,10),(10,19),(15,14)]]],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    cab.update(ret(14,6,28,8,'B','b')); cab.update(ret(18,6,24,8,'M','m','A'))
    cab.update(massa([poly([(15,9),(19,9),(15,15)],'H'),poly([(26,9),(28,9),(28,16)],'H')],'H','h'))
    tira(cab,[(17,11),(18,11),(19,12),(25,11),(24,11),(23,12)],'K')
    olhos(cab,[(18,13),(23,13)],'R','K',1,2)
    tira(cab,[(20,16),(21,16)],'N')
    t.parte(cab)
    return t
PAL={'K':'#120e1c',**SK,'H':'#252a48','h':'#12152a','I':'#4a5288','U':'#22388a','u':'#142258','V':'#3a56b8','C':'#f0f0ec','c':'#b8bcc4',
     'B':'#1f3fa8','b':'#132a70','M':'#c8ccd6','m':'#6e7484','E':'#8ad8ff','e':'#2a8ad8','A':'#ffffff','R':'#e0202a','N':'#8a4a3a'}
salvar('sasuke',build(),PAL)
