from lib import *
# SHIKAMARU — cabelo preto preso em rabo alto espetado, brincos, cara entediada (olhos semicerrados), colete verde chūnin,
# camisa de rede/escura, calça marrom-acinzentada. Pose: selo do Kagemane (mãos juntas no peito) com a sombra se esticando no chão.
def build():
    t=Tela(44,46,oy=6)
    t.parte(poly([(20,40),(43,38),(43,40),(20,41)],'Z','z'))
    t.parte({**poly([(13,28),(20,28),(19,36),(12,36)],'U','u','V'),**poly([(21,28),(28,28),(30,36),(23,36)],'U','u','V')})
    t.parte({**ret(11,36,19,39,'X','x'),**ret(23,36,31,39,'X','x')})
    tr=poly([(13,18),(28,18),(29,29),(12,29)],'G','g','F'); tr.update(ret(20,19,21,28,'g'))
    t.parte(tr)
    t.parte(el(13,19,3,2,'G','g','F')); t.parte(el(28,19,3,2,'G','g','F'))
    t.parte(linha([(13,20),(11,24),(18,24)],3.2,'X','x')); t.parte(linha([(28,20),(30,24),(23,24)],3.2,'X','x'))
    t.parte(poly([(18,22),(23,22),(23,25),(18,25)],'S','s'))
    cab=massa([el(21,8,8,6,'H'),poly([(18,3),(21,-6),(24,3)],'H'),poly([(19,0),(16,-5),(21,-2)],'H'),poly([(23,0),(27,-5),(22,-2)],'H')],'H','h','I')
    face=ret(14,8,27,16,'S','s'); face.update(ret(15,17,26,17,'S','s')); cab.update(face)
    cab.update(ret(14,7,27,7,'H')); cab.update({(14,8):'H',(27,8):'H'})
    tira(cab,[(16,11),(17,11),(18,11),(23,11),(24,11),(25,11)],'K')
    tira(cab,[(17,12),(24,12)],'K')
    tira(cab,[(19,15),(20,15),(21,15),(22,15)],'N')
    cab.update({(13,12):'Y',(28,12):'Y'})
    t.parte(cab)
    return t
PAL={'K':'#120e14',**SK,'H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','G':'#5e7a4a','g':'#3a5028','F':'#82a06a','U':'#5a5468','u':'#38344a','V':'#7a748a',
     'X':'#2a2832','x':'#14121a','Z':'#2a2438','z':'#14101c','Y':'#d8d8e0','N':'#8a4a3a'}
salvar('shikamaru',build(),PAL)
