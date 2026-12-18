import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MERLIN (ref.: anime — cabelo PRETO longo e liso, olhos DOURADOS, roupa ROXA escura reveladora com decote e capa de gola alta, botas
# longas, o orbe ALDAN azul flutuando sobre a mão). Pose: uma mão erguida com o Aldan girando, a outra no quadril, sorriso confiante,
# o cabelo esvoaçando. ~58px.
def build():
    t=Tela(80,66,ox=8,oy=8)
    t.parte(poly([(16,8),(19,0),(26,-3),(33,0),(36,8),(40,40),(32,36),(31,20),(20,20),(18,36),(12,40)],'H','h','M'))
    t.parte(poly([(14,18),(36,18),(40,52),(10,52)],'C','c','D'))
    perna(t,(22,38),(19,47),(17,56),(4.4,3.8),('S','s','T'),('P','p','Q'),-1,7,3)
    perna(t,(28,38),(31,47),(33,56),(4.4,3.8),('S','s','T'),('P','p','Q'),1,7,3)
    t.parte(poly([(19,18),(31,18),(32,38),(18,38)],'P','p','Q'))
    t.parte(poly([(23,18),(27,18),(25,24)],'S','s'))
    braco(t,(20,21),(16,28),(20,32),3.4,('P','p','Q'))
    braco(t,(30,21),(36,14),(40,6),3.4,('P','p','Q'))
    t.parte(el(42,-1,5,5,'A','a','Z')); px(t,[(40,-3),(41,-4)],'Z')
    t.parte(el(42,-1,8,2,'O','o'),contorno=False) if False else None
    t.parte(ret(23,13,28,17,'S','s'))
    rosto(t,25.5,9,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(24,14),(25,14),(26,14)],'m')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,10),(30,5),(26,4),(21,6)],'H','h','M'))
    return t
salvar('merlin',build(),pal(E='#e8a010',H='#16141e',h='#000000',M='#3a3448',P='#4a2a7a',p='#2a1450',Q='#7a5ab0',C='#2a1a3a',c='#140a20',D='#4a3a5a',
     A='#5ac8ff',a='#1a78d8',Z='#e8faff'),'#8ac8ff')
