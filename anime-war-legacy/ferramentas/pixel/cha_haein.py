from lib import *
# CHA HAE-IN — cabelo loiro curto (chanel) com franja, olhos castanhos, armadura leve branca com detalhes vermelhos e
# ombreira com penas, saia/calça azul-escura, espada longa. Pose: Dança da Espada — estocada avançando com a lâmina horizontal.
def build():
    t=Tela(50,46,oy=6)
    t.parte({**poly([(14,30),(20,30),(16,38),(10,38)],'U','u','V'),**poly([(22,30),(28,30),(32,38),(26,38)],'U','u','V')})
    t.parte({**ret(8,37,16,40,'X','x'),**ret(26,37,34,40,'X','x')})
    tr=poly([(14,20),(28,20),(29,31),(13,31)],'C','c','A'); tr.update(ret(13,27,29,28,'R','r')); tr.update(poly([(18,20),(24,20),(21,24)],'R','r'))
    t.parte(tr)
    t.parte(massa([el(28,20,3.4,2.4,'R'),poly([(26,18),(33,16),(31,22)],'R')],'R','r','Q'))
    t.parte({**linha([(30,25),(48,25)],1.2,'B','b','A'),**ret(29,23,30,27,'Y','y')})
    t.parte({**linha([(28,21),(28,25)],3,'C','c','A'),**el(28.5,25,1.8,1.8,'S','s')})
    t.parte({**linha([(14,21),(9,24),(7,22)],3,'C','c','A'),**el(6.5,21.5,1.8,1.8,'S','s')})
    cab=massa([el(21,10,9,7.5,'H'),ret(11,10,14,18,'H'),ret(28,10,31,18,'H')],'H','h','I')
    face=ret(14,10,28,18,'S','s'); face.update(ret(15,19,27,19,'S','s')); cab.update(face)
    cab.update(massa([poly([(13,9),(29,9),(29,12),(13,12)],'H')],'H','h','I'))
    olhos(cab,[(16,13),(23,13)],'E','W',2,2)
    tira(cab,[(16,12),(17,12),(18,12),(23,12),(24,12),(25,12)],'K')
    tira(cab,[(20,17),(21,17)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10','S':'#f6dac4','s':'#d6b09a','H':'#f2d675','h':'#c0a03a','I':'#fff2b0','C':'#f0f0f6','c':'#b8b8c8','A':'#ffffff','R':'#c8283a','r':'#7a1420','Q':'#ff6a7a',
     'U':'#34345a','u':'#1e1e38','V':'#4e4e80','X':'#2a2a3a','x':'#14141e','B':'#e8eef8','b':'#8a94b0','Y':'#ffd23a','y':'#b88a14','E':'#8a5a2a','W':'#ffffff','M':'#c0506a'}
salvar('cha_haein',build(),PAL)
