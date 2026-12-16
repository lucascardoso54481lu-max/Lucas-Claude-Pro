import sys
from lib import *
# BERU (Rei Formiga sombra) — corpo insectoide negro com veios roxos, cabeça de formiga com coroa de espinhos, olhos roxos,
# antenas, garras longas, cauda. Base: agachado, garras abertas para os lados prontas para rasgar.
# ASCENDIDO: Beru alado — asas grandes negras de inseto abertas para cima, pose de mergulho com uma garra para frente, brilho roxo forte.
evo=len(sys.argv)>1
def build():
    t=Tela(52,50,oy=8)
    if evo:
        t.parte(poly([(22,20),(6,-4),(2,4),(16,24)],'W','w','V')); t.parte(poly([(30,20),(46,-4),(50,4),(36,24)],'W','w','V'))
    t.parte(massa([linha([(28,32),(40,38),(46,34)],3,'X')],'X','x','Z'))
    t.parte({**poly([(16,30),(22,30),(16,42),(10,42)],'X','x','Z'),**poly([(30,30),(36,30),(42,42),(36,42)],'X','x','Z')})
    tr=massa([poly([(17,18),(35,18),(33,32),(19,32)],'X')],'X','x','Z'); tira(tr,[(26,21),(26,22),(26,23),(22,25),(30,25),(23,28),(29,28)],'V')
    t.parte(tr)
    if evo:
        t.parte({**linha([(34,21),(42,22),(48,20)],2.6,'X','x','Z'),**poly([(47,17),(52,20),(47,23)],'C','c')})
        t.parte({**linha([(18,21),(12,26),(10,30)],2.6,'X','x','Z'),**poly([(8,29),(12,29),(10,34)],'C','c')})
    else:
        t.parte({**linha([(18,21),(9,24),(4,20)],2.6,'X','x','Z'),**poly([(1,16),(5,18),(3,22)],'C','c')})
        t.parte({**linha([(34,21),(43,24),(48,20)],2.6,'X','x','Z'),**poly([(51,16),(47,18),(49,22)],'C','c')})
    cab=massa([el(26,10,7.5,6.5,'X'),poly([(19,6),(17,-2),(22,4)],'X'),poly([(26,4),(26,-4),(28,4)],'X'),poly([(33,6),(35,-2),(30,4)],'X')],'X','x','Z')
    cab.update({**el(22,10,2.2,1.6,'E'),**el(30,10,2.2,1.6,'E')}); cab.update({(21,10):'W',(29,10):'W'})
    tira(cab,[(23,15),(24,16),(25,15),(26,16),(27,15),(28,16),(29,15)],'C')
    t.parte(cab)
    t.parte(linha([(21,4),(14,-4)],0.8,'X')); t.parte(linha([(31,4),(38,-4)],0.8,'X'))
    return t
PAL={'K':'#0a0610','X':'#1f1a2e','x':'#0c0a14','Z':'#3e3460','V':'#7c4dff','E':'#b07aff','W':'#e6daff','C':'#d8d0e8','c':'#8a7ea0','w':'#2a2040'}
if evo: PAL.update({'W':'#2a2040','w':'#120e1c','V':'#9a6aff','E':'#e0c0ff'})
salvar('beru_evo' if evo else 'beru',build(),PAL)
