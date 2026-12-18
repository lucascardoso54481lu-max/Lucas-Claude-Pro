import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# REINHARD ★ (ref.: com a espada REID desembainhada — a lâmina de luz BRANCA-dourada, cabelo vermelho, uniforme branco, a capa azul
# voando, uma FÊNIX de fogo pálido surgindo atrás (Graça do Fênix)). Pose: golpe vertical descendo com a espada brilhante. ~66px.
def build():
    t=Tela(96,78,ox=8,oy=16)
    t.parte(poly([(30,10),(10,-6),(16,6),(4,8),(18,16),(10,24),(26,20)],'F','f','Z'),contorno=False)
    t.parte(poly([(15,16),(35,16),(40,52),(8,50)],'C','c','D'))
    perna(t,(22,38),(15,48),(12,58),(5.4,4.6),('W','w','Y'),('B','b','V'),-1)
    perna(t,(29,38),(36,48),(39,58),(5.4,4.6),('W','w','Y'),('B','b','V'),1)
    t.parte(poly([(17,16),(33,16),(34,40),(16,40)],'W','w','Y'))
    t.parte(ret(16,34,34,37,'G','g'))
    braco(t,(18,19),(26,12),(36,6),3.8,('W','w','Y'))
    braco(t,(32,19),(36,12),(38,6),3.8,('W','w','Y'))
    t.parte(linha([(36,8),(40,4)],2.2,'N','n'))
    lamina(t,(41,3),(70,-14),2.4,('Z','G','Y'),4)
    t.parte(ret(22,12,28,16,'S','s'))
    rosto(t,25,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,9),(17,2),(20,-3),(26,-5),(32,-3),(34,2),(33,9),(30,3),(25,2),(21,3)],'H','h','M'))
    return t
salvar('reinhard_evo',build(),pal(E='#5ab0ff',H='#e83a2a',h='#901a10',M='#ff8a6a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',G='#ffd23a',g='#a08010',
     C='#2a4aa8',c='#14286a',D='#4a6ad8',N='#e8e4d8',n='#a8a090',B='#2a2a34',b='#121218',V='#40404c',F='#ffb060',f='#e86a2a',Z='#fff6d0'),'#ffd23a')
