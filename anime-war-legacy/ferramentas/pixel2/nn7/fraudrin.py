import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# FRAUDRIN (ref.: anime, Dez Mandamentos — DEMÔNIO gigante de pele CINZA-arroxeada, cabeça com um único CHIFRE grosso, olhos
# vermelhos, boca de dentes, corpo musculoso com placas e marcas, mãos enormes). Pose: avançando com o punho gigante pra trás pronto pra
# esmagar, o outro braço apoiado no chão. ~72px.
def build():
    t=Tela(96,84,ox=6,oy=12)
    perna(t,(28,48),(20,58),(17,68),(10,9),('S','s','T'),('S','s','T'),-1,11,5)
    perna(t,(42,48),(50,58),(53,68),(10,9),('S','s','T'),('S','s','T'),1,11,5)
    t.parte(poly([(16,16),(52,14),(54,50),(18,50)],'S','s','T'))
    for (a,b) in [((24,20),(30,30)),((44,20),(40,30)),((30,38),(42,38))]: t.parte(linha([a,b],1.4,'K'),contorno=False)
    braco(t,(18,22),(8,34),(8,46),8,('S','s','T'),4.6)
    braco(t,(52,20),(64,12),(70,4),8,('S','s','T'),5)
    t.parte(el(36,8,9,8,'S','s','T'))
    t.parte(poly([(34,2),(36,-12),(40,2)],'W','w'))
    px(t,[(32,6),(33,6),(39,6),(40,6)],'R')
    t.parte(poly([(30,11),(42,11),(40,15),(32,15)],'K'),contorno=False); px(t,[(32,11),(35,11),(38,11),(40,11)],'W')
    return t
salvar('fraudrin',build(),pal(S='#8a7a9a',s='#5a4a6a',T='#b0a0c0',R='#ff2a2a',W='#f0ead8',w='#a8a090'),'#ff4a4a')
