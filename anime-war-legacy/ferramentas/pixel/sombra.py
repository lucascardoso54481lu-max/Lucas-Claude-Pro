import sys
from lib import *
# A SOMBRA (secreto) — figura de fumaça negra sem rosto definido, só olhos brancos/roxos brilhando, capa branca rasgada,
# corpo se desfazendo em fumaça na base. Base: flutuando, braços como garras de fumaça abertas.
# ASCENDIDO: Sombra Coroada — coroa de chifres negros, olhos roxos intensos, foice de sombra enorme na mão, capa branca longa.
evo=len(sys.argv)>1
def build():
    t=Tela(50,50,oy=6)
    if evo: t.parte({**linha([(38,42),(38,2)],1.2,'X','x','Z'),**poly([(38,2),(26,0),(20,6),(30,4),(38,6)],'V','v','E')})
    t.parte(massa([poly([(12,18),(32,18),(36,34),(30,30),(28,38),(22,32),(18,40),(14,30),(8,34)],'C')],'C','c','A'))
    t.parte(massa([poly([(15,18),(29,18),(30,30),(26,36),(22,32),(18,38),(14,30)],'X')],'X','x','Z'))
    for x,y in [(12,40),(20,42),(28,41),(16,44),(24,45)]: t.parte(el(x,y,2.6,1.6,'X','x'),contorno=False)
    if evo:
        t.parte({**linha([(29,20),(34,22),(37,20)],3,'X','x','Z'),**el(38,20,2,2,'X','x')})
        t.parte({**linha([(15,20),(10,26),(10,30)],3,'X','x','Z'),**poly([(8,30),(12,30),(10,34)],'V','v')})
    else:
        t.parte({**linha([(15,20),(9,22),(5,18)],3,'X','x','Z'),**poly([(2,14),(6,16),(4,20),(2,18)],'V','v')})
        t.parte({**linha([(29,20),(35,22),(39,18)],3,'X','x','Z'),**poly([(42,14),(38,16),(40,20),(42,18)],'V','v')})
    cab=massa([el(22,10,8,7.5,'X')],'X','x','Z')
    cab.update({**el(18.5,11,1.8,1.4,'E' if evo else 'W'),**el(25.5,11,1.8,1.4,'E' if evo else 'W')})
    t.parte(cab)
    t.parte(massa([el(22,7,9.5,6,'C'),ret(12,7,14,17,'C'),ret(30,7,32,17,'C')],'C','c','A'))
    t.parte(el(22,11,6.5,5,'X','x'),contorno=False)
    t.parte({**el(19,11,1.6,1.2,'E' if evo else 'W'),**el(25,11,1.6,1.2,'E' if evo else 'W')},contorno=False)
    if evo: t.parte(massa([poly([(14,4),(12,-4),(17,2)],'X'),poly([(22,2),(22,-6),(24,2)],'X'),poly([(30,4),(32,-4),(27,2)],'X')],'X','x','Z'))
    return t
PAL={'K':'#050308','X':'#0d0716','x':'#040208','Z':'#2a1a40','C':'#f2eef6','c':'#a8a0b8','A':'#ffffff','V':'#7c4dff','v':'#3a1aa8','E':'#b07aff','W':'#ffffff'}
salvar('sombra_evo' if evo else 'sombra',build(),PAL)
