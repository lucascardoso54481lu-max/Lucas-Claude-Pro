from lib import *
# NINJA GENÉRICO (Folha) — capuz/máscara azul-acinzentada cobrindo a boca, bandana na testa, colete verde simples,
# roupa escura. Pose: arremessando kunai, braço para trás em posição de lance.
def build():
    t=Tela(42,44,oy=2)
    t.parte({**poly([(13,28),(20,28),(18,36),(11,36)],'U','u','V'),**poly([(21,28),(28,28),(31,36),(23,36)],'U','u','V')})
    t.parte({**ret(10,35,18,38,'X','x'),**ret(23,35,32,38,'X','x')})
    tr=poly([(13,18),(28,18),(29,29),(12,29)],'G','g','F'); tr.update(ret(20,19,21,28,'g'))
    t.parte(tr)
    t.parte({**linha([(28,20),(33,17),(35,12)],3,'U','u','V'),**el(35,11,2,2,'S','s')})
    t.parte({**linha([(36,9),(38,5)],1.6,'M','m','A'),**ret(35,10,36,12,'X')})
    t.parte({**linha([(13,20),(8,24),(6,28)],3,'U','u','V'),**el(6,29,2,2,'S','s')})
    cab=el(20.5,9,8.5,7.5,'U','u','V')
    face=ret(14,8,27,13,'S','s'); cab.update(face)
    cab.update(ret(13,5,28,7,'B','b')); cab.update(ret(17,5,24,7,'M','m','A'))
    tira(cab,[(16,10),(17,10),(18,10),(23,10),(24,10),(25,10)],'K')
    olhos(cab,[(16,11),(23,11)],'K','W',2,2)
    t.parte(cab)
    return t
PAL={'K':'#14121c',**SK,'U':'#3a4462','u':'#20283e','V':'#56628a','G':'#5e7a4a','g':'#3a5028','F':'#82a06a','X':'#262632','x':'#121218',
     'B':'#1f3fa8','b':'#132a70','M':'#c8ccd6','m':'#6e7484','A':'#ffffff','W':'#ffffff'}
salvar('ninja_generico',build(),PAL)
