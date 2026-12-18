import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ORIHIME (ref.: anime — cabelo LARANJA bem longo e liso, presilhas AZUIS em forma de flor (Shun Shun Rikka), olhos cinza-claros
# doces, uniforme da escola (camisa branca, laço vermelho, saia cinza). Pose: as duas mãos estendidas pra frente abrindo o escudo
# TRIANGULAR laranja-dourado (Santen Kesshun), cabelo esvoaçando. ~56px.
def build():
    t=Tela(78,62,ox=4,oy=6)
    t.parte(poly([(13,8),(17,0),(25,-3),(33,0),(37,8),(38,30),(40,40),(32,36),(30,20),(19,20),(17,36),(8,40),(12,28)],'H','h','M'))
    t.parte(linha([(22,38),(20,46),(19,53)],[4.2,3.6],'S','s','T')); bota(t,19,51,6,3,-1)
    t.parte(linha([(28,38),(30,46),(31,53)],[4.2,3.6],'S','s','T')); bota(t,31,51,6,3,1)
    t.parte(poly([(18,32),(32,32),(35,41),(15,41)],'G','g','J'))
    t.parte(poly([(19,18),(31,18),(32,34),(18,34)],'W','w','Y'))
    t.parte(poly([(23,18),(27,18),(26,22),(24,22)],'R','r'))
    braco(t,(20,21),(30,25),(42,22),3.6,('W','w','Y'))
    braco(t,(30,20),(38,19),(45,16),3.6,('W','w','Y'))
    t.parte(poly([(50,2),(68,20),(50,38)],'O','o'),contorno=False)
    t.parte(poly([(52,7),(64,20),(52,33)],'Q','O'),contorno=False)
    t.parte(linha([(50,2),(68,20),(50,38),(50,2)],1,'o'),contorno=False)
    for (x,y) in ((50,2),(68,20),(50,38)): t.parte(el(x,y,2,2,'B','b','C'))
    t.parte(ret(23,14,28,18,'S','s'))
    rosto(t,25.5,9,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(25,14),(26,14)],'m')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,10),(30,5),(26,4),(21,6),(19,12)],'H','h','M'))
    for x in (18,32): t.parte(el(x,5,1.8,1.8,'B','b','C'))
    return t
salvar('orihime',build(),pal(E='#8a8a9a',H='#ff8a3a',h='#b0500a',M='#ffbe80',W='#f4f4f8',w='#a8a8c0',Y='#ffffff',R='#c0202a',r='#701010',
     G='#7a7a8a',g='#4a4a58',J='#a0a0b0',B='#5aa8ff',b='#2a5ab0',C='#c0e0ff',O='#ffc04a',o='#d8801a',Q='#fff0a0',V='#6a4a3a'),'#ffd24a')
