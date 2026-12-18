import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ELSA (ref.: anime, a Caçadora de Entranhas — mulher alta de cabelo PRETO longo trançado, olhos roxo-escuros, sorriso sádico, roupa
# PRETA justa com capa curta e decote, as facas KUKRI curvas). Pose: agachada pronta pra saltar, kukri em cada mão, uma lambendo a
# lâmina. ~58px.
def build():
    t=Tela(84,64,ox=10,oy=8)
    t.parte(linha([(18,4),(12,12),(10,24),(12,34)],[3.4,3,2.4],'H','h','M'))
    perna(t,(21,35),(14,42),(11,52),(5,4.4),('P','p','Q'),('P','p','Q'),-1)
    perna(t,(27,35),(34,42),(37,52),(5,4.4),('P','p','Q'),('P','p','Q'),1)
    t.parte(poly([(17,16),(31,16),(32,37),(16,37)],'P','p','Q'))
    t.parte(poly([(21,16),(27,16),(24,22)],'S','s'))
    t.parte(poly([(14,15),(34,15),(36,24),(12,24)],'C','c','D'))
    braco(t,(18,19),(12,26),(6,30),3.6,('P','p','Q'))
    t.parte(poly([(6,30),(0,32),(-4,38),(2,36),(6,33)],'L','l','A'))
    braco(t,(30,19),(30,14),(28,10),3.6,('P','p','Q'))
    t.parte(poly([(28,10),(34,4),(40,4),(34,8),(30,12)],'L','l','A'))
    t.parte(ret(21,12,27,16,'S','s'))
    rosto(t,24,8,6,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(23,13),(24,13),(25,13)],'R')
    t.parte(poly([(17,10),(18,2),(24,-1),(30,1),(32,9),(29,4),(24,3),(20,5)],'H','h','M'))
    return t
salvar('elsa',build(),pal(E='#6a2a7a',H='#16141e',h='#000000',M='#3a3448',P='#1e1a24',p='#0a080e',Q='#3a3446',C='#2a2434',c='#141018',D='#4a4258',
     L='#c8ccd8',l='#6a7080',A='#ffffff',R='#d02a4a'),'#c04aff')
