import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ESCANOR ★ (ref.: THE ONE ao meio-dia — gigante SEM CAMISA, corpo brilhando como o sol, bigode, cabelo preto, o SOL em chamas atrás e
# o RHITTA erguido acima da cabeça com as duas mãos, a lâmina em brasa). Pose: machado erguido pra descer o Cruel Sun, orgulhoso. ~76px.
def build():
    t=Tela(104,90,ox=10,oy=18)
    t.parte(el(36,20,30,30,'Z'),contorno=False); t.parte(el(36,20,22,22,'G'),contorno=False)
    perna(t,(30,46),(22,58),(19,68),(10,9),('N','n','O'),('B','b','V'),-1,10,5)
    perna(t,(42,46),(48,58),(51,68),(10,9),('N','n','O'),('B','b','V'),1,10,5)
    t.parte(poly([(18,18),(54,18),(52,48),(20,48)],'S','s','T'))
    px(t,[(29,24),(30,25),(42,24),(41,25),(35,30),(37,30),(35,36),(37,36),(35,42),(37,42)],'s')
    braco(t,(20,22),(16,10),(30,-4),7,('S','s','T'),3.6)
    braco(t,(52,22),(54,8),(40,-4),7,('S','s','T'),3.6)
    t.parte(linha([(35,-2),(60,-22)],2.8,'N','n'))
    t.parte(poly([(52,-26),(68,-36),(76,-22),(62,-14)],'X','x','A'))
    t.parte(el(64,-28,4,4,'G','g','Y'))
    t.parte(ret(31,13,41,18,'S','s'))
    rosto(t,36,8,7.4,7.6,olhos=(-3,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(29,12),(36,10),(43,12),(44,15),(40,13),(36,14),(32,13),(28,15)],'H','h','M'))
    t.parte(poly([(28,6),(28,0),(32,-4),(40,-4),(44,0),(44,6),(40,2),(32,2)],'H','h','M'))
    return t
salvar('escanor_evo',build(),pal(S='#f0b880',s='#b07a48',T='#ffd8a8',E='#3a2a1a',H='#1a1418',h='#000000',M='#3a3440',N='#2a2a34',n='#121218',O='#40404c',
     B='#3a2a1e',b='#1e140e',V='#5a4a3a',X='#ffd8a0',x='#c87a2a',A='#ffffff',G='#ffb020',g='#c86a0a',Y='#fff4a0',Z='#fff0b0'),'#ffb020')
