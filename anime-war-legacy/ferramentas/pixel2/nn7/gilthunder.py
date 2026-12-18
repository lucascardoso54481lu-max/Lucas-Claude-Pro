import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GILTHUNDER (ref.: anime, Cavaleiro Sagrado — cabelo ROSA-claro curto com franja, olhos azuis, ARMADURA prateada leve com capa, a
# ESPADA que solta RAIOS rosa-lilás). Pose: espada erguida pra cima chamando o relâmpago, o raio descendo na lâmina. ~58px.
def build():
    t=Tela(76,72,ox=8,oy=16)
    t.parte(poly([(14,16),(34,16),(38,50),(10,50)],'C','c','D'))
    perna(t,(21,36),(16,45),(13,55),(5.4,4.6),('A','a','Z'),('A','a','Z'),-1)
    perna(t,(28,36),(33,45),(36,55),(5.4,4.6),('A','a','Z'),('A','a','Z'),1)
    t.parte(poly([(17,16),(32,16),(33,38),(16,38)],'A','a','Z'))
    t.parte(ret(16,34,33,37,'C','c'))
    braco(t,(18,19),(12,26),(13,32),3.8,('A','a','Z'))
    braco(t,(31,19),(36,12),(38,4),3.8,('A','a','Z'))
    espada(t,(38,6),(38,2),(40,-16),1.4,('L','l','Y'),('N','n'),('G','g'),2.2)
    for pts in [[(40,-16),(44,-20),(41,-24),(46,-30)],[(36,-10),(32,-14),(34,-18)],[(44,-8),(48,-10)]]: t.parte(linha(pts,1.2,'E2'),contorno=False) if False else t.parte(linha(pts,1.2,'R'),contorno=False)
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,9),(18,2),(22,-2),(29,-2),(33,2),(33,9),(30,4),(25,5),(21,4)],'H','h','M'))
    return t
salvar('gilthunder',build(),pal(E='#3a6ad8',H='#f0a8c8',h='#b0688a',M='#ffd8e8',A='#c8ccd8',a='#7a8090',Z='#f0f2f8',C='#2a3a7a',c='#141e4a',D='#4a5aa8',
     L='#d8dce6',l='#7a8090',Y='#ffffff',N='#3a2a3a',n='#140a14',G='#ffd23a',g='#a08010',R='#e8a0ff'),'#e8a0ff')
