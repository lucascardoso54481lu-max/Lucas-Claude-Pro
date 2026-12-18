import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GOHAN (ref.: saga Cell — adolescente SUPER SAIYAJIN 2: cabelo DOURADO espetado com UMA mecha caindo na testa, olhos verde-água,
# gi ROXO de Piccolo com faixa VERMELHA, munhequeiras, raios azuis em volta). Pose: KAMEHAMEHA de uma mão só, braço esticado pra frente
# disparando o feixe, o outro braço pendurado (ferido). ~54px.
def build():
    t=Tela(84,62,ox=6,oy=10)
    perna(t,(20,33),(14,42),(12,51),(6,5),('P','p','Q'),('B','b','V'),-1)
    perna(t,(27,33),(33,42),(35,51),(6,5),('P','p','Q'),('B','b','V'),1)
    t.parte(poly([(16,16),(30,16),(31,35),(15,35)],'P','p','Q'))
    t.parte(poly([(20,16),(26,16),(23,22)],'S','s'))
    t.parte(ret(15,30,31,33,'R','r')); t.parte(poly([(16,32),(19,32),(17,40),(14,40)],'R','r'))
    braco(t,(17,19),(14,27),(14,33),4,('P','p','Q'))
    braco(t,(29,19),(38,19),(46,18),4,('P','p','Q'))
    t.parte(ret(42,16,45,20,'R','r'))
    t.parte(el(52,18,5,5,'C','c','A'),contorno=False); t.parte(ret(52,15,78,21,'C'),contorno=False); t.parte(ret(52,17,78,19,'A'),contorno=False)
    for pts in [[(8,2),(6,6),(9,8),(7,12)],[(38,4),(40,8),(37,10)]]: t.parte(linha(pts,1,'C'),contorno=False)
    t.parte(ret(20,12,26,16,'S','s'))
    rosto(t,23,8,6,6.6,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(16,9),(13,4),(17,2),(15,-4),(20,-2),(21,-8),(25,-3),(29,-7),(30,-1),(34,0),(31,4),(31,9),(28,4),(24,2),(20,4),(18,10)],'H','h','I'))
    t.parte(linha([(24,2),(25,6),(24,9)],1.4,'H','h'))
    return t
salvar('gohan',build(),pal(E='#2a9a8a',H='#ffe04a',h='#c89a10',I='#fff8b0',P='#5a3a9a',p='#341e6a',Q='#7a5ac0',R='#c0202a',r='#701010',
     B='#3a2a5a',b='#1e1434',V='#5a4a7a',C='#5ac8ff',c='#1a78d8',A='#e8faff'),'#ffe04a')
