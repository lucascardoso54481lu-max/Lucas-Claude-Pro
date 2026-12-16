from lib import *
# GOBLIN DO GATE — baixinho verde, careca, orelhas pontudas enormes, nariz comprido, olhos amarelos, tanga marrom, porrete de madeira.
# Pose: porrete erguido acima da cabeça, curvado pronto para golpear.
def build():
    t=Tela(44,42,oy=8)
    t.parte({**ret(14,26,18,31,'G','g'),**ret(22,26,26,31,'G','g')})
    t.parte({**ret(12,31,18,33,'G','g'),**ret(22,31,28,33,'G','g')})
    tr=el(20,22,7,6,'G','g','L'); tr.update(poly([(13,24),(27,24),(28,29),(12,29)],'N','n'))
    t.parte(tr)
    t.parte({**linha([(30,0),(34,14)],2.4,'M','m','Q')})
    t.parte({**linha([(26,19),(31,15),(33,13)],2.6,'G','g'),**el(33,13,1.8,1.8,'G','g')})
    t.parte({**linha([(14,19),(9,22),(8,26)],2.6,'G','g'),**el(8,27,1.8,1.8,'G','g')})
    cab=el(20,10,8,7,'G','g','L')
    cab.update(massa([poly([(12,9),(2,4),(12,13)],'G')],'G','g','L')); cab.update(massa([poly([(28,9),(38,4),(28,13)],'G')],'G','g','L'))
    tira(cab,[(15,8),(16,8),(17,9),(25,8),(24,8),(23,9)],'K')
    olhos(cab,[(16,10),(22,10)],'Y','K',2,2)
    cab.update(poly([(19,11),(22,11),(21,16),(19,15)],'G','g'))
    tira(cab,[(16,15),(17,16),(18,16),(22,16),(23,16),(24,15)],'K'); cab.update({(17,15):'W',(23,15):'W'})
    t.parte(cab)
    return t
PAL={'K':'#0e140a','G':'#6f9a3c','g':'#40621e','L':'#9ac864','N':'#6a4428','n':'#3d2414','M':'#8a5a2b','m':'#5a3815','Q':'#b88050','Y':'#ffe14a','W':'#ffffff'}
salvar('goblin_gate',build(),PAL)
