import sys
from lib import *
# IGRIS (sombra) — cavaleiro de armadura negra-arroxeada com detalhes afiados, elmo com fenda de olhos roxos brilhando,
# penacho vermelho longo, capa vermelha, espada longa. Base: espada apontada para baixo em guarda, capa caindo atrás.
# ASCENDIDO: Comandante Vermelho-Sangue — armadura vermelha com bordas douradas, olhos brancos, espada erguida em duas mãos acima da cabeça.
evo=len(sys.argv)>1
def build():
    t=Tela(48,50,oy=8)
    t.parte(massa([poly([(13,19),(31,19),(36,40),(8,40)],'R')],'R','r','Q'))
    t.parte({**poly([(14,31),(20,31),(19,40),(13,40)],'P','p','Z'),**poly([(24,31),(30,31),(31,40),(25,40)],'P','p','Z')})
    t.parte({**ret(12,40,20,43,'P','p'),**ret(24,40,32,43,'P','p')})
    tr=poly([(14,19),(30,19),(31,32),(13,32)],'P','p','Z'); tr.update(poly([(18,21),(26,21),(22,27)],'p'))
    if evo: tr.update({**ret(14,19,30,19,'Y'),**ret(13,31,31,31,'Y')})
    t.parte(tr)
    t.parte(massa([poly([(9,19),(15,17),(16,23),(10,24)],'P')],'P','p','Z')); t.parte(massa([poly([(35,19),(29,17),(28,23),(34,24)],'P')],'P','p','Z'))
    if evo:
        t.parte({**linha([(31,24),(46,2)],1.6,'B','b','A'),**linha([(28,26),(34,22)],1,'Y','y')})
        t.parte({**linha([(15,21),(20,26),(29,25)],3,'P','p','Z')}); t.parte({**linha([(29,21),(33,24),(31,25)],3,'P','p','Z'),**el(30.5,25,1.8,1.8,'P','p')})
    else:
        t.parte({**linha([(36,23),(36,44)],1.4,'B','b','A'),**ret(34,22,38,22,'Y','y')})
        t.parte({**linha([(30,22),(34,24),(36,22)],3,'P','p','Z'),**el(36,21,1.8,1.8,'P','p')})
        t.parte({**linha([(14,22),(10,27),(11,31)],3,'P','p','Z'),**el(11,31,1.8,1.8,'P','p')})
    cab=massa([el(22,10,7,7,'P'),ret(15,10,29,17,'P')],'P','p','Z')
    cab.update(ret(16,11,28,12,'X')); cab.update({(18,11):'E',(19,11):'E',(25,11):'E',(26,11):'E'})
    cab.update(ret(21,13,23,17,'p')); tira(cab,[(17,14),(27,14),(18,15),(26,15)],'X')
    if evo: cab.update({**ret(15,9,29,9,'Y')})
    t.parte(cab)
    t.parte(massa([poly([(21,4),(24,-2),(34,0),(40,10),(30,4),(24,5)],'R')],'R','r','Q'))
    return t
PAL={'K':'#0e0a14','P':'#2a2638','p':'#141220','Z':'#4a4462','X':'#06050a','E':'#b07aff','R':'#c62828','r':'#7a1010','Q':'#ff5a4a','B':'#c8c8e0','b':'#6a6a90','A':'#ffffff','Y':'#d8b040','y':'#8a6a18'}
if evo: PAL.update({'P':'#9a1a22','p':'#5a0a10','Z':'#d0404a','E':'#ffffff','R':'#7a0a10','r':'#400408','Q':'#c02030'})
salvar('igris_evo' if evo else 'igris',build(),PAL)
