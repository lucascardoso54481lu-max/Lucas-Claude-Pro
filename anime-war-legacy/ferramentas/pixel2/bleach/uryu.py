import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# URYU (ref.: anime — cabelo PRETO liso com franja caindo no rosto, ÓCULOS retangulares, roupa de QUINCY branca com cruz AZUL e capa
# curta, colar com a cruz Quincy (pentagrama), arco de energia AZUL). Pose: mirando de lado, braço esticado segurando o arco brilhante,
# a outra mão puxando a flecha de luz até o rosto. ~56px.
def build():
    t=Tela(76,62,ox=6,oy=6)
    perna(t,(22,35),(17,44),(15,53),(6,5),('W','w','Y'),('W','w','Y'),-1)
    perna(t,(29,35),(34,44),(36,53),(6,5),('W','w','Y'),('W','w','Y'),1)
    t.parte(poly([(18,16),(33,16),(34,37),(17,37)],'W','w','Y'))
    t.parte(poly([(14,16),(20,16),(18,34),(11,32)],'W','w','Y'))
    t.parte(linha([(25.5,19),(25.5,34)],1.6,'B','b')); t.parte(linha([(21,24),(30,24)],1.6,'B','b'))
    t.parte(ret(17,34,34,36,'B','b'))
    braco(t,(31,19),(40,18),(48,17),3.8,('W','w','Y'))
    braco(t,(19,19),(24,16),(30,13),3.8,('W','w','Y'))
    t.parte(poly([(52,-2),(56,4),(57,17),(56,30),(52,36),(54,30),(55,17),(54,4)],'C','c','A'))
    t.parte(linha([(52,-2),(30,13),(52,36)],1,'c'),contorno=False)
    t.parte(linha([(30,13),(60,15)],1,'A'),contorno=False); px(t,[(61,15),(62,15)],'C')
    t.parte(ret(23,12,28,16,'S','s'))
    rosto(t,25.5,8,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    for x in range(21,31): px(t,[(x,7)],'K')
    t.parte(ret(21,7,24,10,'G')) if False else None
    px(t,[(21,8),(21,9),(24,8),(24,9),(27,8),(27,9),(30,8),(30,9),(22,10),(23,10),(28,10),(29,10)],'K')
    t.parte(poly([(19,8),(19,1),(24,-2),(30,-1),(33,3),(32,9),(30,4),(27,3),(25,8),(23,4),(21,6),(20,11)],'H','h','M'))
    return t
salvar('uryu',build(),pal(E='#2a3a6a',H='#1a1a2a',h='#000000',M='#3a3a54',W='#f4f6fa',w='#a8b0c4',Y='#ffffff',B='#2a5ad8',b='#163a8a',
     C='#7ad0ff',c='#2a8ad8',A='#e8faff'),'#8ad8ff')
