from lib import *
# FORMIGA ALADA — corpo roxo mais fino, asas translúcidas azul-claras grandes abertas, ferrão, olhos azuis, mandíbulas pequenas.
# Pose: em voo, asas abertas em V, garras penduradas e ferrão curvo para frente.
def build():
    t=Tela(50,44,oy=4)
    for lado in (-1,1):
        cx=25
        t.parte(poly([(cx+lado*3,18),(cx+lado*22,6),(cx+lado*24,12),(cx+lado*6,22)],'B','b','A'))
        t.parte(poly([(cx+lado*3,22),(cx+lado*20,24),(cx+lado*18,29),(cx+lado*4,25)],'B','b','A'))
    t.parte(massa([poly([(22,26),(28,26),(30,36),(26,40),(24,36)],'X')],'X','x','Z'))
    t.parte(poly([(26,40),(22,42),(24,39)],'C','c'))
    tr=massa([el(25,22,5,5,'X')],'X','x','Z'); t.parte(tr)
    for a,b in [((21,24),(17,30)),((29,24),(33,30))]: t.parte(linha([a,b],1.4,'X','x'))
    cab=massa([el(25,11,6.5,5.5,'X')],'X','x','Z')
    cab.update({**el(21.5,10,2,1.8,'E','e'),**el(28.5,10,2,1.8,'E','e')}); cab.update({(21,9):'W',(28,9):'W'})
    t.parte(cab)
    t.parte(massa([poly([(21,14),(23,14),(24,18),(22,18)],'C'),poly([(29,14),(27,14),(26,18),(28,18)],'C')],'C','c'))
    t.parte(linha([(22,6),(18,1)],0.8,'X')); t.parte(linha([(28,6),(32,1)],0.8,'X'))
    return t
PAL={'K':'#0c0812','X':'#4a3a6a','x':'#261c3a','Z':'#6e5a94','B':'#bfe8ff','b':'#7ab8e0','A':'#ffffff','C':'#d8d0e0','c':'#8a7ea0','E':'#8fd8ff','e':'#2a8ad8','W':'#ffffff'}
salvar('formiga_alada',build(),PAL)
