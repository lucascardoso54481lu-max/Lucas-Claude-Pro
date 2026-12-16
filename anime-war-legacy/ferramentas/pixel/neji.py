from lib import *
# NEJI — cabelo castanho escuro longo e liso, bandana da Folha, olhos Byakugan brancos/lilás sem pupila com veias,
# roupa branca/bege larga, faixa escura. Pose: Hakke Kūshō — palma aberta empurrando à frente, outra palma atrás.
def build():
    t=Tela(46,46,oy=4)
    t.parte(massa([ret(12,8,15,28,'H'),ret(27,8,30,28,'H')],'H','h','I'))
    t.parte({**poly([(13,29),(20,29),(18,37),(11,37)],'X','x','Z'),**poly([(22,29),(29,29),(32,37),(24,37)],'X','x','Z')})
    t.parte({**ret(10,37,18,40,'B','b'),**ret(24,37,33,40,'B','b')})
    tr=poly([(13,19),(29,19),(31,31),(11,31)],'C','c','A'); tr.update(ret(12,27,30,28,'X','x')); tr.update(ret(21,19,21,26,'c'))
    t.parte(tr)
    t.parte({**linha([(13,21),(9,26),(7,29)],3.4,'C','c','A'),**el(6,30,2,2,'S','s')})
    t.parte({**linha([(29,21),(35,22),(38,22)],3.4,'C','c','A'),**poly([(38,18),(41,19),(41,25),(38,26)],'S','s')})
    t.parte({**el(43,22,2,4,'E','e','A')})
    cab=massa([el(21.5,8,9,7,'H')],'H','h','I')
    face=ret(15,9,28,17,'S','s'); face.update(ret(16,18,27,18,'S','s')); cab.update(face)
    cab.update(ret(13,6,30,8,'B','b')); cab.update(ret(18,6,25,8,'M','m','A'))
    tira(cab,[(17,11),(18,11),(19,11),(24,11),(25,11),(26,11)],'K')
    for x in (17,24): cab.update({(x,12):'L',(x+1,12):'L',(x+2,12):'L',(x,13):'L',(x+1,13):'W',(x+2,13):'L'})
    tira(cab,[(16,12),(20,12),(23,12),(27,12)],'s')
    tira(cab,[(20,16),(21,16),(22,16)],'N')
    t.parte(cab)
    return t
PAL={'K':'#14101a',**SK,'H':'#4a3428','h':'#281a12','I':'#7a5a46','C':'#f0ece2','c':'#c2b8a6','A':'#ffffff','X':'#3a3448','x':'#1e1a28','Z':'#5a5468',
     'B':'#1f3fa8','b':'#132a70','M':'#c8ccd6','m':'#6e7484','E':'#cfe8ff','e':'#6a9ad8','L':'#e6defa','W':'#ffffff','N':'#8a4a3a'}
salvar('neji',build(),PAL)
