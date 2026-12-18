import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GOWTHER (ref.: anime — cabelo ROSA em chanel liso, ÓCULOS redondos grandes, olhar inexpressivo de boneco, roupa branca e azul de
# gola alta com detalhes dourados, o arco duplo de luz HERRITT rosa). Pose: mirando o arco de luz rosa com a flecha de luz pronta, de
# lado, frio e preciso. ~58px.
def build():
    t=Tela(84,64,ox=8,oy=8)
    perna(t,(21,35),(16,44),(13,54),(5.4,4.6),('W','w','Y'),('B','b','V'),-1)
    perna(t,(28,35),(33,44),(36,54),(5.4,4.6),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(34,37),(16,37)],'U','u','J'))
    t.parte(poly([(22,16),(28,16),(27,36),(23,36)],'W','w','Y'))
    t.parte(ret(16,33,34,36,'G','g'))
    braco(t,(18,19),(26,18),(34,16),3.8,('U','u','J'))
    braco(t,(32,19),(40,18),(46,17),3.8,('U','u','J'))
    t.parte(poly([(50,-2),(54,4),(55,17),(54,30),(50,36),(52,30),(53,17),(52,4)],'P','p','Q'))
    t.parte(linha([(50,-2),(34,16),(50,36)],1,'p'),contorno=False); t.parte(linha([(34,16),(64,17)],1,'Q'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr=None)
    for dx in (-2.5,3): t.parte(el(26+dx,9,2.2,2,'X2','K')) if False else None
    for dx in (-2.5,3): px(t,[(int(26+dx)-2,8),(int(26+dx)+2,8),(int(26+dx)-2,10),(int(26+dx)+2,10),(int(26+dx),7),(int(26+dx),11)],'K')
    t.parte(poly([(18,12),(18,2),(22,-2),(30,-2),(34,2),(34,12),(31,11),(31,5),(26,3),(21,5),(21,11)],'H','h','M'))
    return t
salvar('gowther',build(),pal(E='#e8a010',H='#ff8ab4',h='#c0507a',M='#ffc0d4',U='#2a4a9a',u='#14285a',J='#4a6ad0',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     G='#ffd23a',g='#a08010',B='#2a2a34',b='#121218',V='#40404c',P='#ff8ad8',p='#c03aa0',Q='#ffd0f0'),'#ff8ad8')
