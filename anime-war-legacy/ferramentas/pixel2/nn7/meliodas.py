import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MELIODAS (ref.: anime — baixinho, cabelo LOIRO bagunçado com mechas, olhos VERDES, camisa branca com colete PRETO curto, gravata
# VERDE, calça escura, a espada curta de cabo de DRAGÃO quebrada). Pose: FULL COUNTER — de lado, a espada na mão da frente em guarda
# baixa, a outra mão aberta recebendo o golpe com brilho de reflexo. ~48px.
def build():
    t=Tela(72,56,ox=8,oy=8)
    perna(t,(17,29),(12,36),(10,45),(5,4.4),('P','p','Q'),('N','n','O'),-1,7,3)
    perna(t,(23,29),(29,36),(31,45),(5,4.4),('P','p','Q'),('N','n','O'),1,7,3)
    t.parte(poly([(13,14),(27,14),(28,30),(12,30)],'W','w','Y'))
    t.parte(poly([(12,14),(18,14),(18,26),(12,26)],'B','b','V')); t.parte(poly([(22,14),(28,14),(28,26),(22,26)],'B','b','V'))
    t.parte(poly([(19,14),(21,14),(21,22),(20,23),(19,22)],'G','g'))
    braco(t,(14,17),(8,20),(4,16),3.6,('W','w','Y'))
    t.parte(el(3,15,4,4,'C'),contorno=False); t.parte(el(4,16,2.2,2,'S','s','T'))
    braco(t,(26,17),(32,22),(38,22),3.6,('W','w','Y'))
    t.parte(linha([(37,22),(41,22)],2,'R','r')); t.parte(el(36,22,1.6,1.6,'R','r'))
    lamina(t,(42,22),(60,26),1.6,('L','l','A'),3)
    t.parte(ret(17,10,23,14,'S','s'))
    rosto(t,20,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,larg=3)
    px(t,[(19,10),(20,10),(21,10)],'m')
    t.parte(poly([(13,7),(11,2),(13,-2),(17,-4),(21,-5),(25,-4),(28,-1),(29,4),(27,8),(26,3),(22,2),(20,4),(17,2),(15,6)],'H','h','M'))
    px(t,[(15,-1),(21,-3),(25,-1)],'M')
    return t
salvar('meliodas',build(),pal(E='#3aa84a',H='#ffe04a',h='#c89a10',M='#fff8b0',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',B='#1e1e24',b='#0a0a10',V='#34343e',
     G='#2a8a4a',g='#145a2a',P='#2a2a3a',p='#141420',Q='#40404c',N='#5a3a2a',n='#2e1e14',O='#7a5a40',R='#8a3a1a',r='#4a1a0a',L='#d8dce6',l='#7a8090',A='#ffffff',C='#c8f0ff'),'#8adcff')
