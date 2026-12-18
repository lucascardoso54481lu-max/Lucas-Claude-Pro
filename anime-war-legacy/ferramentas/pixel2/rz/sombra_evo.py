import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SOMBRA ★ (ref.: o desenho antigo — o mesmo espectro de capuz branco agora com CHIFRES negros saindo do capuz, olhos ROXOS, manto maior
# e o CAJADO alto de sombra com cristal VIOLETA no topo). Pose: flutuando com o cajado erguido de lado, a outra garra aberta. ~62px.
def build():
    t=Tela(84,74,ox=8,oy=10)
    t.parte(linha([(50,64),(52,-2)],2,'Z','x')); t.parte(el(52,-6,4,5,'V','v','E'))
    t.parte(poly([(16,22),(40,22),(46,52),(40,58),(36,50),(30,60),(26,50),(20,58),(14,50),(10,54)],'X','x','Z'))
    braco(t,(18,24),(8,30),(4,38),4,('X','x','Z'),2.6,('C','c','A'))
    braco(t,(38,24),(46,26),(50,22),4,('X','x','Z'),2.6,('C','c','A'))
    for dx in (-2,0,2): t.parte(linha([(4+dx,40),(4+dx*1.4,44)],1,'C'),contorno=False)
    for s in (-1,1): t.parte(linha([(28+s*8,6),(28+s*12,-2),(28+s*10,-8)],2,'X','x'))
    t.parte(poly([(12,14),(17,4),(28,0),(39,4),(44,14),(44,26),(37,22),(19,22),(12,26)],'C','c','A'))
    t.parte(el(28,15,8.6,7.4,'X','x'))
    px(t,[(24,14),(25,14),(31,14),(32,14),(24,15),(25,15),(31,15),(32,15)],'E')
    return t
salvar('sombra_evo',build(),pal(C='#f2eef6',c='#a8a0b8',A='#ffffff',X='#0d0716',x='#040208',Z='#2a1a40',V='#7c4dff',v='#3a1aa8',E='#b07aff'),'#7c4dff')
