import sys
from lib import *
# TUSK (Alto Orc xamã sombra) — orc grande de pele verde-acinzentada escura, presas, capuz/manto roxo, colar de caveiras,
# cajado mágico com orbe laranja. Base: cajado apoiado no chão, mão livre conjurando faíscas laranja.
# ASCENDIDO: invocando a Chuva de Meteoros — cajado erguido com as duas mãos e um meteoro flamejante gigante acima, manto esvoaçando.
evo=len(sys.argv)>1
def build():
    t=Tela(52,60,oy=18) if evo else Tela(52,52,oy=10)
    if evo:
        t.parte(massa([poly([(22,-10),(37,-15),(41,-11),(32,-3)],'F')],'F','f','E'))
        t.parte(el(26,-7,6.5,6.5,'R','r','O'))
        t.parte({(24,-9):'E',(25,-9):'E',(28,-5):'O',(23,-5):'f'},contorno=False)
    t.parte(massa([poly([(13,17),(35,17),(40,42),(8,42)],'M')],'M','m','Q'))
    t.parte({**ret(14,40,22,43,'X','x'),**ret(27,40,35,43,'X','x')})
    tr=poly([(16,17),(32,17),(32,30),(16,30)],'G','g','L')
    for x in (18,22,26,30): tr.update({(x,19):'C',(x+1,19):'C',(x,20):'c'})
    tr.update(ret(16,28,32,29,'O','o'))
    t.parte(tr)
    if evo:
        t.parte({**linha([(26,26),(26,6)],1.4,'N','n'),**el(26,5,2.4,2.4,'O','o','E')})
        t.parte({**linha([(16,19),(20,14),(24,11)],3.6,'M','m','Q'),**el(24.5,11,2,2,'G','g')})
        t.parte({**linha([(32,19),(30,14),(28,11)],3.6,'M','m','Q'),**el(27.5,11,2,2,'G','g')})
    else:
        t.parte({**linha([(38,42),(38,6)],1.4,'N','n'),**el(38,5,2.6,2.6,'O','o','E')})
        t.parte({**linha([(32,19),(36,24),(37,22)],3.6,'M','m','Q'),**el(37.5,22,2,2,'G','g')})
        t.parte({**linha([(16,19),(11,23),(9,21)],3.6,'M','m','Q'),**el(8.5,20,2,2,'G','g')})
        for x,y in [(5,16),(8,14),(4,19),(10,12)]: t.parte({(x,y):'O',(x+1,y):'E'},contorno=False)
    cab=ret(17,5,31,16,'G','g','L'); cab.update(ret(18,17,30,17,'G','g'))
    tira(cab,[(19,8),(20,8),(21,9),(29,8),(28,8),(27,9)],'K')
    olhos(cab,[(20,10),(27,10)],'O','E',1,2)
    tira(cab,[(20,14),(21,14),(22,14),(23,14),(24,14),(25,14),(26,14),(27,14),(28,14)],'K')
    cab.update({(20,13):'C',(28,13):'C',(20,12):'C',(28,12):'C'})
    t.parte(cab)
    t.parte(massa([el(24,3,9.5,4.5,'M'),ret(15,3,17,12,'M'),ret(31,3,33,12,'M')],'M','m','Q'))
    return t
PAL={'K':'#0a0810','G':'#2d3a35','g':'#16201c','L':'#4a5c54','M':'#3a2a50','m':'#1e1430','Q':'#5e4880','X':'#151515','x':'#080808','C':'#e8e2d0','c':'#9a927e',
     'O':'#ff7043','o':'#b8360e','E':'#ffe14a','N':'#4a3424','n':'#241a10','F':'#ff7a1a','f':'#c0300a','R':'#5a2a1a','r':'#2a1008'}
salvar('tusk_evo' if evo else 'tusk',build(),PAL)
