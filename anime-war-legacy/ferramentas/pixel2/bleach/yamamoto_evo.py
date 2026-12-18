import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# YAMAMOTO ★ (ref.: BANKAI Zanka no Tachi — velho SEM CAMISA, musculoso e cheio de cicatrizes, pele escurecida de calor, barba branca,
# a espada vira uma lâmina FINA e CARBONIZADA preta, o ar em volta tremendo de calor). Pose: espada estendida pra frente numa mão, a
# outra fechada, base firme; brasas subindo. ~62px.
def build():
    t=Tela(90,72,ox=6,oy=10)
    t.parte(poly([(19,36),(34,36),(39,54),(30,56),(27,46),(24,56),(14,54)],'X','x','Z'))
    bota(t,15,54,7,3,-1,('W','w','Y')); bota(t,34,54,7,3,1,('W','w','Y'))
    t.parte(poly([(17,16),(36,16),(36,38),(17,38)],'S','s','T'))
    for (a,b) in [((20,20),(28,30)),((31,19),(33,34)),((22,32),(30,36))]: t.parte(linha([a,b],1,'s'),contorno=False)
    t.parte(ret(16,34,37,37,'X','x'))
    braco(t,(19,20),(12,28),(14,34),5,('S','s','T'),2.8)
    braco(t,(34,20),(44,22),(52,20),5,('S','s','T'),2.8)
    t.parte(linha([(53,20),(56,19)],2,'N','n'))
    lamina(t,(56,19),(82,14),1,('C','c','F'),3)
    for (x,y) in ((60,10),(66,8),(72,9),(78,10),(62,24),(70,22),(44,6),(14,10),(40,2)): px(t,[(x,y),(x,y-1)],'F'); px(t,[(x+1,y-2)],'I')
    t.parte(ret(23,12,30,16,'S','s'))
    rosto(t,26.5,6,6.4,7,olhos=(-2.5,3),oy=1,olho='F',boca=False,sobr=None)
    px(t,[(22,1),(23,2),(24,3),(30,1),(29,2),(28,3)],'s')
    t.parte(poly([(20,7),(17,9),(19,10),(23,8)],'W','w')); t.parte(poly([(33,7),(36,9),(34,10),(30,8)],'W','w'))
    t.parte(poly([(21,10),(32,10),(33,16),(30,24),(27,30),(24,24),(20,16)],'W','w','Y'))
    return t
salvar('yamamoto_evo',build(),pal(S='#c8885a',s='#8a5230',T='#e8aa7a',E='#3a2a1a',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     N='#4a2a1a',n='#200a04',C='#1e1814',c='#0a0606',F='#ff6a1a',I='#ffe04a'),'#ff5a1a')
