import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JULIUS (ref.: anime — o cavaleiro mais elegante: cabelo ROXO-lilás curto com franja de lado, olhos amarelos, uniforme branco de cavaleiro
# real com detalhes azul e dourado, capa, ESPADA de cavaleiro fina; os seis espíritos-QUASI coloridos flutuando). Pose: estocada elegante
# com a espada, a outra mão atrás das costas, os pontinhos de espíritos girando na lâmina. ~58px.
def build():
    t=Tela(90,66,ox=8,oy=8)
    t.parte(poly([(14,16),(32,16),(34,50),(10,48)],'C','c','D'))
    perna(t,(21,36),(15,45),(12,54),(5.4,4.6),('W','w','Y'),('B','b','V'),-1)
    perna(t,(28,36),(34,45),(37,54),(5.4,4.6),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(17,16),(32,16),(33,38),(16,38)],'W','w','Y'))
    t.parte(ret(16,33,33,36,'G','g'))
    braco(t,(18,19),(14,26),(18,30),3.8,('W','w','Y'))
    braco(t,(31,19),(40,18),(46,17),3.8,('W','w','Y'))
    espada(t,(44,17),(48,17),(76,16),1.2,('L','l','A'),('N','n'),('G','g'),2)
    for k,c in enumerate('ROGVAP'): px(t,[(52+k*4,12+(k%2)*8),(53+k*4,12+(k%2)*8)],c)
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,9),(18,2),(22,-2),(30,-2),(33,2),(33,7),(28,4),(24,6),(21,4),(20,10)],'H','h','M'))
    return t
salvar('julius',build(),pal(E='#e8b020',H='#9a6ad8',h='#5a3a9a',M='#c8a8ff',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',C='#2a4aa8',c='#14286a',D='#4a6ad8',
     G='#ffd23a',g='#a08010',B='#2a2a34',b='#121218',V='#40404c',N='#3a2a3a',n='#140a14',L='#d8dce6',l='#7a8090',A='#ffffff',
     R='#ff4a4a',O='#ff9a2a',P='#c070ff'),'#c8a8ff')
