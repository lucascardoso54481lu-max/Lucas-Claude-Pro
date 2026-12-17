import sys
from lib import *
# ESTAROSSA — cabelo prata-acinzentado longo e espetado caindo até as costas, pele morena, olhos escuros frios, marca de demônio na
# testa; roupa preta de gola alta com casaco aberto, calça preta e botas; uma lâmina de trevas roxa na mão. Pose: um passo à frente.
# ASCENDIDO: MAEL — o arcanjo: cabelo branco brilhante, casaco branco de botões, quatro asas brancas abertas e um pequeno sol dourado na mão.
# Desenho próprio: mechas pontudas do cabelo caem dos dois lados do corpo; na forma Mael as cores invertem (preto → branco).
evo=len(sys.argv)>1
def corpo(t,g):
    C,c,Ci=('C','c','Q') if not g else ('W','w','I')
    H,h,M=('H','h','M') if not g else ('N','n','I')
    t.parte(massa([poly([(13,8),(31,8),(34,30),(30,26),(28,32),(16,32),(14,26),(10,30)],H)],H,h,M))
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],C,c),**poly([(24,31),(29,31),(29,38),(25,38)],C,c)})
    t.parte({**ret(14,38,21,42,'O','o'),**ret(24,38,31,42,'O','o')})
    tr=poly([(15,18),(30,18),(31,32),(14,32)],C,c,Ci)
    tr.update(ret(20,18,25,31,'B' if not g else 'Y','b' if not g else 'y'))
    if g:
        for y in (21,24,27,30): tr.update({(19,y):'Y',(26,y):'Y'})
    t.parte(tr)
    t.parte(linha([(15,20),(12,26),(14,30)],3,C,c,Ci)); t.parte(el(14,30.5,1.8,1.6,'T','t'))
    t.parte(linha([(30,20),(34,23),(36,21)],3,C,c,Ci)); t.parte(el(37,21,1.9,1.8,'T','t'))
    if not g:
        t.parte(poly([(37,20),(47,8),(44,16),(39,23)],'P','p','L'))
    else:
        t.parte(el(41,17,3.4,3.4,'Y','y','I'),contorno=False)
        for x,y in [(41,11),(47,17),(41,23),(35,15)]: t.parte({(x,y):'Y'},contorno=False)
    cab=el(22,11,7.5,7,'T','t'); cab.update(ret(15,11,29,17,'T','t'))
    cab.update(massa([el(22,7,9.5,4.5,H),poly([(14,8),(10,18),(16,12)],H),poly([(30,8),(34,18),(28,12)],H),
                      poly([(14,9),(16,13),(18,10),(20,13),(22,10),(24,13),(26,10),(28,13),(30,9)],H),poly([(13,7),(17,1),(22,2),(27,1),(31,7)],H)],H,h,M))
    if not g: tira(cab,[(22,10),(21,11),(23,11),(22,12)],'D')
    tira(cab,[(17,13),(18,13),(19,13),(25,13),(26,13),(27,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E' if not g else 'G','W',2,2)
    tira(cab,[(21,17),(22,17)],'t')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(52,46,oy=6); corpo(t,False); return t
    t=Tela(64,58,oy=12,ox=7); fx=Tela(64,58,oy=12,ox=7)
    for lado in (-1,1):
        for k,(dy,ln) in enumerate([(0,24),(10,20)]):
            cx=22; asa=[(cx+lado*5,16+dy),(cx+lado*ln,0+dy),(cx+lado*(ln+3),6+dy),(cx+lado*(ln-2),12+dy),(cx+lado*(ln+1),16+dy),(cx+lado*8,22+dy)]
            fx.parte(poly(asa,'I','A'))
    corpo(t,True)
    return sobrepor(fx,t)
PAL={'K':'#0c0a10','T':'#c8946a','t':'#8a5e3e','H':'#a8aab8','h':'#6a6c7c','M':'#d8dae6','C':'#1e1a24','c':'#0e0c12','Q':'#3e3848','B':'#3a2a4a','b':'#22182e',
     'O':'#1a161e','o':'#0a080c','E':'#3a2a3a','W':'#f4f4f8','w':'#b0b4c8','I':'#ffffff','N':'#f4f4ff','n':'#c0c4dc','Y':'#ffd54f','y':'#c8a020',
     'P':'#7a3ac8','p':'#3e1a7a','L':'#c8a0ff','D':'#120810','G':'#e0b040','A':'#c8d0e8'}
salvar('estarossa_evo' if evo else 'estarossa',build(),PAL)
