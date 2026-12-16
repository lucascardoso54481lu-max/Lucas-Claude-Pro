from lib import *
# KAKYOIN — cabelo ruivo-vinho com uma mecha longa e enrolada caindo na frente do rosto, brincos de cereja, gakuran verde
# longo com gola alta e botões dourados. Pose: mãos juntas à frente disparando o Emerald Splash (esmeraldas verdes).
def build():
    t=Tela(52,46,oy=6)
    t.parte({**poly([(15,31),(21,31),(20,39),(14,39)],'C','c','D'),**poly([(23,31),(29,31),(30,39),(24,39)],'C','c','D')})
    t.parte({**ret(13,39,20,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(14,17),(30,17),(33,35),(11,35)],'C','c','D'); tr.update(ret(21,18,22,34,'c'))
    for y in (20,24,28): tr[(23,y)]='Y'
    t.parte(tr)
    t.parte({**poly([(14,14),(19,17),(19,20),(14,19)],'C','c','D'),**poly([(30,14),(25,17),(25,20),(30,19)],'C','c','D')})
    t.parte({**linha([(14,19),(18,24),(30,23)],3.4,'C','c','D'),**linha([(30,19),(33,22),(32,24)],3.4,'C','c','D'),**el(33,23,2.2,2,'S','s')})
    for (x,y) in [(38,21),(42,18),(41,25),(46,22),(49,17),(47,27)]: t.parte(poly([(x,y-2),(x+2,y),(x,y+2),(x-2,y)],'G','g','F'))
    cab=massa([el(22,9,8,7,'H')],'H','h','I')
    cab.update(ret(15,9,28,16,'S','s')); cab.update(massa([poly([(13,11),(14,3),(22,1),(31,4),(30,10),(26,7),(17,7)],'H')],'H','h','I'))
    olhos(cab,[(18,11),(24,11)],'E',None,2,1); cab.update({(21,15):'s',(22,15):'s'}); t.parte(cab)
    t.parte(massa([linha([(17,8),(15,14),(16,18),(14,20)],2,'H')],'H','h','I'))
    t.parte({**el(29,15,1.2,1.2,'R'),**el(14,16,1.2,1.2,'R')})
    return t
PAL={'K':'#120c10',**SK,'H':'#b0283a','h':'#6a1020','I':'#e85a6a','C':'#2a7a4a','c':'#14482a','D':'#4aa870','Y':'#ffcc33','X':'#2a2026','x':'#140e12',
     'E':'#3a2a1a','G':'#40e070','g':'#109040','F':'#c0ffd0','R':'#e02040'}
salvar('kakyoin',build(),PAL)
