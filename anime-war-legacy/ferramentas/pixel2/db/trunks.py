import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# TRUNKS do futuro (ref.: anime — cabelo LILÁS liso repartido no meio caindo até o queixo, olhos azuis, JAQUETA jeans azul curta com
# logo da Capsule Corp, regata preta, calça cinza, botas AMARELAS, ESPADA de cabo marrom). Pose: espada erguida em diagonal cortando
# pra baixo, a bainha nas costas, investindo pra frente. ~58px.
def build():
    t=Tela(84,66,ox=6,oy=8)
    perna(t,(22,35),(16,44),(13,54),(6,5),('G','g','Q'),('O','o','I'),-1)
    perna(t,(29,35),(35,44),(38,54),(6,5),('G','g','Q'),('O','o','I'),1)
    t.parte(linha([(14,14),(36,32)],2.2,'N','n'))
    t.parte(poly([(18,16),(33,16),(34,36),(17,36)],'P','p','R'))
    t.parte(poly([(15,16),(22,16),(21,30),(15,30)],'J','j','L')); t.parte(poly([(29,16),(36,16),(36,30),(30,30)],'J','j','L'))
    px(t,[(32,20),(33,20),(32,21)],'W')
    t.parte(ret(17,32,34,35,'B','b'))
    braco(t,(19,19),(26,23),(36,20),4.2,('J','j','L'))
    braco(t,(32,18),(38,14),(40,10),4.2,('J','j','L'))
    espada(t,(36,14),(40,9),(66,-6),1.8,('L2','l2','A'),('N','n'),('G','g'),2.6) if False else None
    t.parte(linha([(37,14),(41,9)],2,'N','n')); t.parte(linha([(37,6),(44,12)],1.6,'Y','y'))
    lamina(t,(41,9),(70,-7),1.8,('X','x','A'),3)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,12),(18,2),(22,-2),(30,-2),(34,2),(35,12),(32,13),(32,5),(27,2),(26,4),(21,5),(21,13)],'H','h','M'))
    return t
salvar('trunks',build(),pal(E='#3a6ad8',h='#9a7ab8',H='#c8a8e8',M='#ecdcff',P='#1e1e24',p='#0a0a10',R='#34343e',J='#3a5ab0',j='#1e3470',L='#6a8ad8',
     W='#ffffff',G='#8a8a94',g='#5a5a64',Q='#aaaab4',O='#ffc02a',o='#b07a0a',I='#ffe080',B='#3a2a1e',b='#1e140e',N='#6a3a1a',n='#3a1a0a',
     Y='#d8b040',y='#806010',X='#e0e4ec',x='#8a90a0',A='#ffffff'),'#c8a8ff')
