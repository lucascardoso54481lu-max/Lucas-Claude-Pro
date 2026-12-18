import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# PET SHOP (ref.: Stardust Crusaders — FALCÃO marrom de olhar cruel, bico amarelo curvo, peito claro rajado, garras abertas; o stand
# HORUS cria ESPINHOS DE GELO). Pose: mergulhando com as asas abertas, garras pra frente, estacas de gelo voando na frente. ~44px.
def build():
    t=Tela(76,52,ox=6,oy=6)
    t.parte(poly([(26,14),(6,2),(0,6),(4,10),(2,14),(8,16),(6,20),(16,22),(28,22)],'N','n','O'))
    t.parte(poly([(34,14),(50,2),(58,4),(54,10),(58,14),(50,18),(36,22)],'N','n','O'))
    t.parte(el(32,22,9,8,'N','n','O'))
    t.parte(el(33,25,5,5,'W','w')); px(t,[(31,24),(34,26),(32,28)],'n')
    t.parte(poly([(26,28),(32,30),(30,38),(24,34)],'N','n'))
    t.parte(el(38,12,5.6,5.2,'N','n','O'))
    px(t,[(39,11),(40,11)],'R'); px(t,[(38,10),(39,10),(40,10)],'K')
    t.parte(poly([(42,12),(48,13),(46,17),(43,15)],'G','g'))
    for dx in (0,4): t.parte(linha([(30+dx,30),(34+dx,36),(37+dx,36)],1.4,'G','g'))
    for (x,y) in ((56,22),(62,28),(52,30)): t.parte(poly([(x-4,y-1),(x+6,y),(x-4,y+2)],'I','i','A'))
    return t
salvar('pet_shop',build(),pal(N='#7a4a2a',n='#4a2a14',O='#a87a4a',W='#f0e8d0',w='#a89c80',R='#d02a2a',G='#ffd23a',g='#a08010',I='#bfefff',i='#5ab0e0',A='#ffffff'),'#9ae8ff')
