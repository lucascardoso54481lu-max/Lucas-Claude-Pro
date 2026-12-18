import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JOSEPH jovem (ref.: Battle Tendency — cabelo CASTANHO curto, olhos verdes, regata AZUL-escura, CACHECOL listrado branco e verde-água,
# luvas sem dedos, calça clara com cinto, as CLACKERS (duas bolas de aço numa corda) girando com Hamon amarelo). Pose: arremessando as
# clackers com um braço, a outra mão fazendo deboche, o cachecol voando. ~58px.
def build():
    t=Tela(84,64,ox=6,oy=8)
    perna(t,(22,35),(15,44),(13,54),(6,5),('J','j','L'),('B','b','V'),-1)
    perna(t,(29,35),(35,44),(38,54),(6,5),('J','j','L'),('B','b','V'),1)
    t.parte(poly([(18,16),(33,16),(34,37),(17,37)],'U','u','N'))
    t.parte(ret(17,33,34,36,'N2','n2')) if False else t.parte(ret(17,33,34,36,'G','g'))
    braco(t,(19,19),(13,26),(14,32),4.2)
    braco(t,(32,19),(42,16),(50,12),4.2)
    t.parte(linha([(50,12),(58,6),(64,10)],1,'w'),contorno=False)
    for (x,y) in ((58,6),(64,10)): t.parte(el(x,y,2.6,2.6,'L2','l2')) if False else t.parte(el(x,y,2.6,2.6,'X','x','A'))
    for (x,y) in ((56,2),(62,4),(68,8),(66,14)): px(t,[(x,y)],'O')
    t.parte(poly([(19,14),(33,14),(33,19),(19,19)],'W','w')); 
    for x in (21,25,29): px(t,[(x,15),(x,16),(x+1,17)],'C')
    t.parte(poly([(19,16),(12,20),(6,22),(9,24),(16,22),(21,19)],'W','w')); px(t,[(9,22),(13,21)],'C')
    t.parte(ret(23,11,29,15,'S','s'))
    rosto(t,26,7,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(25,12),(26,12),(27,11)],'m')
    t.parte(poly([(19,8),(19,1),(23,-3),(30,-3),(34,1),(34,8),(31,3),(27,2),(23,3),(21,6)],'H','h','M'))
    return t
salvar('joseph',build(),pal(E='#3a8a5a',H='#5a3a1e',h='#2e1e0e',M='#8a6a3a',U='#2a3a6a',u='#141e40',N='#4a5a9a',G='#6a3a1a',g='#3a1a0a',
     J='#d8d0b8',j='#a09880',L='#f0ead8',B='#3a2a1e',b='#1e140e',V='#5a4a3a',W='#f4f4f8',w='#a8a8b8',C='#3ac0b0',X='#c8ccd8',x='#6a7080',A='#ffffff',O='#ffe04a'),'#ffe04a')
