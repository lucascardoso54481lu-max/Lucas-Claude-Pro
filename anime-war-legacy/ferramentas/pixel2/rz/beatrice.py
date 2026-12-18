import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BEATRICE (ref.: anime — baixinha, cabelo LOIRO em dois enormes CACHOS-BROCA de cada lado, olhos azuis com BORBOLETA nas pupilas,
# coroa pequena, vestido ROSA-vermelho de babados com mangas bufantes e meias listradas). Pose: braços cruzados de pirraça... soltando
# MINYA: cristais ROXOS de ponta voando ao lado. ~46px.
def build():
    t=Tela(76,56,ox=10,oy=8)
    for s in (-1,1):
        for k in range(3): t.parte(el(21+s*(10+k*0.6),6+k*5,3.6-k*0.4,3,'H','h','M'))
    t.parte(linha([(18,32),(17,39),(17,44)],[3.4,3],'W','R'),contorno=True); bota(t,17,42,5,3,-1,('B','b','V'))
    t.parte(linha([(24,32),(25,39),(26,44)],[3.4,3],'W','R'),contorno=True); bota(t,26,42,5,3,1,('B','b','V'))
    for y in (35,38,41): px(t,[(16,y),(17,y),(18,y),(25,y),(26,y),(27,y)],'R')
    t.parte(poly([(15,14),(27,14),(32,34),(10,34)],'P','p','Q'))
    t.parte(linha([(11,33),(31,33)],1.4,'W'),contorno=False)
    t.parte(el(14,17,3,2.6,'P','p','Q')); t.parte(el(28,17,3,2.6,'P','p','Q'))
    braco(t,(15,19),(22,24),(27,22),3,('P','p','Q')); braco(t,(27,19),(20,24),(15,22),3,('P','p','Q'))
    for (x,y) in ((42,6),(48,14),(42,20),(52,4)): t.parte(poly([(x-4,y),(x,y-2),(x+5,y),(x,y+2)],'V','v','U'))
    t.parte(ret(18,10,24,14,'S','s'))
    rosto(t,21,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,larg=3)
    px(t,[(18,7),(24,7)],'Y')
    t.parte(poly([(14,6),(15,0),(20,-3),(26,-1),(28,6),(25,2),(21,2),(17,3)],'H','h','M'))
    t.parte(poly([(18,-2),(19,-6),(21,-4),(23,-6),(24,-2)],'G','g'))
    return t
salvar('beatrice',build(),pal(E='#3a6ad8',H='#ffe080',h='#c8a040',M='#fff4c0',P='#e04a6a',p='#a01a3a',Q='#ff8aa0',W='#f4f4f8',R='#d02a4a',
     B='#3a1a2a',b='#1e0a14',V='#a06ad8',v='#5a2a9a',U='#d8b0ff',G='#ffd23a',g='#a08010'),'#c070ff')
