import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# LEORIO (ref.: anime 2011 — alto, cabelo preto curto espetado, ÓCULOS redondos escuros pequenos, TERNO azul-escuro, GRAVATA vermelha?
# (azul) e camisa branca, MALETA de médico). Pose: o soco-portal: enfia o punho num PORTAL de aura no chão e o punho sai do outro lado,
# a maleta na outra mão. ~62px.
def build():
    t=Tela(90,70,ox=6,oy=8)
    perna(t,(22,40),(17,50),(14,60),(6,5.4),('C','c','D'),('B','b','V'),-1)
    perna(t,(30,40),(35,50),(38,60),(6,5.4),('C','c','D'),('B','b','V'),1)
    t.parte(poly([(17,16),(35,16),(37,42),(15,42)],'C','c','D'))
    t.parte(poly([(23,16),(29,16),(27,26),(25,26)],'W','w'))
    t.parte(poly([(25,17),(27,17),(27,30),(26,32),(25,30)],'R','r'))
    braco(t,(18,19),(12,28),(12,36),4.4,('C','c','D'))
    t.parte(ret(6,36,18,44,'N','n','O')); t.parte(ret(10,34,14,36,'N','n'))
    braco(t,(34,19),(42,26),(46,34),4.4,('C','c','D'))
    t.parte(el(48,38,6,2,'P','p'),contorno=False)
    t.parte(el(72,16,6,2,'P','p'),contorno=False); t.parte(el(72,10,3,3.4,'S','s','T')); t.parte(linha([(72,14),(72,16)],2,'S','s'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    for dx in (-2.5,3): t.parte(el(26+dx,9,1.8,1.4,'K'))
    px(t,[(25,13),(26,13),(27,13)],'m')
    t.parte(poly([(19,6),(18,0),(21,-4),(26,-3),(30,-6),(34,-2),(34,6),(31,2),(22,2)],'H','h','M'))
    return t
salvar('leorio',build(),pal(H='#16141e',h='#000000',M='#3a3448',C='#1e2a4a',c='#0e1628',D='#344468',W='#f4f4f8',w='#a8a8b8',R='#2a5ab0',r='#163a70',
     N='#6a3a1a',n='#3a1a0a',O='#8a5a30',B='#2a2a34',b='#121218',V='#40404c',P='#7ad8ff',p='#2a8ad8'),'#7ad8ff')
