import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GRIAMORE (ref.: anime, Cavaleiro Sagrado — GIGANTE de armadura pesada, cabelo castanho curto, rosto quadrado sério com cicatriz,
# ombros enormes, a magia WALL: uma BARREIRA azul translúcida). Pose: braços abertos à frente erguendo a barreira em cúpula protegendo, base
# firme. ~66px.
def build():
    t=Tela(96,78,ox=6,oy=8)
    t.parte(el(66,30,10,28,'B'),contorno=False); t.parte(el(66,30,7,24,'b'),contorno=False) if False else None
    t.parte(linha([(62,4),(70,16),(72,30),(70,44),(62,56)],1.4,'b'),contorno=False)
    perna(t,(26,44),(19,54),(16,64),(10,9),('A','a','Z'),('A','a','Z'),-1,11,5)
    perna(t,(40,44),(47,54),(50,64),(10,9),('A','a','Z'),('A','a','Z'),1,11,5)
    t.parte(poly([(16,16),(50,16),(48,46),(18,46)],'A','a','Z'))
    for s in (-1,1): t.parte(el(33+s*18,18,8,6,'A','a','Z'))
    t.parte(ret(18,40,48,44,'N','n'))
    braco(t,(18,22),(30,30),(50,24),7,('A','a','Z'),4,('A','a','Z'))
    braco(t,(48,22),(56,28),(58,22),7,('A','a','Z'),4,('A','a','Z'))
    t.parte(ret(28,12,38,16,'S','s'))
    rosto(t,33,7,7.6,7.6,olhos=(-3,3),oy=0,olho='E',boca=False,sobr='K')
    px(t,[(36,5),(37,6),(38,7)],'s'); px(t,[(31,12),(32,12),(33,12),(34,12),(35,12)],'K')
    t.parte(poly([(25,4),(26,-2),(31,-5),(37,-5),(41,-1),(41,4),(37,1),(29,1)],'H','h','M'))
    return t
salvar('griamore',build(),pal(E='#3a2a1a',H='#6a3e1e',h='#3a200c',M='#9a6a3a',A='#a8b0c4',a='#5a6278',Z='#e0e6f4',N='#6a3a1a',n='#3a1a0a',B='#c8e8ff',b='#5aa8e8'),'#8ac8ff')
