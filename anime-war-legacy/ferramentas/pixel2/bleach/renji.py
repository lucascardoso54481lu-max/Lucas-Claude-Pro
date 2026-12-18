import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# RENJI (ref.: anime — cabelo VERMELHO longo preso num rabo alto, bandana branca na testa, sobrancelhas TATUADAS pretas em zigue-zague,
# shihakusho preto com braços tatuados, ZABIMARU: lâmina serrilhada em SEGMENTOS que se estica como chicote). Pose: braço lançando
# Zabimaru num arco largo por cima, os segmentos espalhados no ar. ~58px.
def build():
    t=Tela(96,72,ox=4,oy=14)
    t.parte(poly([(24,0),(22,-5),(16,-8),(21,-10),(17,-15),(24,-12),(26,-18),(29,-12),(34,-14),(32,-9),(37,-7),(31,-4),(30,0)],'H','h','M')); px(t,[(22,-9),(26,-13),(30,-10)],'M')
    t.parte(poly([(19,33),(34,33),(40,50),(31,52),(27,42),(23,52),(13,50)],'X','x','Z'))
    bota(t,14,50,7,3,-1,('W','w','Y')); bota(t,35,50,7,3,1,('W','w','Y'))
    t.parte(poly([(19,16),(34,16),(35,35),(18,35)],'X','x','Z'))
    t.parte(poly([(23,16),(30,16),(26.5,23)],'S','s','T'))
    t.parte(ret(18,31,35,34,'W','w'))
    braco(t,(20,19),(14,26),(13,32),4.4)
    for y in (22,25,28): px(t,[(15,y),(16,y)],'K')
    braco(t,(33,18),(40,12),(46,6),4.4)
    px(t,[(38,13),(40,11),(42,9)],'K')
    pts=[(48,4),(55,-4),(63,-7),(71,-5),(78,0),(82,8),(83,16)]
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; lamina(t,a,b,2.2,('L','l','A'),2)
        px(t,[(int((a[0]+b[0])/2),int((a[1]+b[1])/2)-2)],'A')
    t.parte(linha([(46,6),(49,3)],2,'R','r'))
    t.parte(ret(23,12,30,16,'S','s'))
    rosto(t,26.5,8,6.4,7,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr=None)
    for (x,y) in ((22,5),(23,4),(24,5),(25,4),(28,4),(29,5),(30,4),(31,5)): px(t,[(x,y)],'K')
    t.parte(poly([(19,5),(19,1),(23,-1),(30,-1),(34,1),(34,5)],'H','h','M'))
    t.parte(poly([(19,3),(21,3),(21,11),(19,9)],'H','h')); t.parte(poly([(32,3),(34,3),(34,9),(32,11)],'H','h')); t.parte(ret(19,1,34,3,'W','w','Y')); t.parte(ret(25,-3,29,0,'W','w'))
    return t
salvar('renji',build(),pal(E='#7a2a2a',H='#d8202a',h='#801010',M='#ff5a5a',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f0f0f4',w='#a8a8b8',
     L='#d8dce6',l='#7a8090',A='#ffffff',R='#7a3a1a',r='#3a1a0a'),'#ff4a4a')
