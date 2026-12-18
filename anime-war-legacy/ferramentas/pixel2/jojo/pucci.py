import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# PUCCI (ref.: Stone Ocean — padre de pele morena, cabelo BRANCO raspado curto com desenho, sobrancelhas marcadas, BATINA preta com
# detalhes DOURADOS (cruz e botões), luvas; WHITESNAKE tira um DISCO). Pose: uma mão erguida segurando o DISCO prateado brilhante, a
# outra no peito, sereno e perigoso. ~60px.
def build():
    t=Tela(78,68,ox=8,oy=8)
    t.parte(poly([(16,16),(35,16),(40,58),(11,58)],'P','p','Q'))
    bota(t,16,56,7,3,-1,('B','b','V')); bota(t,34,56,7,3,1,('B','b','V'))
    t.parte(linha([(25.5,18),(25.5,54)],1,'G'),contorno=False); t.parte(linha([(21,26),(30,26)],1,'G'),contorno=False)
    t.parte(linha([(25.5,22),(25.5,32)],1,'G'),contorno=False)
    t.parte(ret(16,34,35,37,'G','g'))
    braco(t,(18,19),(22,26),(28,24),4.2,('P','p','Q'),2.4,('W','w','Y'))
    braco(t,(33,19),(40,12),(44,4),4.2,('P','p','Q'),2.4,('W','w','Y'))
    t.parte(el(46,-2,5,5,'L','l','A')); t.parte(el(46,-2,1.4,1.4,'l')); px(t,[(44,-5),(43,-4)],'A')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K')
    t.parte(poly([(19,7),(19,1),(23,-2),(30,-2),(33,1),(33,7),(30,3),(22,3)],'W','w','Y'))
    px(t,[(22,1),(23,0),(28,0),(29,1)],'w')
    return t
salvar('pucci',build(),pal(S='#9a6a4a',s='#6a4228',T='#c08a64',E='#3a2a1a',W='#f0f0f4',w='#a8a8b8',Y='#ffffff',P='#1e1e2a',p='#0a0a14',Q='#383848',
     G='#ffd23a',g='#a08010',B='#2a2a34',b='#121218',V='#40404c',L='#d8dce6',l='#7a8090',A='#ffffff'),'#e0e0ff')
