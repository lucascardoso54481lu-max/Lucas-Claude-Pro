import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KILLUA (ref.: anime 2011 — cabelo BRANCO-prateado fofo em mechas, olhos AZUIS felinos, camiseta branca larga de mangas longas
# sobre blusa roxa, short azul-escuro, botas roxas; garras com RELÂMPAGOS azuis). Pose: agachado de assassino, mão em GARRA na frente
# com eletricidade, a outra pra trás, olhar frio. ~50px.
def build():
    t=Tela(72,58,ox=8,oy=8)
    perna(t,(18,30),(11,36),(9,45),(5,4.4),('N','n','D'),('P','p','R'),-1)
    perna(t,(24,30),(31,36),(33,45),(5,4.4),('N','n','D'),('P','p','R'),1)
    t.parte(poly([(14,14),(28,14),(30,33),(12,33)],'W','w','L'))
    t.parte(poly([(18,14),(24,14),(21,18)],'P','p'))
    braco(t,(15,17),(9,22),(6,27),3.8,('W','w','L'))
    braco(t,(27,17),(34,20),(40,19),3.8,('W','w','L'))
    for dx in (-1,1,3): t.parte(linha([(41,19),(43+dx,15+dx)],1,'S','s'))
    for pts in [[(44,12),(48,16),(46,18),(51,22)],[(40,24),(44,26),(42,28),(47,31)],[(46,8),(50,9)]]: t.parte(linha(pts,1,'C'),contorno=False)
    t.parte(ret(18,10,24,14,'S','s'))
    rosto(t,21,6,6,6.6,olhos=(-2.5,2.5),oy=0,olho='A',boca=False,sobr='w')
    t.parte(poly([(14,7),(12,2),(14,-3),(18,-5),(21,-7),(25,-5),(29,-3),(30,2),(28,8),(26,3),(22,2),(18,3),(16,8)],'W','w','L'))
    px(t,[(16,-2),(21,-4),(26,-2)],'w')
    return t
salvar('killua',build(),pal(E='#2a6ad8',A='#3a8af0',W='#f0f2f8',w='#a8b0c4',L='#ffffff',N='#2a2a5a',n='#141432',D='#4a4a80',P='#6a3a9a',p='#3a1a6a',R='#8a5ac0',C='#8adcff'),'#8adcff')
