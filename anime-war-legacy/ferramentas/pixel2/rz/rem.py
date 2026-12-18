import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# REM (ref.: anime — cabelo AZUL curto em chanel com franja cobrindo o olho DIREITO, presilha de flor, olhos azuis, uniforme de
# EMPREGADA preto e branco (avental branco, laço, tiara branca), a MANGUAL (bola de ferro com espinhos na corrente)). Pose: girando a
# mangual acima da cabeça, a corrente em arco, base firme. ~54px.
def build():
    t=Tela(86,66,ox=8,oy=14)
    t.parte(linha([(22,36),(21,44),(20,51)],[4,3.4],'W','w','Q')); bota(t,20,49,6,3,-1,('B','b','Q'))
    t.parte(linha([(28,36),(30,44),(31,51)],[4,3.4],'W','w','Q')); bota(t,31,49,6,3,1,('B','b','Q'))
    t.parte(poly([(19,16),(31,16),(36,38),(14,38)],'B','b','Q'))
    t.parte(poly([(21,22),(29,22),(32,36),(18,36)],'W','w','Y'))
    t.parte(poly([(21,16),(29,16),(29,20),(21,20)],'W','w','Y')); t.parte(el(25,18,2,1.4,'B','b'))
    braco(t,(20,19),(14,24),(12,30),3.4,('B','b','Q'))
    braco(t,(30,19),(36,12),(38,4),3.4,('B','b','Q'))
    t.parte(linha([(38,4),(40,0)],2,'N','n'))
    pts=[(40,0),(48,-6),(58,-8),(66,-4)]
    for i in range(len(pts)-1): t.parte(linha([pts[i],pts[i+1]],1,'G'),contorno=False)
    t.parte(el(70,0,6,6,'G','g','L'))
    for (dx,dy) in ((0,-8),(8,0),(0,8),(-8,0),(6,-6),(6,6),(-6,6)): t.parte(linha([(70+dx*0.7,dy*0.7),(70+dx,dy)],1.4,'G','g'))
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,12),(18,2),(22,-2),(29,-2),(33,2),(33,12),(30,11),(30,4),(26,3),(22,4),(21,12)],'H','h','M'))
    t.parte(poly([(26,3),(30,4),(30,11),(27,9)],'H','h'))
    t.parte(ret(20,-2,31,0,'W','w','Y'))
    return t
salvar('rem',build(),pal(E='#3a7ad8',H='#5a9ae8',h='#2a5aa8',M='#a8d0ff',B='#1e1e2a',b='#0a0a14',Q='#3a3a4a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     N='#5a3a2a',n='#2e1e14',G='#8a8a96',g='#4a4a56',L='#c8ccd8'),'#8ac8ff')
