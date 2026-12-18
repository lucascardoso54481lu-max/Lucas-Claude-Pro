import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# UVOGIN (ref.: Trupe Fantasma — GIGANTE selvagem, cabelo CASTANHO longo e desgrenhado jogado pra trás, sobrancelhas grossas, colete
# de PELE sem mangas, calça e botas, cinto de couro). Pose: BIG BANG IMPACT — punho erguido acima da cabeça pronto pra descer, berrando,
# o outro braço aberto. ~70px.
def build():
    t=Tela(96,80,ox=8,oy=16)
    t.parte(poly([(26,6),(20,10),(16,24),(20,30),(26,18),(42,18),(46,28),(50,22),(46,8)],'H','h','M'))
    perna(t,(28,44),(20,54),(17,64),(9,8),('J','j','L'),('B','b','V'),-1,11,5)
    perna(t,(40,44),(48,54),(51,64),(9,8),('J','j','L'),('B','b','V'),1,11,5)
    t.parte(poly([(18,18),(50,18),(48,46),(20,46)],'S','s','T'))
    px(t,[(28,24),(29,25),(40,24),(39,25),(33,32),(35,32),(33,38),(35,38)],'s')
    t.parte(poly([(16,16),(26,16),(25,40),(17,42)],'F','f','O')); t.parte(poly([(42,16),(52,16),(51,42),(43,40)],'F','f','O'))
    t.parte(ret(18,42,50,46,'N','n'))
    braco(t,(20,22),(8,26),(2,34),7,('S','s','T'),4)
    braco(t,(48,20),(56,8),(54,-6),7,('S','s','T'),4.4)
    t.parte(el(54,-10,6,6,'A'),contorno=False); t.parte(el(54,-9,4,3.8,'S','s','T'))
    t.parte(ret(30,12,38,18,'S','s'))
    rosto(t,34,7,7,7.4,olhos=(-3,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(30,12),(38,12),(37,16),(31,16)],'K'),contorno=False)
    t.parte(poly([(26,6),(26,-1),(30,-5),(38,-5),(42,-1),(42,6),(38,1),(30,1)],'H','h','M'))
    return t
salvar('uvogin',build(),pal(E='#3a2a1a',H='#7a4a1e',h='#4a2a0a',M='#a8743a',F='#c8a070',f='#8a6a40',O='#e8c898',N='#4a2a14',n='#2a1408',
     J='#5a4a3a',j='#342a20',L='#7a6a58',B='#3a2a1e',b='#1e140e',V='#5a4a3a',A='#ffe080'),'#ffb04a')
