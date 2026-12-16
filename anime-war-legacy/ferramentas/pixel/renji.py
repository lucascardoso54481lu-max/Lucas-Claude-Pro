from lib import *
# RENJI — cabelo vermelho preso em rabo alto espetado, bandana branca/preta na testa, tatuagens pretas na testa/sobrancelhas,
# shihakusho preto com braçadeira de tenente, Zabimaru: espada serrilhada em segmentos (chicote). Pose: Zabimaru estendido em arco por cima.
def build():
    t=Tela(52,48,oy=8)
    seg=[(31,21),(35,16),(38,10),(42,5),(47,2),(51,4)]
    for i,(x,y) in enumerate(seg): t.parte(poly([(x-2,y+1),(x+1,y-3),(x+3,y-1),(x,y+3)],'B','b','A'))
    t.parte({**poly([(13,30),(20,30),(18,38),(11,38)],'X','x','Z'),**poly([(22,30),(29,30),(32,38),(24,38)],'X','x','Z')})
    t.parte({**ret(10,38,18,41,'C','c'),**ret(24,38,33,41,'C','c')})
    tr=poly([(13,19),(29,19),(30,31),(12,31)],'X','x','Z'); tr.update(poly([(17,19),(25,19),(21,24)],'C','c')); tr.update(ret(12,28,30,29,'C','c'))
    t.parte(tr)
    t.parte({**linha([(29,21),(31,24),(30,23)],3.4,'X','x','Z'),**el(30,22,2.2,2.2,'S','s'),**ret(28,21,30,22,'N','n')})
    t.parte({**linha([(13,21),(9,25),(10,29)],3.4,'X','x','Z'),**el(10,30,2,2,'S','s')})
    cab=massa([el(21,9,8.5,7,'H'),poly([(19,3),(18,-6),(22,-2)],'H'),poly([(20,2),(23,-8),(25,2)],'H'),poly([(23,2),(28,-6),(26,3)],'H'),poly([(25,3),(32,-2),(28,5)],'H')],'H','h','I')
    face=ret(14,8,28,17,'S','s'); face.update(ret(15,18,27,18,'S','s')); cab.update(face)
    cab.update(ret(13,5,29,7,'X','x')); tira(cab,[(15,6),(16,5),(19,6),(20,5),(23,6),(24,5),(27,6),(28,5)],'C')
    tira(cab,[(15,9),(16,9),(17,10),(26,9),(27,9),(25,10),(15,10),(27,10)],'K')
    tira(cab,[(16,11),(17,11),(18,11),(24,11),(25,11),(26,11)],'K')
    olhos(cab,[(17,12),(24,12)],'K','W',2,2)
    tira(cab,[(19,16),(20,16),(21,16),(22,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10',**SK,'H':'#d02a3a','h':'#7a1020','I':'#ff6a6a','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff',
     'B':'#c8d0e0','b':'#6a7490','N':'#c8a040','n':'#7e6018','W':'#ffffff','M':'#8a4a3a'}
salvar('renji',build(),PAL)
