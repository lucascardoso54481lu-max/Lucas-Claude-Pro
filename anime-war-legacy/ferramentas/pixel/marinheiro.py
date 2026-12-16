from lib import *
# MARINHEIRO — boné/quepe branco com aba azul e "MARINE", camisa branca com gola de marinheiro azul e lenço, calça azul,
# rifle de mosquete. Pose: mirando o rifle na horizontal à frente, corpo de lado.
def build():
    t=Tela(48,44,oy=2)
    t.parte({**poly([(13,28),(20,28),(18,36),(11,36)],'U','u','V'),**poly([(21,28),(28,28),(31,36),(23,36)],'U','u','V')})
    t.parte({**ret(10,35,18,38,'X','x'),**ret(23,35,32,38,'X','x')})
    tr=poly([(13,18),(28,18),(29,29),(12,29)],'C','c','A'); tr.update(poly([(16,18),(25,18),(20.5,23)],'B','b')); tr.update(poly([(19,22),(22,22),(20.5,25)],'R','r'))
    t.parte(tr)
    t.parte({**linha([(14,23),(46,23)],1.4,'N','n'),**ret(14,22,22,25,'N','n'),**ret(40,22,46,22,'G','g')})
    t.parte({**linha([(13,20),(15,24),(20,24)],3,'C','c','A'),**el(21,24,1.8,1.8,'S','s')})
    t.parte({**linha([(28,20),(31,23),(34,23)],3,'C','c','A'),**el(35,23,1.8,1.8,'S','s')})
    cab=el(20.5,9.5,8,7,'S','s','L')
    tira(cab,[(15,9),(16,9),(17,9),(23,9),(24,9),(25,9)],'K')
    olhos(cab,[(16,10),(23,10)],'K','W',2,2)
    tira(cab,[(19,14),(20,14),(21,14),(22,14)],'M')
    t.parte(cab)
    t.parte(massa([el(20.5,4,8.5,3.5,'C'),ret(12,4,29,6,'C')],'C','c','A')); t.parte(ret(12,6,29,7,'B','b'))
    return t
PAL={'K':'#14101a',**SK,'L':'#ffe8d8','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff','B':'#2a60c0','b':'#163a80','R':'#3a86d8','r':'#1e4a8a','U':'#2a50a8','u':'#18306a','V':'#4a74d0',
     'X':'#1e1e24','x':'#0c0c10','N':'#7a4a20','n':'#4a2a10','G':'#9aa0b0','g':'#5a6070','W':'#ffffff','M':'#8a4a3a'}
salvar('marinheiro',build(),PAL)
