import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# HOWZER (ref.: anime, Cavaleiro Sagrado — cabelo LOIRO-acastanhado ESPETADO enorme pra cima, sorriso confiante, armadura leve com
# ombreiras e cachecol, a LANÇA de vento girando um CICLONE). Pose: lança estendida pra frente com o redemoinho de vento na ponta. ~58px.
def build():
    t=Tela(90,68,ox=8,oy=16)
    perna(t,(21,36),(15,45),(12,54),(5.4,4.6),('P','p','Q'),('A','a','Z'),-1)
    perna(t,(28,36),(34,45),(37,54),(5.4,4.6),('P','p','Q'),('A','a','Z'),1)
    t.parte(poly([(17,16),(33,16),(34,38),(16,38)],'A','a','Z'))
    t.parte(poly([(19,14),(31,14),(30,19),(20,19)],'R','r'))
    braco(t,(18,19),(24,24),(32,22),3.8,('A','a','Z'))
    braco(t,(31,19),(38,20),(44,20),3.8,('A','a','Z'))
    t.parte(linha([(26,22),(62,18)],1.8,'N','n')); t.parte(poly([(62,15),(70,18),(62,21)],'L','l','Y'))
    for k in range(3): t.parte(el(74+k*2,18,3+k*2,6-k,'W'),contorno=False)
    t.parte(el(76,18,2,4,'w'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(25,13),(26,14),(27,14),(28,13)],'m')
    t.parte(poly([(19,8),(16,0),(18,-6),(20,-14),(24,-8),(26,-18),(30,-9),(34,-14),(34,-4),(36,2),(33,8),(30,3),(22,3)],'H','h','M'))
    return t
salvar('howzer',build(),pal(E='#3a6a3a',H='#d8b060',h='#8a6a20',M='#fff0b0',A='#c8ccd8',a='#7a8090',Z='#f0f2f8',P='#2a3a4a',p='#141e28',Q='#4a5a6a',
     R='#2a8a5a',r='#145a32',N='#6a3a1a',n='#3a1a0a',L='#d8dce6',l='#7a8090',Y='#ffffff',W='#c8f8e0',w='#6ac8a0'),'#8ae8c0')
