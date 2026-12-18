import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BULMA (ref.: Dragon Ball clássico — cabelo AZUL-turquesa com laço VERMELHO, vestido ROSA com "BULMA" escrito, cinto marrom,
# meias e tênis; segura o RADAR do dragão verde e uma CÁPSULA). Farm: radar erguido piscando, cápsula na outra mão, piscadinha. ~52px.
def build():
    t=Tela(64,60,ox=6,oy=6)
    t.parte(poly([(14,8),(17,1),(24,-2),(31,1),(34,8),(35,18),(31,16),(18,16),(13,18)],'H','h','M'))
    t.parte(linha([(21,34),(20,42),(19,49)],[4,3.4],'S','s','T')); bota(t,19,47,6,3,-1,('W','w','Y'))
    t.parte(linha([(27,34),(29,42),(30,49)],[4,3.4],'S','s','T')); bota(t,30,47,6,3,1,('W','w','Y'))
    t.parte(poly([(18,16),(30,16),(34,36),(14,36)],'P','p','Q'))
    t.parte(ret(16,24,32,26,'N','n'))
    px(t,[(19,20),(21,20),(23,20),(25,20),(27,20)],'R')
    braco(t,(18,18),(12,14),(10,8),3.4,('P','p','Q'))
    t.parte(el(8,4,4,4,'G','g','J')); px(t,[(8,4),(7,3)],'R'); px(t,[(6,5),(10,3)],'J')
    braco(t,(30,18),(35,23),(38,26),3.4,('P','p','Q'))
    t.parte(el(41,26,2.4,1.6,'W','w','Y')); px(t,[(42,26)],'R')
    t.parte(ret(21,12,26,16,'S','s'))
    rosto(t,23.5,7,6,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(25,8),(26,8),(27,8)],'K'); px(t,[(25,9),(26,9),(27,9)],'S'); px(t,[(23,12),(24,12)],'m')
    t.parte(poly([(16,8),(17,1),(23,-1),(30,1),(32,8),(29,4),(24,3),(19,5)],'H','h','M'))
    t.parte(el(30,-1,2.6,2,'R','r')); t.parte(el(34,0,2,1.6,'R','r'))
    return t
salvar('bulma',build(),pal(E='#2a4a8a',H='#3ac8c8',h='#1a8a8a',M='#9af0f0',P='#ff8ab0',p='#c0507a',Q='#ffc0d4',N='#6a3a1a',n='#3a1a0a',R='#d02a2a',r='#801010',
     W='#f4f4f8',w='#a8a8b8',Y='#ffffff',G='#4ab04a',g='#1e6a1e',J='#9ae89a'),'#7af0f0')
