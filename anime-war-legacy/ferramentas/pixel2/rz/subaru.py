import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SUBARU (ref.: anime — cabelo PRETO curto meio espetado, olhar SANPAKU (íris pequenas), agasalho esportivo CINZA-escuro com listras
# laranja e zíper, calça do agasalho, tênis; a MÃO INVISÍVEL negra saindo das costas). Pose: estendendo a mão pra frente determinado
# ("eu vou salvar você"), a outra apertando o peito, as mãos de sombra atrás. ~56px.
def build():
    t=Tela(80,64,ox=8,oy=8)
    for (a,b) in [((16,18),(4,8)),((14,24),(0,22))]: t.parte(linha([a,b],2.6,'F','f')); t.parte(el(b[0],b[1],2.6,2.6,'F','f'))
    perna(t,(21,35),(16,44),(13,54),(5.4,4.6),('J','j','L'),('O','o','W'),-1)
    perna(t,(28,35),(33,44),(36,54),(5.4,4.6),('J','j','L'),('O','o','W'),1)
    t.parte(poly([(17,16),(33,16),(34,37),(16,37)],'J','j','L'))
    t.parte(linha([(25.5,17),(25.5,36)],1,'Q'),contorno=False); t.parte(poly([(22,16),(29,16),(25.5,20)],'G','g'))
    t.parte(linha([(17,18),(16,34)],1,'Q'),contorno=False); t.parte(linha([(33,18),(34,34)],1,'Q'),contorno=False)
    braco(t,(18,19),(20,25),(24,24),3.8,('J','j','L'))
    braco(t,(32,19),(40,18),(48,16),3.8,('J','j','L'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='K',boca=False,sobr='h',larg=3)
    px(t,[(22,9),(23,9),(28,9),(30,9)],'Y')
    t.parte(poly([(18,8),(17,2),(19,-2),(24,-4),(30,-4),(34,-1),(35,4),(34,8),(31,3),(26,2),(22,3),(20,6)],'H','h','M'))
    px(t,[(21,-1),(27,-2),(32,0)],'M')
    return t
salvar('subaru',build(),pal(H='#16141e',h='#000000',M='#3a3448',J='#3a3a46',j='#1e1e26',L='#5a5a68',Q='#f0902a',G='#f0902a',g='#a85a10',
     O='#f0f0f4',o='#a8a8b8',W='#ffffff',F='#2a1a3a',f='#0a0010'),'#7a3aaa')
