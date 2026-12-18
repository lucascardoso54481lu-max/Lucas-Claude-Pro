import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GIORNO ★ (ref.: com GOLD EXPERIENCE REQUIEM — o stand DOURADO com elmo de joaninhas, a FLECHA na testa, corpo esguio de detalhes
# pretos; Giorno na frente com o terno rosa, braço estendido). ~70px.
def build():
    t=Tela(96,80,ox=8,oy=8)
    t.parte(poly([(34,14),(54,14),(52,40),(36,40)],'W','w','Z'))
    for y in (20,28,34): t.parte(linha([(37,y),(51,y)],1,'w'),contorno=False)
    t.parte(el(44,8,6,7,'W','w','Z')); px(t,[(41,9),(47,9)],'A')
    t.parte(poly([(44,-2),(47,4),(41,4)],'L','l','A')); t.parte(linha([(44,4),(44,-8)],1.2,'L','l'))
    for x in (39,49): t.parte(el(x,3,1.6,1.4,'R','r'))
    braco(t,(52,18),(62,16),(70,12),4,('W','w','Z'),2.6,('W','w','Z'))
    t.parte(el(76,10,3,3,'Z'),contorno=False)
    perna(t,(22,50),(17,60),(14,70),(6,5.4),('M','m','N'),('B','b','V'),-1)
    perna(t,(29,50),(34,60),(37,70),(6,5.4),('M','m','N'),('B','b','V'),1)
    t.parte(poly([(17,28),(34,28),(36,52),(16,52)],'M','m','N'))
    t.parte(poly([(22,30),(25.5,34),(29,30),(29,36),(25.5,40),(22,36)],'S','s','T'))
    braco(t,(18,31),(12,38),(14,44),4,('M','m','N'))
    braco(t,(33,31),(42,28),(50,26),4,('M','m','N'))
    t.parte(ret(23,24,29,28,'S','s'))
    rosto(t,26,20,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,22),(18,14),(22,10),(30,10),(34,14),(34,22),(31,16),(26,14),(21,16)],'H','h','I'))
    for x in (21,26,31): t.parte(el(x,11,2,1.8,'H','h','I'))
    return t
salvar('giorno_evo',build(),pal(E='#2a8a9a',h='#c89a10',H='#ffe04a',I='#fff8b0',M='#ff8ab4',m='#c0507a',N='#ffc0d4',B='#6a3a4a',b='#3a1a2a',V='#8a5a6a',
     W='#ffd84a',w='#b8900a',Z='#fff6c0',A='#2ae8e8',L='#d8dce6',l='#7a8090',R='#d02a2a',r='#801010'),'#fff08a')
