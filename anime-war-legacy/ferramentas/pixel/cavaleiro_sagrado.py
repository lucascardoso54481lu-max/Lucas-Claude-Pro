import sys
from lib import *
# CAVALEIRO SAGRADO (genérico) — armadura completa de Liones prateada com elmo fechado de viseira em T, pluma vermelha no topo,
# tabardo vermelho com o leão dourado, escudo redondo e espada curta. Desenho próprio: sem rosto (só a fenda escura), ombreiras redondas.
def build():
    t=Tela(50,46,oy=5)
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'A','a'),**poly([(24,31),(29,31),(29,38),(25,38)],'A','a')})
    t.parte({**ret(14,38,21,42,'a','D'),**ret(24,38,31,42,'a','D')})
    tr=poly([(15,18),(30,18),(30,31),(15,31)],'A','a','I'); tr.update(ret(18,20,27,32,'R','r')); tr.update(ret(21,23,24,26,'Y','y'))
    t.parte(tr)
    t.parte(massa([el(14,19,3,2.4,'A'),el(31,19,3,2.4,'A')],'A','a','I'))
    t.parte(linha([(31,21),(35,25)],3,'A','a')); t.parte(linha([(36,25),(43,14)],1.6,'I','a')); t.parte(ret(34,24,38,25,'Y','y'))
    t.parte(el(10,26,5,5.5,'R','r','Y')); t.parte(el(10,26,1.6,1.6,'Y','y'))
    cab=el(22.5,11,7.5,7,'A','a','I'); cab.update(ret(15,11,30,18,'A','a','I'))
    tira(cab,[(x,13) for x in range(17,29)],'D'); tira(cab,[(22,14),(23,14),(22,15),(23,15),(22,16),(23,16)],'D')
    t.parte(cab)
    t.parte(poly([(21,4),(25,4),(28,-2),(22,-1)],'R','r'))
    return t
PAL={'K':'#0e1016','A':'#b8c0cc','a':'#6a7280','I':'#eef2f8','D':'#1a1c24','R':'#c62838','r':'#7a1018','Y':'#e0b030','y':'#9a7010'}
salvar('cavaleiro_sagrado',build(),PAL)
