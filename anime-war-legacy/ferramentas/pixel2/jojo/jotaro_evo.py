import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JOTARO ★ (ref.: com STAR PLATINUM atrás — o stand musculoso de pele ROXA, cabelo preto longo esvoaçante, faixa vermelha na testa,
# ombreiras e cachecol, socando ORA ORA com vários punhos borrados; Jotaro na frente com o boné e o gakuran). ~70px.
def build():
    t=Tela(100,80,ox=8,oy=6)
    # star platinum
    t.parte(poly([(34,10),(28,4),(30,-2),(38,-6),(46,-4),(52,0),(54,8),(48,6)],'H','h','I'))
    t.parte(poly([(32,14),(56,14),(54,40),(36,40)],'P','p','Q'))
    t.parte(el(44,8,6,7,'P','p','Q')); px(t,[(41,8),(42,8),(46,8),(47,8)],'A'); t.parte(ret(38,3,50,5,'R','r'))
    t.parte(poly([(30,12),(38,12),(38,18),(30,18)],'G','g')); t.parte(poly([(50,12),(58,12),(58,18),(50,18)],'G','g'))
    for (y,x) in ((14,74),(22,80),(30,72),(18,66),(26,86)):
        t.parte(linha([(54,y),(x-6,y)],4,'P','p','Q'),contorno=False); t.parte(el(x-4,y,3.4,3,'P','p','Q'))
    # jotaro
    perna(t,(22,52),(18,62),(15,72),(6,5.4),('C','c','D'),('B','b','V'),-1)
    perna(t,(30,52),(34,62),(37,72),(6,5.4),('C','c','D'),('B','b','V'),1)
    t.parte(poly([(16,28),(35,28),(40,64),(31,58),(21,58),(11,64)],'C','c','D'))
    t.parte(poly([(22,30),(29,30),(28,46),(23,46)],'N','n'))
    t.parte(ret(19,46,32,49,'G','g'))
    braco(t,(18,31),(14,40),(18,48),4.4,('C','c','D'))
    braco(t,(33,31),(38,38),(34,46),4.4,('C','c','D'))
    t.parte(poly([(18,25),(33,25),(34,31),(17,31)],'C','c','D'))
    t.parte(ret(22,23,29,27,'S','s'))
    rosto(t,25.5,19,6.4,7,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(17,16),(19,9),(25,7),(32,9),(34,16),(36,18),(30,16),(22,16),(16,19)],'C','c','D'))
    t.parte(ret(21,11,27,14,'G','g'))
    return t
salvar('jotaro_evo',build(),pal(E='#2a9a8a',C='#1e1e2a',c='#0a0a14',D='#383848',N='#2a5a4a',n='#163a2a',G='#ffd23a',g='#a08010',
     H='#1e1a2a',h='#0a0810',I='#3a3448',B='#2a2a34',b='#121218',V='#40404c',P='#8a5ad8',p='#4a2a9a',Q='#b48cff',A='#2ae8e8',R='#d02a2a',r='#801010'),'#b48cff')
