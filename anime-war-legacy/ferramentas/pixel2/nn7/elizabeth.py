import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ELIZABETH (ref.: anime — cabelo PRATEADO bem longo cobrindo um olho, olhos azuis (o olho escondido tem o símbolo da DEUSA dourado),
# uniforme de garçonete do Boar Hat: blusa branca com gravata, saia curta, meias pretas). Pose: as duas mãos juntas à frente emitindo a
# luz de CURA dourada, olhar sereno. ~56px.
def build():
    t=Tela(76,62,ox=8,oy=6)
    t.parte(poly([(14,8),(17,0),(25,-3),(33,0),(36,8),(38,40),(30,36),(30,20),(19,20),(19,36),(11,40)],'L','l','Q'))
    t.parte(linha([(22,36),(20,45),(19,53)],[4,3.4],'P','p','J')); bota(t,19,51,6,3,-1,('P','p','J'))
    t.parte(linha([(28,36),(30,45),(31,53)],[4,3.4],'P','p','J')); bota(t,31,51,6,3,1,('P','p','J'))
    t.parte(poly([(18,30),(32,30),(35,38),(15,38)],'B','b','Z'))
    t.parte(poly([(19,17),(31,17),(32,32),(18,32)],'W','w','Y'))
    t.parte(poly([(24,17),(26,17),(26,24),(25,25),(24,24)],'B','b'))
    braco(t,(20,20),(30,26),(38,23),3.4,('W','w','Y'))
    braco(t,(30,20),(36,22),(40,20),3.4,('W','w','Y'))
    t.parte(el(46,21,6,6,'O'),contorno=False); t.parte(el(46,21,3,3,'Y'),contorno=False)
    t.parte(ret(22,13,28,17,'S','s'))
    rosto(t,25,8,6,6.8,olhos=(-2.5,3),oy=0,olho='A',boca=False,sobr='l')
    px(t,[(22,9),(23,9)],'E')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,9),(30,5),(26,4),(23,8),(21,10)],'L','l','Q'))
    t.parte(poly([(22,5),(25,4),(25,11),(22,13)],'L','l'))
    return t
salvar('elizabeth',build(),pal(A='#3a8ad8',E='#ffb300',L='#e0e4ee',l='#9aa0b4',Q='#ffffff',W='#f4f4f8',w='#a8a8b8',Y='#fffbe0',B='#e86a2a',b='#a03a0a',Z='#ffa060',
     P='#1e1e24',p='#0a0a10',J='#34343e',O='#ffe080'),'#ffe080')
