import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# PITOU (ref.: Guarda Real — menina-GATO de cabelo BRANCO cacheado curto, ORELHAS de gato, olhos VERMELHOS de pupila fina, rabo
# longo, roupa de shorts e camiseta folgada com laço, joelheiras/patas). Pose: agachada de quatro, garra erguida, rabo em S, sorriso
# de gato. ~48px.
def build():
    t=Tela(72,56,ox=8,oy=8)
    t.parte(linha([(12,32),(4,26),(6,16),(2,10)],[2.4,2,1.6],'W','w','Y'))
    perna(t,(18,30),(10,36),(8,44),(5,4.4),('S','s','T'),('W','w','Y'),-1)
    perna(t,(24,30),(32,36),(34,44),(5,4.4),('S','s','T'),('W','w','Y'),1)
    t.parte(poly([(13,28),(27,28),(28,33),(12,33)],'P','p','Q'))
    t.parte(poly([(14,14),(27,14),(28,30),(13,30)],'C','c','D'))
    t.parte(poly([(18,14),(23,14),(20.5,18)],'R','r'))
    braco(t,(15,17),(10,24),(12,30),3.6,('C','c','D'))
    braco(t,(26,17),(34,14),(38,8),3.6,('C','c','D'))
    for dx in (-2,0,2): t.parte(linha([(38+dx,6),(39+dx,2)],1,'Y','w'))
    t.parte(ret(18,10,24,14,'S','s'))
    rosto(t,21,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='R',boca=False,larg=3)
    px(t,[(19,10),(20,11),(21,10),(22,11),(23,10)],'m')
    t.parte(poly([(14,6),(13,0),(16,-3),(21,-4),(26,-3),(29,0),(28,6),(25,2),(21,1),(17,2)],'W','w','Y'))
    for x in (15,27): t.parte(poly([(x-2,-1),(x,-7),(x+2,-1)],'W','w','Y'))
    px(t,[(15,-3),(27,-3)],'P')
    return t
salvar('pitou',build(),pal(R='#e8202a',W='#f4f2f6',w='#a8a4b4',Y='#ffffff',C='#3a3a4a',c='#1e1e28',D='#5a5a6a',P='#e88ab0',p='#a04a70',Q='#ffc0d8',r='#801010'),'#ff6a8a')
