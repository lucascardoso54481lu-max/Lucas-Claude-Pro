import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MELIODAS ★ (ref.: MODO DEMÔNIO — o mesmo garoto loiro com a MARCA negra em espiral na testa, olhos todos PRETOS, as marcas escuras
# subindo pelo braço e lado do rosto, chamas NEGRAS (Hellblaze) em volta da espada). Pose: avançando com a espada envolta em fogo
# negro, sorriso sombrio. ~52px.
def build():
    t=Tela(80,60,ox=8,oy=10)
    perna(t,(17,29),(11,36),(8,45),(5,4.4),('P','p','Q'),('N','n','O'),-1,7,3)
    perna(t,(23,29),(30,36),(33,45),(5,4.4),('P','p','Q'),('N','n','O'),1,7,3)
    t.parte(poly([(13,14),(27,14),(28,30),(12,30)],'W','w','Y'))
    t.parte(poly([(12,14),(18,14),(18,26),(12,26)],'B','b','V')); t.parte(poly([(22,14),(28,14),(28,26),(22,26)],'B','b','V'))
    braco(t,(14,17),(8,22),(8,28),3.6,('W','w','Y'))
    braco(t,(26,17),(34,16),(40,14),3.6,('W','w','Y'))
    for (x,y) in ((30,16),(33,15),(36,15)): px(t,[(x,y)],'K')
    t.parte(linha([(40,14),(44,13)],2,'R','r'))
    for (a,b) in [((44,13),(66,6)),((46,10),(62,2)),((46,16),(64,12))]: t.parte(linha([a,b],2.6,'F','f','I'),contorno=False)
    lamina(t,(44,13),(64,7),1.4,('L','l','A'),3)
    t.parte(ret(17,10,23,14,'S','s'))
    rosto(t,20,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='K',boca=False,larg=3,brilho=False)
    px(t,[(20,2),(19,1),(21,1),(20,0),(22,2)],'K'); px(t,[(24,7),(25,8),(25,9),(24,10)],'K')
    t.parte(poly([(13,7),(11,2),(13,-2),(17,-4),(21,-5),(25,-4),(28,-1),(29,4),(27,8),(26,3),(22,2),(20,4),(17,2),(15,6)],'H','h','M'))
    return t
salvar('meliodas_evo',build(),pal(H='#ffe04a',h='#c89a10',M='#fff8b0',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',B='#1e1e24',b='#0a0a10',V='#34343e',
     P='#2a2a3a',p='#141420',Q='#40404c',N='#5a3a2a',n='#2e1e14',O='#7a5a40',R='#8a3a1a',r='#4a1a0a',L='#d8dce6',l='#7a8090',A='#ffffff',F='#2a1a3a',f='#0a0010',I='#6a3a8a'),'#7a3aaa')
