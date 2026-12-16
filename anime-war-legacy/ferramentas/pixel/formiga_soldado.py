from lib import *
# FORMIGA SOLDADO (Ilha de Jeju) — exoesqueleto roxo-escuro, cabeça de formiga com mandíbulas grandes, antenas, olhos compostos azul-violeta,
# quatro braços com garras. Pose: de pé, mandíbulas abertas, os dois pares de garras erguidos atacando.
def build():
    t=Tela(48,46,oy=6)
    t.parte(massa([el(22,34,6,4,'X')],'X','x','Z'))
    t.parte({**poly([(15,28),(19,28),(15,38),(11,38)],'X','x','Z'),**poly([(25,28),(29,28),(33,38),(29,38)],'X','x','Z')})
    tr=massa([el(22,23,7,6,'X')],'X','x','Z'); tira(tr,[(18,21),(19,22),(25,22),(26,21),(22,24),(22,25)],'Z')
    t.parte(tr)
    for (a,b,c) in [((16,21),(9,17),(6,12)),((16,25),(8,26),(4,24)),((28,21),(35,17),(38,12)),((28,25),(36,26),(40,24))]:
        t.parte({**linha([a,b,c],2.4,'X','x','Z'),**poly([(c[0]-1,c[1]),(c[0]+1,c[1]),(c[0],c[1]-4)],'C','c')})
    cab=massa([el(22,10,8,6.5,'X')],'X','x','Z')
    cab.update({**el(17.5,9,2.4,2,'E','e'),**el(26.5,9,2.4,2,'E','e')}); cab.update({(17,8):'W',(26,8):'W'})
    t.parte(cab)
    t.parte(massa([poly([(15,14),(18,14),(20,19),(17,20)],'C'),poly([(29,14),(26,14),(24,19),(27,20)],'C')],'C','c','A'))
    t.parte(linha([(18,4),(14,-2),(10,-3)],0.8,'X')); t.parte(linha([(26,4),(30,-2),(34,-3)],0.8,'X'))
    return t
PAL={'K':'#0c0812','X':'#3b2d52','x':'#1e162e','Z':'#5e4a80','C':'#d8d0e0','c':'#8a7ea0','A':'#ffffff','E':'#7a6aff','e':'#3a2ab8','W':'#e6e0ff'}
salvar('formiga_soldado',build(),PAL)
