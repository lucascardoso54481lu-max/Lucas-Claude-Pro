import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ICHIGO (ref.: anime — cabelo LARANJA arrepiado em mechas grossas, cara fechada, olhos castanhos, shihakusho preto, faixa VERMELHA
# no peito que prende a bainha, ZANGETSU: cutelo gigante sem guarda, cabo enrolado em branco com corrente). Pose: Zangetsu com as duas
# mãos apontada pra frente-baixo, base larga, inclinado pro ataque. ~58px.
def build():
    t=Tela(92,64,ox=4,oy=8)
    t.parte(poly([(19,33),(34,33),(41,50),(31,52),(27,42),(23,52),(12,50)],'X','x','Z'))
    bota(t,13,50,7,3,-1,('W','w','Y')); bota(t,36,50,7,3,1,('W','w','Y'))
    t.parte(poly([(19,16),(34,16),(36,35),(17,35)],'X','x','Z'))
    t.parte(poly([(23,16),(30,16),(26.5,24)],'W','w')); t.parte(poly([(24.5,16),(28.5,16),(26.5,21)],'S','s'),contorno=False)
    t.parte(linha([(20,17),(34,31)],1.8,'R','r'))
    t.parte(ret(17,31,36,34,'B','b'))
    braco(t,(20,19),(26,27),(38,29),4.6,('X','x','Z'))
    braco(t,(33,19),(38,25),(43,27),4.6,('X','x','Z'))
    t.parte(linha([(34,31),(46,25)],2.2,'W','w')); px(t,[(37,30),(40,28),(43,27)],'w')
    t.parte(linha([(34,31),(30,36),(31,40)],1,'l'),contorno=False)
    t.parte(poly([(45,22),(76,4),(82,4),(84,8),(52,32)],'L','l','A'))
    t.parte(linha([(49,24),(78,7)],1,'l'),contorno=False)
    t.parte(ret(23,12,30,16,'S','s'))
    rosto(t,26.5,8,6.4,7,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(23,6),(24,7),(30,6),(29,7)],'h')
    t.parte(poly([(19,9),(17,3),(19,-2),(22,-4),(24,-7),(27,-5),(30,-7),(33,-4),(36,-2),(37,3),(35,9),(33,4),(30,2),(27,3),(24,2),(21,5),(20,10)],'H','h','M'))
    px(t,[(22,-1),(25,-3),(30,-3),(33,0)],'M')
    return t
salvar('ichigo',build(),pal(E='#6a3a1a',h='#b85a10',H='#ff8a2a',M='#ffbe70',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f0f0f4',w='#a8a8b8',
     R='#c0202a',r='#701010',B='#2a2a34',b='#121218',V='#40404c',L='#d8dce6',l='#7a8090',A='#ffffff'),'#ff8a1f')
