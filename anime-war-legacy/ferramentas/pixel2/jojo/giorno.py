import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GIORNO (ref.: Vento Aureo — cabelo LOIRO com 3 cachos em rosca na testa e trança atrás, terno ROSA com abertura em CORAÇÃO no peito,
# broches de JOANINHA dourados, olhos azul-esverdeados). Pose: a pose do Giorno — corpo de lado, mão espalmada no peito, a outra braço
# aberto pra trás, joaninha brilhando. ~60px.
def build():
    t=Tela(76,68,ox=8,oy=8)
    t.parte(linha([(18,4),(14,12),(12,22)],[3,2.4],'H','h','I'))
    perna(t,(22,38),(17,48),(14,58),(6,5.4),('M','m','N'),('B','b','V'),-1)
    perna(t,(29,38),(34,48),(37,58),(6,5.4),('M','m','N'),('B','b','V'),1)
    t.parte(poly([(17,16),(34,16),(36,40),(16,40)],'M','m','N'))
    t.parte(poly([(22,18),(25.5,22),(29,18),(29,24),(25.5,28),(22,24)],'S','s','T'))
    for (x,y) in ((20,19),(31,19)): t.parte(el(x,y,1.4,1.2,'G','g'))
    braco(t,(18,19),(10,22),(4,18),4,('M','m','N'))
    braco(t,(33,19),(34,26),(27,25),4,('M','m','N'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,10),(18,2),(22,-2),(30,-2),(34,2),(34,10),(31,4),(26,2),(21,4)],'H','h','I'))
    for x in (21,26,31): t.parte(el(x,-1,2,1.8,'H','h','I')); px(t,[(x,-1)],'h')
    return t
salvar('giorno',build(),pal(E='#2a8a9a',h='#c89a10',H='#ffe04a',I='#fff8b0',M='#ff8ab4',m='#c0507a',N='#ffc0d4',G='#ffd23a',g='#a08010',
     B='#6a3a4a',b='#3a1a2a',V='#8a5a6a'),'#ffd23a')
