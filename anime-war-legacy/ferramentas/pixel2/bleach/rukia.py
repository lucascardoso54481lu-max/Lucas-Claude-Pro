import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# RUKIA (ref.: anime — baixinha, cabelo PRETO curto na altura do queixo com UMA mecha entre os olhos, olhos VIOLETA grandes,
# shihakusho preto, SODE NO SHIRAYUKI: katana toda BRANCA com fita branca longa saindo do cabo). Pose: estocada pra frente na ponta
# dos pés, a fita voando atrás e cristais de gelo na ponta. ~50px.
def build():
    t=Tela(80,58,ox=6,oy=6)
    t.parte(poly([(14,30),(27,30),(33,44),(25,46),(21,38),(17,46),(9,44)],'X','x','Z'))
    bota(t,10,44,6,3,-1,('W','w','Y')); bota(t,28,44,6,3,1,('W','w','Y'))
    t.parte(poly([(14,15),(27,15),(28,32),(13,32)],'X','x','Z'))
    t.parte(poly([(18,15),(23,15),(20.5,21)],'W','w'))
    t.parte(ret(13,28,28,31,'W','w'))
    braco(t,(15,18),(10,24),(8,30),3.8,('X','x','Z'))
    braco(t,(26,18),(32,21),(37,20),3.8,('X','x','Z'))
    t.parte(linha([(36,21),(31,23)],1.8,'W','w'))
    t.parte(poly([(31,23),(26,30),(18,40),(8,42),(4,48),(12,46),(20,44),(28,34)],'W','w','Y'))
    espada(t,(36,21),(40,19),(66,9),1.4,('W','w','Y'),('W','w'),('W','w'),2.4)
    for (x,y) in ((68,6),(70,9),(67,12),(72,5),(71,12)): px(t,[(x,y)],'I')
    px(t,[(69,8),(69,10),(68,9),(70,9)],'i')
    t.parte(ret(18,11,23,15,'S','s'))
    rosto(t,20.5,7,5.8,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False)
    t.parte(poly([(14,8),(14,1),(18,-2),(24,-2),(27,1),(27,9),(26,12),(25,5),(22,3),(19,3),(16,5),(15,12)],'H','h','M'))
    t.parte(linha([(20,3),(20,7),(19,10)],1,'H'),contorno=False)
    return t
salvar('rukia',build(),pal(E='#7a4ab0',H='#18161e',h='#000000',M='#3a3448',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f4f6fa',w='#a8b0c4',
     Y='#ffffff',I='#c8f0ff',i='#ffffff'),'#bfefff')
