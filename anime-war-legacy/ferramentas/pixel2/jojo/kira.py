import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KIRA (ref.: Diamond is Unbreakable — cabelo LOIRO-acinzentado penteado liso com franja de lado, olhar frio, TERNO ROXO com estampa,
# GRAVATA com CAVEIRAS, camisa clara). Pose: braço erguido com o POLEGAR apertando o detonador invisível ("Killer Queen... já
# tocou"), um pequeno brilho rosa da bomba à frente, corpo inclinado. ~60px.
def build():
    t=Tela(76,68,ox=8,oy=8)
    perna(t,(22,38),(17,48),(14,58),(6,5.4),('V','v','U'),('B','b','X'),-1)
    perna(t,(29,38),(34,48),(37,58),(6,5.4),('V','v','U'),('B','b','X'),1)
    t.parte(poly([(17,16),(34,16),(36,40),(16,40)],'V','v','U'))
    t.parte(poly([(22,16),(29,16),(27,26),(24,26)],'W','w'))
    t.parte(poly([(24,17),(27,17),(27,30),(25.5,32),(24,30)],'P','p'))
    px(t,[(25,20),(25,24),(25,28)],'W')
    braco(t,(18,19),(13,27),(17,34),4.2,('V','v','U'))
    braco(t,(33,19),(40,13),(42,6),4.2,('V','v','U'))
    px(t,[(43,3),(43,2)],'S')
    t.parte(el(52,14,3.4,3.4,'R','r','Q'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='g')
    t.parte(poly([(18,10),(18,2),(22,-2),(30,-2),(34,2),(34,9),(30,4),(26,4),(22,3),(20,6)],'G','g','Y'))
    t.parte(poly([(22,3),(30,1),(33,6),(28,5)],'G','g'))
    return t
salvar('kira',build(),pal(E='#6a4a3a',G='#e8d8a0',g='#a89a60',Y='#fff4d0',V='#7a4aa8',v='#4a2a70',U='#a87ad8',W='#f0f0f4',w='#a8a8b8',
     P='#2a2a34',p='#121218',B='#2a2a34',b='#121218',X='#40404c',R='#ff6ab0',r='#c02a7a',Q='#ffd0e8'),'#ff6ab0')
