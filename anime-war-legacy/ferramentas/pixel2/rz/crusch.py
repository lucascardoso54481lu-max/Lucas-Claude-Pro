import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# CRUSCH (ref.: anime — cabelo VERDE-escuro bem longo e liso, olhos âmbar firmes, uniforme MILITAR masculino branco e azul-escuro
# com dragonas douradas e capa, espada de punho elaborado). Pose: golpe horizontal de longo alcance (Cem Homens) — a espada varrendo,
# um ARCO de vento cortante à frente, o cabelo voando. ~60px.
def build():
    t=Tela(90,68,ox=8,oy=8)
    t.parte(poly([(16,8),(19,0),(26,-3),(33,0),(36,8),(30,40),(26,24),(20,30),(12,40)],'H','h','M'))
    perna(t,(22,38),(16,48),(13,58),(5.4,4.6),('U','u','J'),('B','b','V'),-1)
    perna(t,(29,38),(35,48),(38,58),(5.4,4.6),('U','u','J'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(34,40),(16,40)],'W','w','Y'))
    for y in (20,25,30): px(t,[(23,y),(27,y)],'G')
    t.parte(poly([(14,15),(20,15),(20,19),(14,19)],'G','g')); t.parte(poly([(30,15),(36,15),(36,19),(30,19)],'G','g'))
    braco(t,(18,19),(12,26),(12,32),3.8,('W','w','Y'))
    braco(t,(32,19),(40,22),(46,22),3.8,('W','w','Y'))
    espada(t,(44,22),(48,22),(70,18),1.4,('L','l','A'),('N','n'),('G','g'),2.2)
    t.parte(linha([(72,6),(80,14),(82,24),(78,32)],1.6,'C','c'),contorno=False)
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,10),(30,5),(26,4),(21,6)],'H','h','M'))
    return t
salvar('crusch',build(),pal(E='#c88a2a',H='#1e5a3a',h='#0e3a22',M='#3a8a5a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',U='#1e2a4a',u='#0e1628',J='#344468',
     G='#ffd23a',g='#a08010',B='#2a2a34',b='#121218',V='#40404c',N='#3a2a1a',n='#140a04',L='#d8dce6',l='#7a8090',A='#ffffff',C='#c8ffe0',c='#6ad8a0'),'#a8ffd0')
