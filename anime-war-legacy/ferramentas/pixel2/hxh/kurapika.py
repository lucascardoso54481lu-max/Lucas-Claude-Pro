import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KURAPIKA (ref.: anime 2011 — cabelo LOIRO em chanel liso, brinco vermelho, OLHOS ESCARLATES, túnica tribal AZUL de bordas DOURADAS
# sobre manto BRANCO longo, CORRENTES na mão direita (cada dedo uma corrente; a da pêndula). Pose: braço estendido lançando a CORRENTE
# com a ponta-garra, a outra mão segurando a pêndula, manto esvoaçando. ~58px.
def build():
    t=Tela(88,64,ox=8,oy=8)
    t.parte(poly([(16,18),(34,18),(40,56),(10,56)],'A','a','Z'))
    bota(t,16,54,7,3,-1,('B','b','V')); bota(t,33,54,7,3,1,('B','b','V'))
    t.parte(poly([(17,16),(34,16),(36,46),(15,46)],'W','w','L'))
    t.parte(linha([(17,17),(16,46)],1,'Y'),contorno=False); t.parte(linha([(34,17),(36,46)],1,'Y'),contorno=False)
    t.parte(linha([(16,45),(36,45)],1,'Y'),contorno=False); t.parte(poly([(23,20),(28,20),(25.5,26)],'Y','y'))
    braco(t,(18,19),(14,26),(16,32),4.2,('A','a','Z'))
    t.parte(linha([(16,33),(16,38)],1,'L2'),contorno=False) if False else t.parte(linha([(16,33),(16,38)],1,'G'),contorno=False)
    t.parte(poly([(15,38),(17,38),(16,41)],'G','g'))
    braco(t,(33,19),(42,18),(50,16),4.2,('A','a','Z'))
    for k in range(9): px(t,[(52+k*3,15-k%2),(53+k*3,15-k%2)],'G'); px(t,[(52+k*3,16-k%2)],'g')
    t.parte(poly([(78,12),(84,14),(80,16),(84,19),(78,18)],'G','g','O'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='R',boca=False,sobr='h')
    t.parte(poly([(18,13),(18,2),(22,-2),(30,-2),(34,2),(34,13),(31,12),(31,5),(26,3),(21,5),(21,12)],'H','h','M'))
    px(t,[(19,14)],'R')
    return t
salvar('kurapika',build(),pal(R='#e8202a',H='#ffe080',h='#c8a040',M='#fff4c0',W='#2a5ab0',w='#163a70',L='#4a7ad8',A='#f4f2ea',a='#b0aca0',Z='#ffffff',
     Y='#ffd23a',y='#a08010',B='#3a2a1e',b='#1e140e',V='#5a4a3a',G='#c8ccd8',g='#6a7080',O='#ffffff'),'#ff4a4a')
