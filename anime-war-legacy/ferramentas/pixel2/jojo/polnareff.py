import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# POLNAREFF (ref.: Stardust Crusaders — cabelo BRANCO em flat-top bem alto, brincos de CORAÇÃO partido, top PRETO sem mangas, calça
# clara, cinto; SILVER CHARIOT: o cavaleiro de armadura prateada com o RAPIEIRA). Pose: em guarda de esgrima, o Silver Chariot
# sobreposto estocando a rapieira longa pra frente. ~62px.
def build():
    t=Tela(90,72,ox=6,oy=16)
    perna(t,(22,36),(15,45),(12,54),(6,5),('W','w','Y'),('N','n','O'),-1)
    perna(t,(29,36),(36,45),(40,54),(6,5),('W','w','Y'),('N','n','O'),1)
    t.parte(poly([(18,16),(33,16),(34,37),(17,37)],'B','b','Z'))
    t.parte(ret(17,33,34,36,'N','n'))
    braco(t,(19,19),(13,14),(10,8),4.2)
    braco(t,(32,19),(40,18),(46,17),4.2)
    t.parte(el(52,16,4,3.4,'L','l','A'))
    t.parte(linha([(46,17),(52,16)],2,'G','g'))
    lamina(t,(54,16),(86,12),1,('L','l','A'),3)
    t.parte(ret(23,11,29,15,'S','s'))
    rosto(t,26,7,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='c')
    t.parte(poly([(19,7),(18,0),(19,-9),(22,-10),(30,-10),(33,-9),(34,0),(33,7),(30,3),(22,3)],'C','c','D'))
    px(t,[(22,-8),(26,-8),(30,-8),(23,-4),(29,-4)],'c')
    for x in (19,33): t.parte(poly([(x-1,10),(x+1,10),(x,12)],'R','r'))
    return t
salvar('polnareff',build(),pal(E='#3a6ad8',B='#1e1e24',b='#0a0a10',Z='#34343e',W='#d8d0b8',w='#a09880',Y='#f0ead8',N='#6a3a1a',n='#3a1a0a',O='#8a5a30',
     C='#e8ecf4',c='#a0a8b8',D='#ffffff',R='#d02a3a',r='#801018',L='#c8ccd8',l='#6a7080',A='#ffffff',G='#ffd23a',g='#a08010'),'#c8ccff')
