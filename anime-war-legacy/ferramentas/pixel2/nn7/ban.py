import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BAN (ref.: anime — alto e magro, cabelo PRATEADO espetado pra trás, olhos VERMELHOS, sorriso de canto, jaqueta VERMELHA de couro sem
# mangas com gola alta aberta no peito com cicatrizes, calça preta justa, botas). Pose: SNATCH — corpo torto e relaxado, braço esticado
# em garra roubando um brilho, o outro balançando o bastão de três seções. ~62px.
def build():
    t=Tela(88,70,ox=8,oy=8)
    perna(t,(22,38),(15,48),(12,58),(5.4,4.6),('P','p','Q'),('B','b','V'),-1)
    perna(t,(29,38),(36,48),(40,58),(5.4,4.6),('P','p','Q'),('B','b','V'),1)
    t.parte(poly([(17,16),(34,16),(35,40),(16,40)],'R','r','Q'))
    t.parte(poly([(22,16),(29,16),(27,32),(24,32)],'S','s','T')); px(t,[(24,22),(25,23),(26,26)],'s')
    braco(t,(18,19),(12,28),(10,36),3.8,('S','s','T'))
    t.parte(linha([(10,36),(4,46)],1.6,'R','r')); t.parte(linha([(4,46),(0,56)],1.6,'R','r')); px(t,[(4,46),(10,36)],'G')
    braco(t,(33,19),(42,20),(50,18),3.8,('S','s','T'))
    for dx in (-2,0,2): t.parte(linha([(51,18+dx),(54,17+dx*1.5)],1,'S','s'))
    t.parte(el(60,16,3,3,'C'),contorno=False)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(26,13),(27,13),(28,12)],'m')
    t.parte(poly([(19,8),(18,1),(21,-4),(18,-8),(24,-6),(26,-12),(30,-6),(36,-9),(35,-3),(40,-2),(35,2),(34,8),(31,3),(26,2),(22,3)],'H','h','M'))
    return t
salvar('ban',build(),pal(E='#d02a2a',H='#d8dce6',h='#8a90a0',M='#ffffff',R='#c0202a',r='#701010',Q='#e85a5a',P='#1e1e24',p='#0a0a10',
     B='#2a2a34',b='#121218',V='#40404c',G='#ffd23a',C='#ffe080'),'#ff4a4a')
