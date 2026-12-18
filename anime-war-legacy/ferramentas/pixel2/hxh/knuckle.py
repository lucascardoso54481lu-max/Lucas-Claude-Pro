import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KNUCKLE (ref.: anime 2011 — POMPADOUR castanho enorme, olhar bravo, terno ESCURO aberto com camisa vermelha, sem gravata; o mascote
# POTCLEAN (bichinho redondo roxo com número) grudado no alvo). Pose: soco de gancho com o punho envolto em aura, o Potclean flutuando
# ao lado, peito pra frente de valentão. ~60px.
def build():
    t=Tela(80,68,ox=6,oy=12)
    perna(t,(22,38),(16,48),(13,58),(6,5.4),('C','c','D'),('B','b','V'),-1)
    perna(t,(30,38),(36,48),(39,58),(6,5.4),('C','c','D'),('B','b','V'),1)
    t.parte(poly([(16,16),(36,16),(37,40),(15,40)],'C','c','D'))
    t.parte(poly([(22,16),(30,16),(28,30),(24,30)],'R','r'))
    braco(t,(18,19),(12,26),(14,32),4.6,('C','c','D'),2.8)
    braco(t,(34,19),(42,22),(48,16),4.6,('C','c','D'),3)
    t.parte(el(49,15,5,5,'A'),contorno=False); t.parte(el(49,15,3,2.8,'S','s','T'))
    t.parte(el(62,6,5,5,'P','p','Q')); px(t,[(60,5),(64,5)],'K'); px(t,[(61,8),(62,8),(63,8)],'Y')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(19,6),(18,0),(21,-5),(28,-8),(37,-7),(40,-4),(36,-1),(34,6),(31,1),(22,1)],'H','h','M'))
    return t
salvar('knuckle',build(),pal(E='#3a2a1a',H='#6a3a1e',h='#3a1e0a',M='#9a6a3a',C='#1e1e2a',c='#0a0a14',D='#383848',R='#c0202a',r='#701010',
     B='#2a2a34',b='#121218',V='#40404c',A='#ffd8a0',P='#9a6ad8',p='#5a3a9a',Q='#c8a8ff'),'#c8a8ff')
