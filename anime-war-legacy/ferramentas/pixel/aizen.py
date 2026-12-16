import sys
from lib import *
# AIZEN — cabelo castanho penteado para trás com uma mecha na testa, olhos castanhos frios, sorriso calmo, roupa branca de
# Hueco Mundo com faixa roxa, Kyōka Suigetsu. Base: segurando Kyōka Suigetsu baixa, a outra mão erguida com hipnose (borboletas).
# ASCENDIDO: fusão com Hōgyoku — corpo branco, cabelo longo, Hōgyoku roxo no peito, três pares de asas brancas recortadas, sem espada.
evo=len(sys.argv)>1
def build():
    t=Tela(52,50,oy=6)
    if evo:
        for lado in (-1,1):
            cx=26
            for i,(dx,dy) in enumerate([(14,-6),(18,2),(14,10)]):
                x=cx+lado*dx
                t.parte(poly([(cx+lado*6,20+dy//2),(x,12+dy),(x+lado*4,16+dy),(x,20+dy)],'W','w','A'))
    t.parte(massa([poly([(16,20),(36,20),(38,40),(14,40)],'C')],'C','c','A'))
    t.parte({**poly([(17,31),(24,31),(23,40),(16,40)],'C','c','A'),**poly([(28,31),(35,31),(36,40),(29,40)],'C','c','A')})
    t.parte({**ret(15,40,23,43,'X' if not evo else 'C','x' if not evo else 'c'),**ret(28,40,37,43,'X' if not evo else 'C','x' if not evo else 'c')})
    tr=poly([(18,20),(34,20),(35,31),(17,31)],'C','c','A')
    if evo: tr.update(el(26,25,2.4,2.4,'P','p','Q')); tr.update({(25,24):'Q'})
    else: tr.update(ret(17,29,35,30,'P','p')); tr.update(poly([(23,20),(29,20),(26,23)],'X','x'))
    t.parte(tr)
    if evo:
        t.parte({**linha([(34,22),(40,19),(43,15)],3.2,'C','c','A'),**el(43,14,1.8,1.8,'T','t')})
        t.parte({**linha([(18,22),(12,19),(9,15)],3.2,'C','c','A'),**el(9,14,1.8,1.8,'T','t')})
    else:
        t.parte({**linha([(36,40),(36,27)],1.2,'B','b','A'),**ret(35,26,37,26,'Y'),**ret(36,23,36,25,'X')})
        t.parte({**linha([(34,22),(36,24)],3.2,'C','c','A'),**el(36,25,1.8,1.8,'S','s')})
        t.parte({**linha([(18,22),(13,19),(12,14)],3.2,'C','c','A'),**el(12,13,1.8,1.8,'S','s')})
        for x,y in [(8,8),(14,5),(6,13)]: t.parte({(x,y):'P',(x+1,y):'P',(x,y+1):'Q',(x+1,y+1):'Q'},contorno=False)
    if evo: cab=massa([el(26,10,8.5,7,'H'),ret(17,10,20,24,'H'),ret(32,10,35,24,'H')],'H','h','I')
    else: cab=massa([el(26,9,8.5,7,'H')],'H','h','I')
    sk,ss=('T','t') if evo else ('S','s')
    face=ret(19,9,33,17,sk,ss); face.update(ret(20,18,32,18,sk,ss)); cab.update(face)
    cab.update(massa([poly([(18,8),(34,8),(34,9),(26,9),(25,13),(23,9),(18,10)],'H')],'H','h','I'))
    tira(cab,[(21,12),(22,12),(23,12),(29,12),(30,12),(31,12)],'K')
    olhos(cab,[(22,13),(29,13)],'P' if evo else 'E','W',1,2)
    tira(cab,[(24,16),(25,16),(26,16),(27,16),(28,15),(23,15)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e14',**SK,'H':'#8a5a3a','h':'#5a361e','I':'#b88a62','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff','X':'#1c1c24','x':'#0c0c10',
     'P':'#7a3ab8','p':'#4a1a7a','Q':'#c89aff','B':'#c8d0e0','b':'#6a7490','Y':'#d8b040','E':'#6a3a1a','W':'#ffffff','w':'#b8b4d0','M':'#8a4a3a',
     'S2':'#f0ecf4','s2':'#c0b8cc'}
if evo: PAL.update({'S2':'#f6d2b6','s2':'#d9a98a','W':'#ece4ff','w':'#9a86d0'})
PAL={k.replace('S2','T').replace('s2','t'):v for k,v in PAL.items()}
salvar('aizen_evo' if evo else 'aizen',build(),PAL)
