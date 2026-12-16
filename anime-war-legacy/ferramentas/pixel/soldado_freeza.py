from lib import *
# SOLDADO DO FREEZA — pele verde (estilo Appule), scouter verde no olho, armadura branca com ombreiras amarelo-ocre,
# macacão preto, luvas e botas brancas. Pose: braço estendido mirando a rajada de ki, a outra mão no scouter.
def build():
    t=Tela(44,44,oy=2)
    t.parte({**poly([(13,27),(20,27),(18,35),(11,35)],'X','x','Z'),**poly([(21,27),(28,27),(31,35),(24,35)],'X','x','Z')})
    t.parte({**ret(10,34,18,38,'C','c'),**ret(24,34,32,38,'C','c')})
    tr=poly([(13,18),(28,18),(28,27),(13,27)],'C','c','D'); tr.update(ret(13,24,28,27,'A','a'))
    t.parte(tr)
    t.parte(poly([(9,16),(15,17),(14,22),(8,21)],'A','a','F')); t.parte(poly([(32,16),(26,17),(27,22),(33,21)],'A','a','F'))
    t.parte({**linha([(29,21),(35,22),(38,22)],3.2,'X','x'),**el(39,22,2,2,'C','c')})
    t.parte(el(42,22,2,2,'E','e','W'))
    t.parte({**linha([(12,21),(9,25),(10,28)],3.2,'X','x'),**el(10,29,2,2,'C','c')})
    cab=el(20.5,8.5,8,7.5,'G','g','L')
    tira(cab,[(15,8),(16,8),(17,8),(23,8),(24,8),(25,8)],'K')
    olhos(cab,[(16,9),(23,9)],'K','W',2,2)
    tira(cab,[(18,13),(19,13),(20,13),(21,13),(22,13)],'M')
    cab.update({(13,6):'P',(14,6):'P',(13,7):'P',(14,7):'P'})
    t.parte(cab)
    t.parte({**ret(11,6,15,10,'V','v'),**{(12,7):'W'}})
    return t
PAL={'K':'#0e1410',**{'G':'#7ab85a','g':'#4a7d32','L':'#a8dc84'},'C':'#f6f6f2','c':'#b8bcc4','D':'#ffffff','A':'#c8a040','a':'#7e6018','F':'#e8c870',
     'X':'#22222c','x':'#101016','Z':'#3a3a48','E':'#ffe14a','e':'#e0a010','V':'#38d860','v':'#1a8a34','W':'#ffffff','M':'#2a4a1a','P':'#5a2a7a'}
salvar('soldado_freeza',build(),PAL)
