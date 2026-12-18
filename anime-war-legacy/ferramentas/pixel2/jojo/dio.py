import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# DIO (ref.: Stardust Crusaders — cabelo LOIRO volumoso, faixa VERDE na testa com coração, jaqueta AMARELA curta sem mangas com
# coração nos joelhos, top preto, calça amarela/preta, olhos vermelhos-dourados de vampiro, batom verde). Pose: a pose de JOJO arrogante:
# inclinado pra trás, um braço erguido em garra sobre a cabeça, o outro apontando pra baixo. ~62px.
def build():
    t=Tela(80,72,ox=8,oy=10)
    perna(t,(22,38),(15,48),(12,58),(6,5.4),('Y','y','O'),('Y','y','O'),-1)
    perna(t,(29,38),(34,48),(37,58),(6,5.4),('Y','y','O'),('Y','y','O'),1)
    for (x,y) in ((15,47),(34,47)): t.parte(el(x,y,2.4,2,'G','g'))
    t.parte(poly([(19,16),(33,16),(34,38),(18,38)],'B','b'))
    t.parte(poly([(15,15),(22,15),(22,30),(16,30)],'Y','y','O')); t.parte(poly([(30,15),(37,15),(36,30),(30,30)],'Y','y','O'))
    t.parte(ret(18,34,34,37,'G','g'))
    braco(t,(18,18),(11,10),(13,2),4.2,('S','s','T'))
    for dx in (-2,0,2): px(t,[(13+dx,-1),(13+dx,-2)],'G')
    braco(t,(34,18),(40,26),(42,34),4.2,('S','s','T'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='R',boca=False,sobr='K')
    px(t,[(25,13),(26,13),(27,13)],'G')
    t.parte(poly([(17,10),(17,2),(21,-3),(27,-4),(33,-2),(36,3),(36,11),(33,6),(30,3),(24,3),(20,6)],'H','h','M'))
    px(t,[(22,0),(27,-2),(31,0)],'M')
    t.parte(ret(19,2,34,4,'G','g')); px(t,[(26,3)],'R')
    return t
salvar('dio',build(),pal(S='#f4dcc0',s='#c0a088',T='#fff0e0',R='#d02a2a',H='#ffe04a',h='#c89a10',M='#fff8b0',Y='#ffd23a',y='#a08010',O='#fff08a',
     B='#1e1e24',b='#0a0a10',G='#3aa84a',g='#1e6a2a'),'#ffd23a')
