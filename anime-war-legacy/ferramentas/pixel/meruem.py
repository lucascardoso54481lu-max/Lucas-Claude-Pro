import sys
from lib import *
# MERUEM — Rei das formigas: pele verde-oliva, capacete/elmo verde-escuro em cúpula com duas antenas, olhos magenta sem pupila,
# marcas lineares no rosto, corpo magro com placas no peito e ombros, cauda com ferrão longo, capa curta. Pose: em pé, cauda
# erguida atrás em S. ASCENDIDO: pós-Rose — pele cinza/verde mais clara, asas finas, aura roxa venenosa e partículas tóxicas.
evo=len(sys.argv)>1
def corpo(t):
    t.parte(linha([(16,30),(8,32),(4,24),(6,14),(10,10)],2.4,'G','g','V'))
    t.parte(poly([(9,9),(13,6),(11,12)],'P','p'))
    t.parte({**poly([(17,31),(21,31),(20,40),(16,40)],'G','g','V'),**poly([(24,31),(28,31),(29,40),(25,40)],'G','g','V')})
    t.parte({**ret(14,40,21,42,'A','a'),**ret(24,40,31,42,'A','a')})
    tr=poly([(14,18),(31,18),(29,32),(16,32)],'G','g','V')
    tr.update(ret(17,20,28,24,'A','a')); tira(tr,[(22,20),(22,21),(22,22),(22,23),(22,24)],'a')
    tr.update(ret(16,28,29,29,'A','a'))
    t.parte(tr)
    t.parte({**el(14,19,3,2.4,'A','a','B'),**el(31,19,3,2.4,'A','a','B')})
    t.parte(linha([(14,21),(11,26),(13,30)],3,'G','g','V')); t.parte(el(13,30.5,1.8,1.6,'G','g'))
    t.parte(linha([(31,21),(35,24),(38,22)],3,'G','g','V')); t.parte(el(39,22,1.8,1.6,'G','g'))
    cab=el(22,11,7,6,'G','g','V'); cab.update(ret(16,11,28,17,'G','g'))
    cab.update(massa([el(22,7,9,6,'A'),poly([(13,7),(14,15),(16,9)],'A'),poly([(31,7),(30,15),(28,9)],'A')],'A','a','B'))
    tira(cab,[(18,12),(19,12),(20,12),(24,12),(25,12),(26,12)],'K')
    tira(cab,[(18,13),(19,13),(25,13),(26,13)],'E')
    tira(cab,[(17,15),(27,15),(21,16),(22,16),(23,16)],'g')
    t.parte(cab)
    t.parte({**linha([(18,2),(15,-3)],1,'A','a'),**linha([(26,2),(29,-3)],1,'A','a')})
def build():
    if not evo:
        t=Tela(48,46,oy=5); corpo(t); return t
    t=Tela(58,54,oy=8,ox=5)
    t.parte(massa([el(22,24,23,24,'U')],'U','u'),contorno=False)
    t.parte(massa([poly([(14,20),(-4,4),(0,18),(10,26)],'W'),poly([(31,20),(48,4),(45,18),(35,26)],'W')],'W','w','L'))
    corpo(t)
    for x,y in [(0,30),(4,40),(44,32),(40,42),(2,24),(46,26)]: t.parte({(x,y):'R',(x+1,y-1):'r'},contorno=False)
    return t
PAL={'K':'#0a100a','G':'#8aa86a','g':'#5a7442','V':'#b4d090','A':'#3e5a32','a':'#22361a','B':'#6a8a52','P':'#d8d0b0','p':'#8a8270',
     'E':'#e040c0','U':'#4a2060','u':'#301040','W':'#c8e0f0','w':'#8aa8c0','L':'#ffffff','R':'#c060ff','r':'#80ff60'}
if evo: PAL.update({'G':'#a8b4a0','g':'#7a8670','V':'#d0dcc8'})
salvar('meruem_evo' if evo else 'meruem',build(),PAL)
