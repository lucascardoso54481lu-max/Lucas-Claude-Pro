import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GALAND (ref.: anime, Dez Mandamentos — guerreiro demônio em ARMADURA VERMELHO-escura grossa com ombreiras de espinhos, elmo de
# CHIFRES e fenda dos olhos, a HALBERDA/lança longa, marcas). Pose: CRITICAL OVER — lança erguida acima do ombro, a armadura
# inchando, passo largo. ~66px.
def build():
    t=Tela(96,78,ox=8,oy=14)
    t.parte(linha([(46,40),(76,-12)],2.4,'N','n')); t.parte(poly([(72,-12),(80,-22),(84,-10),(78,-6)],'L','l','A'))
    t.parte(poly([(70,-8),(78,-2),(74,0)],'L','l'))
    perna(t,(26,42),(18,52),(15,62),(8,7),('R','r','Q'),('R','r','Q'),-1,10,5)
    perna(t,(38,42),(46,52),(49,62),(8,7),('R','r','Q'),('R','r','Q'),1,10,5)
    t.parte(poly([(18,14),(46,14),(44,44),(20,44)],'R','r','Q'))
    t.parte(linha([(32,16),(32,40)],1.4,'G'),contorno=False)
    for s in (-1,1): t.parte(poly([(32+s*12,12),(32+s*24,8),(32+s*22,20),(32+s*12,20)],'R','r','Q')); t.parte(poly([(32+s*20,10),(32+s*26,2),(32+s*24,12)],'W','w'))
    braco(t,(20,20),(12,30),(14,38),6,('R','r','Q'),3.4,('R','r','Q'))
    braco(t,(44,20),(50,30),(50,34),6,('R','r','Q'),3.4,('R','r','Q'))
    t.parte(el(32,6,7,8,'R','r','Q'))
    t.parte(ret(27,5,37,7,'K')); px(t,[(29,6),(35,6)],'Y')
    for s in (-1,1): t.parte(linha([(32+s*5,0),(32+s*10,-6),(32+s*8,-12)],2,'W','w'))
    return t
salvar('galand',build(),pal(R='#a01a2a',r='#5a0a14',Q='#d04a5a',G='#ffd23a',W='#f0ead8',w='#a8a090',Y='#ffd23a',N='#3a2a1a',n='#140a04',L='#c8ccd8',l='#6a7080',A='#ffffff'),'#ff4a4a')
