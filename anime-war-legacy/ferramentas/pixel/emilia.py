import sys
from lib import *
# EMILIA — cabelo prateado bem longo e liso até a cintura, olhos roxos grandes, flor branca de cristal de gelo presa no cabelo
# (lado esquerdo) e trança fina; vestido branco com peitoral e barra roxos, mangas brancas soltas, botas brancas. Pose: mão erguida lançando gelo.
# Silhueta: o cabelo emoldura o corpo dos dois lados; estacas de gelo azul saem da mão aberta. ASCENDIDA: Puck (gatinho cinza) flutua
# no ombro e cristais de gelo giram em volta — forma própria, sem engordar a silhueta.
evo=len(sys.argv)>1
def corpo(t):
    t.parte(massa([poly([(12,9),(17,9),(16,31),(11,33)],'H'),poly([(27,9),(32,9),(34,33),(28,31)],'H')],'H','h','M'))
    t.parte({**poly([(18,33),(21,33),(21,39),(18,39)],'W','w'),**poly([(24,33),(27,33),(27,39),(24,39)],'W','w')})
    t.parte({**ret(17,39,21,42,'W','w','I'),**ret(24,39,28,42,'W','w','I')})
    sa=poly([(16,25),(29,25),(32,34),(13,34)],'W','w','I'); sa.update(ret(13,33,32,34,'P','p')); sa.update({(22,28):'P',(22,30):'P'})
    t.parte(sa)
    tr=poly([(16,18),(29,18),(29,26),(16,26)],'W','w','I'); tr.update(ret(18,19,27,24,'P','p','Q')); tr.update({(22,20):'Y',(22,21):'y'})
    t.parte(tr)
    t.parte(linha([(16,20),(13,25),(15,28)],3,'W','w','I')); t.parte(el(15,28.5,1.8,1.6,'S','s'))
    t.parte(linha([(29,20),(34,18),(37,14)],3,'W','w','I')); t.parte(el(37.5,12.5,2,2,'S','s'))
    for x,y,c in [(40,9,'Z'),(42,12,'z'),(41,6,'Z'),(44,9,'Z'),(39,4,'z')]: t.parte({(x,y):c,(x,y+1):'z'})
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),ret(13,7,15,21,'H'),ret(29,7,31,21,'H'),poly([(15,8),(29,8),(29,12),(26,10),(24,13),(22,10),(19,13),(17,10),(15,12)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(25,13),(26,13)],'K')
    olhos(cab,[(17,14),(25,14)],'E','W',2,3)
    tira(cab,[(21,17),(22,17)],'r')
    t.parte(cab)
    t.parte({**el(14,6,2,1.8,'W','w'),(14,6):'Y'})   # flor de cristal no cabelo
def build():
    if not evo:
        t=Tela(50,48,oy=4); corpo(t); return t
    t=Tela(56,52,oy=6,ox=3); fx=Tela(56,52,oy=6,ox=3)
    for x,y in [(4,8),(44,26),(2,30),(46,4),(10,40),(40,42)]:
        fx.parte({(x,y):'Z',(x-1,y+1):'z',(x+1,y+1):'z',(x,y+2):'Z'},contorno=False)
    corpo(t)
    pk=el(8,18,4,3.4,'G','g','L'); pk.update(poly([(4,16),(5,11),(8,15)],'G','g')); pk.update(poly([(12,16),(11,11),(8,15)],'G','g'))
    pk.update({(6,18):'K',(10,18):'K',(8,20):'p'}); pk.update(linha([(12,20),(15,22),(14,24)],1,'G','g'))
    t.parte(pk)
    return sobrepor(fx,t)
PAL={'K':'#16141e',**SK,'H':'#e8e6f2','h':'#a8a4c4','M':'#ffffff','W':'#f6f6fa','w':'#b8b8cc','I':'#ffffff','P':'#8e6ad8','p':'#5a3aa0','Q':'#b89af0',
     'Y':'#e0c8ff','y':'#a080d8','E':'#9a6ae0','r':'#e88a9a','Z':'#b3e5fc','z':'#4fc3f7','G':'#c8ccd4','g':'#8a909c','L':'#eef0f4'}
salvar('emilia_evo' if evo else 'emilia',build(),PAL)
