import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ZELDRIS (ref.: anime — irmão de Meliodas, baixo, cabelo PRETO curto bagunçado, olhar sério de olhos escuros, roupa preta de gola alta
# com placas e detalhes DOURADOS, capa vermelha por dentro, a espada larga do Executor). Pose: estocada firme pra frente com a espada,
# o outro braço pra trás, a capa abrindo. ~50px.
def build():
    t=Tela(80,58,ox=10,oy=8)
    t.parte(poly([(10,14),(28,14),(30,46),(4,44)],'R','r','Q'))
    perna(t,(16,29),(10,36),(8,45),(5,4.4),('P','p','D'),('B','b','V'),-1,7,3)
    perna(t,(22,29),(29,36),(32,45),(5,4.4),('P','p','D'),('B','b','V'),1,7,3)
    t.parte(poly([(12,14),(26,14),(27,31),(11,31)],'P','p','D'))
    for y in (18,23,28): t.parte(linha([(12,y),(26,y)],1,'G'),contorno=False)
    braco(t,(13,17),(8,22),(4,20),3.6,('P','p','D'))
    braco(t,(25,17),(32,17),(38,16),3.6,('P','p','D'))
    espada(t,(36,16),(40,16),(66,14),2,('L','l','A'),('N','n'),('G','g'),2.6)
    t.parte(ret(16,10,22,14,'S','s'))
    rosto(t,19,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,sobr='K',larg=3)
    t.parte(poly([(12,7),(11,1),(14,-3),(19,-4),(24,-3),(27,1),(27,7),(24,3),(20,2),(16,3)],'H','h','M'))
    px(t,[(15,-1),(21,-2)],'M')
    return t
salvar('zeldris',build(),pal(E='#2a2a3a',H='#16141e',h='#000000',M='#3a3448',P='#1e1e24',p='#0a0a10',D='#34343e',G='#ffd23a',g='#a08010',R='#b02030',r='#600a14',Q='#e04a5a',
     B='#2a2a34',b='#121218',V='#40404c',N='#3a2a3a',n='#140a14',L='#c8ccd8',l='#6a7080',A='#ffffff'),'#ff4a6a')
