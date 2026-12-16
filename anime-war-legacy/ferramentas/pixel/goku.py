from lib import *
def build(evo=False):
    t=Tela(42,42)
    # pernas: calça laranja larga, base afastada
    t.parte({**poly([(13,28),(21,28),(19,35),(12,35)],'O','o','Q'),**poly([(21,28),(29,28),(30,35),(23,35)],'O','o','Q')})
    # botas azuis com faixa vermelha
    t.parte({**ret(11,35,18,38,'B','b'),**ret(23,35,30,38,'B','b'),**ret(11,35,18,35,'R'),**ret(23,35,30,35,'R')})
    # braço direito (da tela, esquerda) descendo para o lado
    t.parte({**linha([(13,21),(10,23)],3.4,'B','b'),**linha([(10,23),(8,20)],3.2,'S','s'),**ret(7,20,9,21,'B','b'),**el(8,17.6,2.3,2.2,'S','s')})
    # tronco: gi laranja, camiseta azul em V, faixa azul com nó
    tr=poly([(13,20),(29,20),(30,28),(12,28)],'O','o','Q')
    tr.update(poly([(18,20),(24,20),(21,24)],'B','b'))
    tr.update(ret(12,26,30,27,'B','b'))
    tr.update({(15,22):'W',(16,22):'W',(15,23):'W',(16,23):'k'})
    t.parte(tr)
    t.parte({**ret(22,28,23,30,'B','b')})
    # braço esquerdo cruzando o peito até as mãos
    t.parte({**linha([(29,21),(31,23)],3.4,'B','b'),**linha([(31,23),(34,27)],3.2,'S','s'),**ret(33,26,35,27,'B','b'),**el(35.5,29,2.4,2.2,'S','s')})
    t.parte(el(37,32.5,3.2,3.2,'E','e','F'))
    # cabeça: cabelo espetado
    cab=massa([poly(tri,'H') for tri in [[(12,12),(17,5),(2,3)],[(12,16),(14,10),(4,15)],[(15,6),(21,3),(11,-1)],[(19,4),(26,4),(21,-2)],
               [(23,4),(29,7),(32,-1)],[(26,6),(30,12),(40,4)],[(28,10),(29,17),(38,14)]]]+[el(21,9,9.5,6.5,'H')],'H','h','I')
    # rosto
    face=ret(14,10,27,18,'S','s'); face.update(ret(16,19,25,19,'S','s'))
    for (x,y) in [(14,10),(27,10),(14,18),(27,18)]: face.pop((x,y),None)
    cab.update(face)
    cab.update(massa([poly(tri,'H') for tri in [[(14,9),(19,9),(16,12.5)],[(18,9),(23,9),(20.5,11.5)],[(22,9),(28,9),(26,12.5)]]],'H','h'))
    cab.update({(17,12):'K',(18,12):'K',(23,12):'K',(24,12):'K'})
    cab.update({(17,13):'K',(18,13):'W',(17,14):'K',(18,14):'K',(23,13):'K',(24,13):'W',(23,14):'K',(24,14):'K'})
    cab.update({(20,17):'M',(21,17):'M'})
    cab.update({(13,13):'S',(13,14):'s',(28,13):'S',(28,14):'s'})
    t.parte(cab)
    return t
PAL={'K':'#1a1018','H':'#1e1c26','h':'#0e0d14','S':'#f6d2b6','s':'#d9a98a','O':'#ff8a1f','o':'#c75e0a','Q':'#ffb35c',
     'B':'#1f4fb8','b':'#132f75','R':'#d62a2a','W':'#ffffff','k':'#1a1018','M':'#8a4a3a','I':'#3d4260','E':'#7fe3ff','e':'#2aa8e8','F':'#ffffff'}
salvar('goku',build(),PAL)
