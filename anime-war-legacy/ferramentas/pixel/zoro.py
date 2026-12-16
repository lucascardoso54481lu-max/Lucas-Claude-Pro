from lib import *
# ZORO — cabelo verde curto, 3 brincos dourados na orelha, bandana preta na cabeça (modo luta), haramaki verde, camisa branca/
# roupa verde, faixa vermelha, TRÊS espadas (uma na boca). Pose: Santoryu — uma espada em cada mão cruzadas à frente + uma na boca.
def build():
    t=Tela(48,46,oy=4)
    t.parte({**poly([(13,30),(20,30),(18,38),(11,38)],'X','x','Z'),**poly([(22,30),(29,30),(32,38),(24,38)],'X','x','Z')})
    t.parte({**ret(10,37,18,40,'X','x'),**ret(24,37,33,40,'X','x')})
    tr=poly([(13,19),(29,19),(30,31),(12,31)],'G','g','F'); tr.update(ret(12,26,30,30,'J','j','L')); tr.update(ret(12,30,30,31,'R','r'))
    tr.update(poly([(18,19),(24,19),(21,23)],'S','s'))
    t.parte(tr)
    t.parte(linha([(4,10),(16,26)],1.6,'B','b','A')); t.parte(linha([(42,10),(30,26)],1.6,'B','b','A'))
    t.parte({**linha([(13,21),(10,25),(15,27)],3.4,'G','g','F'),**el(15.5,26.5,2,2,'S','s')})
    t.parte({**linha([(29,21),(32,25),(28,27)],3.4,'G','g','F'),**el(27.5,26.5,2,2,'S','s')})
    cab=massa([el(21.5,8.5,8.5,7,'H')],'H','h','I')
    face=ret(14,9,29,17,'S','s'); face.update(ret(15,18,28,18,'S','s')); cab.update(face)
    cab.update(massa([ret(13,4,30,8,'X'),el(21.5,4,7,3,'X')],'X','x','Z'))
    tira(cab,[(16,11),(17,11),(18,12),(27,11),(26,11),(25,12)],'K')
    olhos(cab,[(17,13),(24,13)],'K','W',2,2)
    cab.update({(12,13):'S',(12,14):'s',(12,15):'Y',(12,17):'Y'})
    t.parte(cab)
    t.parte({**linha([(11,17),(33,17)],1,'B','b','A'),**ret(19,17,24,17,'V')})
    return t
PAL={'K':'#120e12',**SK,'H':'#4aa860','h':'#2a6a38','I':'#7ad08a','G':'#4a8a4a','g':'#2a5a2a','F':'#70b070','J':'#3a7a3a','j':'#1e4a1e','L':'#5a9a5a',
     'R':'#a8203a','r':'#6a1020','X':'#1e1e24','x':'#0c0c10','Z':'#3a3a46','B':'#e8eef8','b':'#8a94b0','A':'#ffffff','Y':'#ffd23a'}
PAL['V']='#f0f0f0'; PAL['W']='#ffffff'
salvar('zoro',build(),PAL)
