import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# YOUPI (ref.: Guarda Real — GIGANTE de pele MARROM-arroxeada, careca com olhos pequenos e cara de touro, chifrinhos, colete
# aberto, corpo enorme que transforma os braços em LÂMINAS e bocas; listras). Pose: avançando com um braço virando uma lâmina
# gigante, o outro punho no chão, a boca aberta. ~70px.
def build():
    t=Tela(100,80,ox=6,oy=8)
    perna(t,(26,48),(18,58),(16,68),(10,9),('S','s','T'),('S','s','T'),-1,11,5)
    perna(t,(42,48),(50,58),(52,68),(10,9),('S','s','T'),('S','s','T'),1,11,5)
    t.parte(poly([(14,16),(50,14),(52,50),(16,50)],'S','s','T'))
    for y in (24,32,40): t.parte(linha([(22,y),(44,y)],1,'s'),contorno=False)
    t.parte(poly([(14,16),(24,16),(22,46),(14,46)],'P','p','Q')); t.parte(poly([(42,15),(51,14),(52,46),(44,46)],'P','p','Q'))
    braco(t,(16,22),(6,34),(6,46),8,('S','s','T'),4.6)
    braco(t,(48,20),(60,22),(68,18),8,('S','s','T'),4.6)
    t.parte(poly([(70,12),(96,4),(98,8),(76,24)],'L','l','A'))
    t.parte(el(32,8,9,8,'S','s','T'))
    for s in (-1,1): t.parte(poly([(32+s*6,2),(32+s*9,-4),(32+s*9,3)],'W','w'))
    px(t,[(28,6),(29,6),(35,6),(36,6)],'K')
    t.parte(poly([(26,11),(38,11),(36,15),(28,15)],'K'),contorno=False); px(t,[(28,11),(31,11),(34,11),(36,11)],'W')
    return t
salvar('youpi',build(),pal(S='#a07060',s='#6a4438',T='#c89480',P='#3a2a3a',p='#1a1018',Q='#5a4a5a',W='#f0ead8',w='#a8a090',L='#c09080',l='#7a5040',A='#e8c0a8'),'#ff6a4a')
