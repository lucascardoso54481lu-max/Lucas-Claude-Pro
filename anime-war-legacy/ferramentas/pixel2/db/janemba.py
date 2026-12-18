import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JANEMBA (ref.: filme — primeira forma: GORDÃO amarelo-alaranjado gigante, colete ROXO com zíper, cabeça pequena com antenas e
# sorriso de dentes, olhos pequenos, braços curtos e gordos). Pose: barrigão pra frente, um braço erguido abrindo um portal roxo, rindo. ~64px.
def build():
    t=Tela(90,76,ox=6,oy=8)
    perna(t,(26,52),(22,60),(20,66),(9,8),('S','s','T'),('P','p','Q'),-1,10,5)
    perna(t,(44,52),(48,60),(50,66),(9,8),('S','s','T'),('P','p','Q'),1,10,5)
    t.parte(el(35,38,22,20,'S','s','T'))
    t.parte(poly([(17,24),(28,22),(26,48),(15,44)],'P','p','Q')); t.parte(poly([(42,22),(53,24),(55,44),(44,48)],'P','p','Q'))
    px(t,[(26,30),(26,32),(26,34),(43,30),(43,32),(43,34)],'G')
    braco(t,(15,30),(8,36),(8,44),6.4,('S','s','T'),3.6)
    braco(t,(55,28),(62,20),(64,12),6.4,('S','s','T'),3.6)
    t.parte(el(72,6,7,9,'P','p','Q'),contorno=False); t.parte(el(72,6,4,6,'K'),contorno=False)
    t.parte(el(35,14,8,7,'S','s','T'))
    for s in (-1,1): t.parte(linha([(35+s*4,8),(35+s*8,0)],1.6,'S','s'))
    px(t,[(32,12),(38,12)],'K'); px(t,[(31,11),(39,11)],'E')
    t.parte(poly([(30,16),(40,16),(38,19),(32,19)],'K'),contorno=False)
    px(t,[(32,16),(34,16),(36,16),(38,16)],'Y')
    return t
salvar('janemba',build(),pal(S='#ffb84a',s='#c8781a',T='#ffd890',E='#ff3a3a',P='#6a3a9a',p='#3a1a6a',Q='#9a6ad8',G='#ffd23a'),'#c070ff')
