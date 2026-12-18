import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# REINHARD (ref.: anime, o Santo da Espada — cabelo VERMELHO-flamejante curto e arrumado, olhos AZUIS claros, sorriso gentil, uniforme de
# CAVALEIRO branco com ombreiras e detalhes dourados, capa, a espada do dragão REID na bainha à cintura). Pose: em pé sereno, mão
# apoiada no punho da espada embainhada, a outra aberta ao lado. ~60px.
def build():
    t=Tela(76,68,ox=8,oy=8)
    t.parte(poly([(15,16),(35,16),(38,52),(12,52)],'C','c','D'))
    perna(t,(22,38),(18,48),(15,58),(5.4,4.6),('W','w','Y'),('B','b','V'),-1)
    perna(t,(29,38),(33,48),(36,58),(5.4,4.6),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(34,40),(16,40)],'W','w','Y'))
    t.parte(linha([(25,17),(25,38)],1,'G'),contorno=False); t.parte(ret(16,34,34,37,'G','g'))
    t.parte(poly([(14,15),(21,15),(21,20),(14,20)],'G','g','O')); t.parte(poly([(29,15),(36,15),(36,20),(29,20)],'G','g','O'))
    t.parte(linha([(30,36),(44,48)],2.4,'N','n')); t.parte(linha([(26,32),(30,36)],2,'G','g'))
    braco(t,(18,19),(12,26),(10,32),3.8,('W','w','Y'))
    braco(t,(32,19),(32,28),(28,32),3.8,('W','w','Y'))
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(24,13),(25,14),(26,13)],'m')
    t.parte(poly([(18,9),(17,2),(20,-3),(26,-5),(32,-3),(34,2),(33,9),(30,3),(25,2),(21,3)],'H','h','M'))
    px(t,[(22,-1),(28,-2)],'M')
    return t
salvar('reinhard',build(),pal(E='#5ab0ff',H='#e83a2a',h='#901a10',M='#ff8a6a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',G='#ffd23a',g='#a08010',O='#fff08a',
     C='#2a4aa8',c='#14286a',D='#4a6ad8',N='#e8e4d8',n='#a8a090',B='#2a2a34',b='#121218',V='#40404c'),'#ffd23a')
