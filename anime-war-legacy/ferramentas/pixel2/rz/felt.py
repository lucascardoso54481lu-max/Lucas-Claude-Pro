import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# FELT (ref.: anime — baixinha, cabelo LOIRO curto bagunçado, olhos VERMELHOS, dente canino, CACHECOL vermelho longo, roupas de ladra
# rasgadas (top curto, short e luvas), descalça/sapatilhas, ADAGA). Pose: correndo com bênção do vento, corpo pra frente, adaga numa mão,
# o cachecol voando atrás com rastros de vento. ~48px.
def build():
    t=Tela(78,56,ox=12,oy=8)
    t.parte(poly([(14,14),(2,10),(-4,14),(4,16),(-2,20),(10,18)],'R','r','Q'))
    for y in (24,30): t.parte(linha([(-8,y),(4,y)],1,'W'),contorno=False)
    perna(t,(18,30),(10,34),(6,40),(4.4,3.8),('S','s','T'),('N','n','O'),-1,6,3)
    perna(t,(23,30),(30,36),(32,44),(4.4,3.8),('S','s','T'),('N','n','O'),1,6,3)
    t.parte(poly([(14,26),(27,26),(28,32),(13,32)],'N','n','O'))
    t.parte(poly([(15,14),(28,12),(28,26),(15,27)],'C','c','D'))
    braco(t,(17,17),(10,22),(6,26),3.4)
    braco(t,(26,16),(32,20),(38,20),3.4)
    lamina(t,(39,20),(48,18),1,('L','l','A'),2)
    t.parte(poly([(14,14),(28,12),(28,16),(14,18)],'R','r','Q'))
    t.parte(ret(19,9,25,13,'S','s'))
    rosto(t,23,5,6,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,larg=3)
    px(t,[(22,10),(23,10),(24,10)],'K'); px(t,[(23,11)],'Y')
    t.parte(poly([(16,6),(14,1),(17,-3),(22,-5),(27,-3),(30,0),(30,6),(27,2),(23,1),(19,3)],'H','h','M'))
    px(t,[(18,-1),(24,-3)],'M')
    return t
salvar('felt',build(),pal(E='#d02a2a',H='#ffe080',h='#c8a040',M='#fff4c0',R='#d02a2a',r='#801010',Q='#ff6a6a',C='#d8c8a8',c='#a08a68',D='#f0e4c8',
     N='#6a4a2a',n='#3a2614',O='#8a6a48',L='#d8dce6',l='#7a8090',A='#ffffff',W='#c8e8ff'),'#ffe080')
