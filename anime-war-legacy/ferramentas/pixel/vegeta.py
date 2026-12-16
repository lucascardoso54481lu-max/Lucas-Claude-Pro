from lib import *
# VEGETA — macacão azul, peitoral branco com ombreiras/abdômen amarelos, luvas e botas brancas (bico amarelo),
# cabelo preto em chama alto com "entradas". Pose: braço estendido para o lado com a palma aberta soltando ki (Big Bang),
# outro punho fechado na cintura, pernas afastadas.
def build():
    t=Tela(44,48,oy=3)
    t.parte({**poly([(14,30),(21,30),(19,37),(12,37)],'B','b','J'),**poly([(22,30),(29,30),(31,37),(24,37)],'B','b','J')})
    t.parte({**ret(11,37,19,41,'W','w'),**ret(23,37,32,41,'W','w'),**ret(11,40,13,41,'Y','y'),**ret(30,40,32,41,'Y','y')})
    # punho na cintura (esquerda da tela)
    t.parte({**linha([(14,22),(11,26),(13,29)],3.2,'B','b'),**el(13.5,29.5,2.2,2,'W','w')})
    # tronco: macacão azul + peitoral branco + abdômen amarelo
    tr=poly([(14,21),(29,21),(29,31),(14,31)],'B','b','J')
    tr.update(poly([(15,21),(28,21),(27,27),(16,27)],'W','w'))
    tr.update(ret(16,27,27,29,'Y','y'))
    t.parte(tr)
    # ombreiras amarelas
    t.parte(el(14,21.5,2.6,2,'Y','y')); t.parte(el(29,21.5,2.6,2,'Y','y'))
    # braço estendido (direita da tela) com palma aberta e ki azul
    t.parte({**linha([(30,23),(36,24)],3.2,'B','b'),**ret(36,22,39,26,'W','w')})
    t.parte(el(41,24,2.6,3.2,'E','e','F'))
    # cabeça: cabelo em chama alto
    cab=massa([poly(tri,'H') for tri in [[(13,16),(15,8),(10,3)],[(14,12),(19,6),(13,-1)],[(16,9),(22,6),(19,-3)],[(19,7),(25,7),(25,-3)],
               [(22,7),(29,10),(31,-1)],[(27,9),(30,16),(34,3)],[(15,14),(28,14),(28,6),(15,6)]]],'H','h','I')
    face=ret(16,10,27,18,'S','s'); face.update(ret(17,19,26,19,'S','s'))
    for p in [(16,10),(27,10)]: face.pop(p)
    cab.update(face)
    # bico de viúva (entrada funda no meio)
    cab.update(massa([poly([(16,9),(20,9),(16,12)],'H'),poly([(23,9),(27,9),(27,12)],'H'),poly([(19,9),(24,9),(21.5,12.5)],'H')],'H','h'))
    tira(cab,[(17,13),(18,13),(19,14),(26,13),(25,13),(24,14)],'K')
    olhos(cab,[(18,15),(24,15)],'K','W',1,2)
    tira(cab,[(21,18),(22,18),(23,17)],'M')
    tira(cab,[(15,15),(15,16),(28,15),(28,16)],'S')
    t.parte(cab)
    return t
PAL={'K':'#120c1a','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55',**SK,'B':'#2a3f9a','b':'#17256a','J':'#4a62c4','W':'#f4f4f8','w':'#b8b8c8',
     'Y':'#f2c232','y':'#b88a14','E':'#9fe8ff','e':'#3aa8ff','F':'#ffffff','M':'#8a4a3a'}
salvar('vegeta',build(),PAL)
