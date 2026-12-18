import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# FEITAN (ref.: anime 2011 — baixo, cabelo PRETO liso caindo nos olhos, olhos finos dourados, MÁSCARA cobrindo boca e nariz, casaco
# PRETO longo de gola alta com caveira, calça escura; o GUARDA-CHUVA que esconde uma ESPADA). Pose: agachado, puxando a lâmina de
# dentro do guarda-chuva pra trás num corte rápido. ~50px.
def build():
    t=Tela(80,58,ox=6,oy=8)
    perna(t,(19,30),(12,37),(10,46),(5,4.4),('P','p','Q'),('B','b','V'),-1)
    perna(t,(25,30),(32,37),(34,46),(5,4.4),('P','p','Q'),('B','b','V'),1)
    t.parte(poly([(14,13),(29,13),(34,40),(9,40)],'P','p','Q'))
    px(t,[(20,22),(21,21),(22,22),(21,23)],'W')
    braco(t,(15,16),(8,22),(4,26),3.8,('P','p','Q'))
    t.parte(linha([(4,26),(-2,36)],1.4,'N','n')); t.parte(poly([(-6,34),(2,30),(4,40),(-4,42)],'G','g','J'))
    braco(t,(28,16),(36,18),(42,14),3.8,('P','p','Q'))
    espada(t,(42,14),(45,12),(70,2),1.3,('L','l','A'),('N','n'),('N','n'),1.8)
    t.parte(ret(19,9,25,13,'S','s'))
    rosto(t,22,5,6,6.6,olhos=(-2.5,2.5),oy=0,olho='O',boca=False,sobr=None)
    t.parte(ret(16,8,28,12,'P','p','Q'))
    t.parte(poly([(15,6),(15,0),(19,-3),(26,-3),(29,0),(29,6),(26,2),(23,5),(20,2),(17,5)],'H','h','M'))
    return t
salvar('feitan',build(),pal(O='#ffc02a',H='#16141e',h='#000000',M='#3a3448',P='#1e1e2a',p='#0a0a14',Q='#383848',W='#f4f4f8',B='#2a2a34',b='#121218',V='#40404c',
     N='#3a3a44',n='#141418',G='#5a5a6a',g='#2a2a34',J='#8a8a9a',L='#d8dce6',l='#7a8090',A='#ffffff'),'#ffc02a')
