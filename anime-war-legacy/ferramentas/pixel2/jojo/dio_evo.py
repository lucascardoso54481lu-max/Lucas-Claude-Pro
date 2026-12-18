import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DIO ★ (ref.: com THE WORLD atrás — o stand DOURADO musculoso com máscara de capacete, tubos nas costas, coração e símbolos no corpo,
# socando MUDA MUDA; Dio na frente de braços cruzados, rindo, a faca na mão). ~70px.
def build():
    t=Tela(100,80,ox=8,oy=6)
    t.parte(poly([(32,14),(56,14),(54,40),(36,40)],'W','w','Z'))
    t.parte(el(44,8,6,7,'W','w','Z')); t.parte(ret(38,8,50,11,'g')); px(t,[(41,9),(47,9)],'A')
    for s in (-1,1): t.parte(linha([(44+s*6,4),(44+s*12,0),(44+s*14,6)],1.6,'W','w'))
    t.parte(el(44,22,2,2,'G','g'))
    for (y,x) in ((16,76),(24,82),(32,72),(20,68)):
        t.parte(linha([(54,y),(x-6,y)],4,'W','w','Z'),contorno=False); t.parte(el(x-4,y,3.4,3,'W','w','Z'))
    perna(t,(22,52),(15,62),(12,72),(6,5.4),('Y','y','O'),('Y','y','O'),-1)
    perna(t,(29,52),(34,62),(37,72),(6,5.4),('Y','y','O'),('Y','y','O'),1)
    t.parte(poly([(19,30),(33,30),(34,52),(18,52)],'B','b'))
    t.parte(poly([(15,29),(22,29),(22,44),(16,44)],'Y','y','O')); t.parte(poly([(30,29),(37,29),(36,44),(30,44)],'Y','y','O'))
    t.parte(ret(18,48,34,51,'G','g'))
    braco(t,(18,33),(28,40),(34,36),4.2,('S','s','T'))
    braco(t,(34,33),(24,38),(18,36),4.2,('S','s','T'))
    lamina(t,(35,35),(42,28),1,('L','l','A'),2)
    t.parte(ret(23,26,29,30,'S','s'))
    rosto(t,26,22,6.2,6.8,olhos=(-2.5,3),oy=0,olho='R',boca=False,sobr='K')
    px(t,[(24,27),(25,28),(26,28),(27,28),(28,27)],'K')
    t.parte(poly([(17,24),(17,16),(21,11),(27,10),(33,12),(36,17),(36,25),(33,20),(30,17),(24,17),(20,20)],'H','h','M'))
    t.parte(ret(19,16,34,18,'G','g'))
    return t
salvar('dio_evo',build(),pal(S='#f4dcc0',s='#c0a088',T='#fff0e0',R='#d02a2a',H='#ffe04a',h='#c89a10',M='#fff8b0',Y='#ffd23a',y='#a08010',O='#fff08a',
     B='#1e1e24',b='#0a0a10',G='#3aa84a',g='#1e6a2a',W='#ffd84a',w='#b8900a',Z='#fff0a0',A='#2ae8e8',L='#d8dce6',l='#7a8090'),'#ffd23a')
