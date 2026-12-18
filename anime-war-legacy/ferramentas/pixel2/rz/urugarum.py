import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# URUGARUM (ref.: anime, Ulgarm — o lobo-fera da floresta: cão PRETO de pelo eriçado, CHIFRE na testa que brilha, olhos vermelhos,
# boca cheia de dentes, cauda longa). Pose: inimigo correndo de quatro, cabeça baixa, rosnando. ~40px.
def build():
    t=Tela(72,46,ox=6,oy=8)
    t.parte(linha([(10,16),(4,10),(0,6)],[3,2],'P','p','Q'))
    perna(t,(14,24),(10,30),(8,34),(3.6,3),('P','p','Q'),('P','p','Q'),-1,5,3)
    perna(t,(20,24),(24,30),(26,34),(3.6,3),('P','p','Q'),('P','p','Q'),1,5,3)
    perna(t,(36,24),(32,30),(30,34),(3.6,3),('P','p','Q'),('P','p','Q'),-1,5,3)
    perna(t,(42,24),(46,30),(48,34),(3.6,3),('P','p','Q'),('P','p','Q'),1,5,3)
    t.parte(poly([(10,12),(18,8),(40,10),(46,16),(44,26),(12,26)],'P','p','Q'))
    for x in (16,22,28,34): t.parte(poly([(x,10),(x+2,4),(x+4,10)],'P','p'))
    t.parte(el(52,16,7,6,'P','p','Q')); t.parte(poly([(56,16),(64,18),(56,22)],'P','p','Q'))
    t.parte(linha([(57,20),(63,19)],1,'K'),contorno=False); px(t,[(58,19),(60,19),(62,19)],'W')
    px(t,[(53,13),(54,13)],'R'); t.parte(poly([(50,10),(54,2),(56,10)],'Y','y'))
    return t
salvar('urugarum',build(),pal(P='#2a2434',p='#121018',Q='#4a4258',R='#ff2a2a',W='#f0ead8',Y='#c8a0ff',y='#7a4ad8'),'#c8a0ff')
