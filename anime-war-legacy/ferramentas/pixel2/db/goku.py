import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GOKU (ref.: anime Z — cabelo PRETO em mechas grossas espetadas como palmeira (3 pra cima, 2 pros lados), gi LARANJA com camiseta,
# munhequeiras, faixa e botas AZUIS, símbolo do mestre no peito, olhos pretos). Pose: KAMEHAMEHA carregando — corpo virado, mãos em
# concha atrás na altura do quadril com a bola AZUL brilhando, base bem larga. ~58px.
def build():
    t=Tela(76,66,ox=8,oy=10)
    perna(t,(22,35),(14,44),(11,54),(7,6),('O','o','Q'),('B','b','V'),-1,8,4)
    perna(t,(30,35),(38,44),(41,54),(7,6),('O','o','Q'),('B','b','V'),1,8,4)
    t.parte(poly([(18,16),(33,16),(34,37),(17,37)],'O','o','Q'))
    t.parte(poly([(22,16),(29,16),(27,22),(24,22)],'B','b','V'))
    t.parte(el(29,24,2,2,'W','w')); px(t,[(29,24)],'K')
    t.parte(ret(17,32,34,35,'B','b','V'))
    braco(t,(20,19),(12,26),(8,32),4.6,('O','o','Q'))
    braco(t,(32,19),(22,26),(10,30),4.6,('O','o','Q'))
    t.parte(ret(7,29,12,33,'B','b')) 
    t.parte(el(4,30,5,5,'C','c','A'),contorno=False); t.parte(el(4,30,2.6,2.6,'A'),contorno=False)
    for (x,y) in ((-3,24),(10,22),(-2,37),(9,38)): px(t,[(x,y)],'C')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    t.parte(poly([(19,9),(14,6),(18,4),(15,-2),(20,0),(20,-6),(25,-2),(27,-9),(30,-3),(35,-6),(34,0),(38,1),(34,4),(34,9),(32,5),(28,3),(26,6),(23,3),(21,7)],'H','h','M'))
    return t
salvar('goku',build(),pal(E='#1a1010',H='#16141e',h='#000000',M='#3a3448',O='#ff8a1f',o='#c75e0a',Q='#ffb060',B='#2a50b0',b='#162c70',V='#4a78d8',
     W='#ffffff',w='#a8a8b8',C='#5ac8ff',c='#1a78d8',A='#e8faff'),'#5ac8ff')
