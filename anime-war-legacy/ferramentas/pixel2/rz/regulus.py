import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# REGULUS (ref.: anime, Arcebispo da Ganância — cabelo BRANCO curto bagunçado, olhos amarelos arrogantes, roupa BRANCA simples de
# camisa e calça com faixa, sorriso de desprezo). Pose: em pé com a mão pra cima de forma teatral discursando, a outra mão jogando uma
# pedrinha/areia que vira projétil IMPARÁVEL (rastro branco). ~56px.
def build():
    t=Tela(84,62,ox=8,oy=8)
    perna(t,(21,35),(16,44),(13,54),(5.4,4.6),('W','w','Y'),('B','b','V'),-1)
    perna(t,(28,35),(33,44),(36,54),(5.4,4.6),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(34,37),(16,37)],'W','w','Y'))
    t.parte(ret(16,32,34,35,'G','g'))
    braco(t,(18,19),(12,12),(14,4),3.8,('W','w','Y'))
    braco(t,(32,19),(40,20),(46,18),3.8,('W','w','Y'))
    t.parte(ret(52,16,72,17,'A'),contorno=False); px(t,[(73,16),(74,16)],'Y'); t.parte(el(50,16,1.2,1.2,'N','n'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='w')
    px(t,[(24,13),(25,14),(26,14),(27,14),(28,13)],'m')
    t.parte(poly([(18,8),(17,2),(20,-3),(26,-4),(32,-3),(35,1),(34,8),(31,3),(27,4),(23,2),(20,4)],'W','w','Y'))
    return t
salvar('regulus',build(),pal(E='#e8b020',W='#f0f0f4',w='#a8a8b8',Y='#ffffff',G='#c8a040',g='#806010',B='#d8d0b8',b='#a09880',V='#f0ead8',A='#e8f0ff',N='#8a8a96',n='#4a4a56'),'#ffffff')
