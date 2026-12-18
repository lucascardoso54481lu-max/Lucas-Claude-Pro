import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BYAKUYA (ref.: anime — cabelo PRETO longo e liso com presilhas BRANCAS (kenseikan) no alto, olhar frio cinza, HAORI branco de capitão
# sem mangas, cachecol verde-prata (ginpaku kazahana), luvas brancas, SENBONZAKURA: a katana se desfazendo em pétalas ROSA). Pose: de
# lado, braço estendido com a lâmina pra baixo virando pétalas, corpo ereto e frio. ~60px.
def build():
    t=Tela(86,68,ox=8,oy=6)
    t.parte(poly([(19,6),(20,0),(26,-3),(32,-2),(36,2),(37,12),(38,26),(34,22),(20,22),(17,14)],'H','h','M'))
    t.parte(poly([(20,34),(34,34),(38,52),(30,54),(27,44),(24,54),(15,52)],'X','x','Z'))
    bota(t,16,52,7,3,-1,('W','w','Y')); bota(t,33,52,7,3,1,('W','w','Y'))
    t.parte(poly([(20,17),(34,17),(35,36),(19,36)],'X','x','Z'))
    t.parte(poly([(15,17),(23,17),(22,50),(12,52)],'W','w','Y')); t.parte(poly([(31,17),(39,17),(42,52),(32,50)],'W','w','Y'))
    t.parte(poly([(18,15),(36,15),(38,19),(31,22),(26,22),(17,19)],'G','g','J'))
    t.parte(poly([(16,18),(19,18),(12,34),(9,32)],'G','g','J'))
    braco(t,(20,20),(17,28),(18,34),4.2,('X','x','Z'),2.4,('W','w','Y'))
    braco(t,(35,20),(44,24),(50,24),4.2,('X','x','Z'),2.4,('W','w','Y'))
    espada(t,(50,24),(53,26),(62,40),1.4,('L','l','A'),('N','n'),('G','g'),2.2)
    import random; random.seed(7)
    for k in range(22):
        x=60+random.randint(-4,20); y=36+random.randint(-14,20); px(t,[(x,y),(x+1,y)],'P' if k%3 else 'p'); px(t,[(x,y-1)],'Q') if k%4==0 else None
    t.parte(ret(24,12,30,16,'S','s'))
    rosto(t,27,8,6,7,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    t.parte(poly([(20,10),(20,2),(25,-1),(31,-1),(35,3),(34,10),(31,4),(26,3),(22,6)],'H','h','M'))
    t.parte(linha([(27,3),(26,9)],1,'H'),contorno=False)
    for x in (21,25,29): t.parte(ret(x,-2,x+2,2,'W','w','Y'))
    return t
salvar('byakuya',build(),pal(E='#5a6070',H='#16141e',h='#000000',M='#3a3448',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     G='#c8dcc8',g='#86a088',J='#eef8ee',L='#d8dce6',l='#7a8090',A='#ffffff',N='#3a2a4a',n='#1a1020',P='#ff8ab4',p='#d8507a',Q='#ffd0e0'),'#ff9ec0')
