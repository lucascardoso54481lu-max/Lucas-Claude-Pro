import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# TENSHINHAN (ref.: anime Z — alto e CARECA, TERCEIRO OLHO na testa, sobrancelhas grossas, sem camisa (ou regata verde), calça VERDE
# folgada, faixa VERMELHA/marrom, munhequeiras). Pose: KIKOHO — mãos juntas formando um TRIÂNGULO pra frente, o feixe amarelo saindo
# do triângulo, pernas firmes. ~60px.
def build():
    t=Tela(84,68,ox=8,oy=8)
    perna(t,(22,36),(16,46),(13,56),(8,7),('G','g','J'),('B','b','V'),-1,9,4)
    perna(t,(31,36),(37,46),(40,56),(8,7),('G','g','J'),('B','b','V'),1,9,4)
    t.parte(poly([(16,16),(36,16),(35,38),(17,38)],'S','s','T'))
    px(t,[(22,22),(23,23),(30,22),(29,23),(25,28),(27,28),(25,32),(27,32)],'s')
    t.parte(ret(16,34,37,38,'R','r'))
    braco(t,(18,20),(28,26),(40,22),4.6)
    braco(t,(34,20),(40,24),(43,20),4.6)
    t.parte(ret(36,20,40,24,'R','r'))
    t.parte(poly([(46,14),(51,22),(41,22)],'L','l'),contorno=False); t.parte(poly([(46,17),(49,21),(43,21)],'Z'),contorno=False)
    t.parte(ret(52,14,74,22,'L'),contorno=False); t.parte(ret(52,16,74,20,'Z'),contorno=False)
    t.parte(ret(23,12,30,16,'S','s'))
    rosto(t,26.5,6,6.6,7.4,olhos=(-3,3),oy=2,olho='E',boca=False,sobr='K')
    px(t,[(26,2),(27,2)],'K'); px(t,[(26,3),(27,3)],'E'); px(t,[(26,4),(27,4)],'K')
    return t
salvar('tenshinhan',build(),pal(E='#1a1010',G='#3a8a4a',g='#1e5a2a',J='#5ab06a',R='#c0402a',r='#7a1a10',B='#2a2a34',b='#121218',V='#40404c',
     L='#ffe04a',l='#d89a1a',Z='#fffbe0'),'#ffe04a')
