import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SOMBRA (ref.: o próprio desenho antigo do jogo — espectro de CAPUZ BRANCO grande, o rosto um VAZIO negro com dois olhos
# brancos, manto escuro que termina em fiapos, mãos de garra pálidas, fragmentos de sombra caindo). Pose: flutuando curvado pra frente,
# garras abertas de um lado e do outro. ~54px.
def build():
    t=Tela(76,64,ox=8,oy=4)
    t.parte(poly([(18,22),(38,22),(42,46),(38,52),(34,46),(30,54),(26,46),(22,52),(18,46),(14,48)],'X','x','Z'))
    braco(t,(18,24),(8,28),(4,36),4,('X','x','Z'),2.6,('C','c','A'))
    braco(t,(38,24),(48,28),(52,36),4,('X','x','Z'),2.6,('C','c','A'))
    for x in (4,52):
        for dx in (-2,0,2): t.parte(linha([(x+dx,38),(x+dx*1.4,42)],1,'C'),contorno=False)
    t.parte(poly([(14,14),(18,4),(28,0),(38,4),(42,14),(42,24),(36,22),(20,22),(14,24)],'C','c','A'))
    t.parte(el(28,15,8,7,'X','x'))
    px(t,[(24,14),(25,14),(31,14),(32,14),(24,15),(25,15),(31,15),(32,15)],'W')
    for (x,y) in ((10,54),(20,58),(36,58),(44,54)): t.parte(el(x,y,1.4,1.4,'X'),contorno=False)
    return t
salvar('sombra',build(),pal(C='#f2eef6',c='#a8a0b8',A='#ffffff',X='#0d0716',x='#040208',Z='#2a1a40',W='#ffffff'),'#7c4dff')
