import sys
from lib import *
# DIO — loiro de cabelo arrepiado jogado pra trás, faixa verde com coração na testa, batom/olhos vermelho-âmbar,
# jaqueta amarela curta aberta sobre top preto colado, calça amarela, joelheiras de coração douradas. Pose: facas em leque na mão erguida.
# ASCENDIDO: The World atrás — dourado musculoso, capacete de abas com visor em coração verde, tanques nas costas ligados por tubos, ombreiras com coração; soco MUDA.
evo=len(sys.argv)>1
def corpo(t,dx=0):
    t.parte({**poly([(15+dx,30),(21+dx,30),(20+dx,40),(14+dx,40)],'Y','y','O'),**poly([(23+dx,30),(29+dx,30),(30+dx,40),(24+dx,40)],'Y','y','O')})
    t.parte({**el(17+dx,35,2.2,2,'G','g'),**el(27+dx,35,2.2,2,'G','g')})
    t.parte({**ret(13+dx,40,20+dx,42,'Y','y'),**ret(24+dx,40,31+dx,42,'Y','y')})
    tr=poly([(14+dx,18),(30+dx,18),(30+dx,31),(14+dx,31)],'B','b','Z')
    tr.update(poly([(13+dx,17),(19+dx,17),(18+dx,26),(13+dx,25)],'Y','y','O')); tr.update(poly([(31+dx,17),(25+dx,17),(26+dx,26),(31+dx,25)],'Y','y','O'))
    tr.update(ret(14+dx,29,30+dx,30,'G','g')); tr.update({(22+dx,29):'O',(21+dx,29):'O'})
    t.parte(tr)
    # braço de trás na cintura
    t.parte({**linha([(14+dx,19),(10+dx,24),(14+dx,28)],3.4,'Y','y','O'),**el(14.5+dx,28,1.7,1.7,'S','s')})
    # braço erguido com facas
    t.parte({**linha([(30+dx,19),(35+dx,15),(37+dx,9)],3.4,'Y','y','O'),**el(37+dx,8,2,2,'S','s')})
    for i,a in enumerate([(-4,-6),(-1,-7),(2,-7),(5,-6)]):
        t.parte(linha([(37+dx,7),(37+dx+a[0],7+a[1])],1,'F','f','L'))
    cab=massa([el(22+dx,9,8,7,'H')],'H','h','I')
    cab.update(ret(15+dx,9,28+dx,16,'S','s'))
    cab.update(massa([poly([(13+dx,9),(12+dx,1),(17+dx,5),(19+dx,-1),(23+dx,4),(27+dx,-1),(28+dx,5),(32+dx,2),(30+dx,10),(28+dx,7),(16+dx,7)],'H')],'H','h','I'))
    cab.update(ret(15+dx,7,28+dx,7,'G')); cab.update({(21+dx,7):'O',(22+dx,7):'O',(21+dx,6):'G',(22+dx,6):'G'})
    tira(cab,[(17+dx,9),(18+dx,10),(19+dx,10),(26+dx,9),(25+dx,10),(24+dx,10)],'K')
    olhos(cab,[(18+dx,11),(24+dx,11)],'E','W',2,2)
    cab.update({(21+dx,15):'R',(22+dx,15):'R',(23+dx,15):'R',(23+dx,14):'s'})
    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,48,oy=6); corpo(t); return t
    t=Tela(60,62,oy=5)
    # THE WORLD — tanques nas costas (tubos ligando aos ombros)
    t.parte({**ret(5,14,9,26,'V','v','N'),**ret(31,14,35,26,'V','v','N')})
    t.parte({**linha([(8,14),(12,10)],1.6,'T','t'),**linha([(32,14),(28,10)],1.6,'T','t')})
    t.parte(linha([(10,22),(5,30),(8,36)],4.4,'T','t','U')); t.parte(el(8,38,3,2.6,'T','t','U'))
    tr=massa([el(15,22,5.5,4,'T'),el(25,22,5.5,4,'T'),poly([(11,24),(29,24),(25,37),(15,37)],'T')],'T','t','U')
    tira(tr,[(20,20),(20,21),(20,22),(20,23),(17,28),(18,28),(22,28),(23,28),(17,31),(18,31),(22,31),(23,31)],'t')
    tr.update(poly([(17,33),(23,33),(20,37)],'V','v'))
    t.parte(tr)
    # ombreiras com coração verde
    for cx in (10,30):
        o=el(cx,19,4,3.4,'T','t','U'); o.update({(cx-1,18):'V',(cx+1,18):'V',(cx-1,19):'V',(cx,19):'V',(cx+1,19):'V',(cx,20):'V'}); t.parte(o)
    # cabeça com capacete de abas e visor em coração
    sh=massa([el(20,10,5.5,6,'T'),poly([(13,5),(6,1),(10,9)],'T'),poly([(27,5),(34,1),(30,9)],'T')],'T','t','U')
    sh.update({(x,y):'V' for x,y in [(17,8),(18,8),(22,8),(23,8),(17,9),(18,9),(19,9),(20,9),(21,9),(22,9),(23,9),(18,10),(19,10),(20,10),(21,10),(22,10),(19,11),(20,11),(21,11),(20,12)]})
    tira(sh,[(18,9),(22,9)],'W')
    tira(sh,[(18,14),(19,14),(21,14),(22,14),(20,15)],'t')
    t.parte(sh)
    # soco MUDA
    t.parte(linha([(30,21),(41,16),(50,13)],5,'T','t','U')); t.parte(ret(45,12,46,17,'V','v'))
    f=el(54,12,4.2,3.8,'T','t','U'); tira(f,[(56,10),(56,12),(56,14)],'t'); t.parte(f)
    for (x,y) in [(52,3),(57,21)]: t.parte(el(x,y,2.8,2.4,'U','T'),contorno=False)
    # relógio do tempo parado
    for (x,y) in [(3,4),(57,30),(2,40),(46,26)]: t.parte({(x,y):'L',(x+1,y):'L',(x,y+1):'L'},contorno=False)
    j=Tela(60,62,oy=19,ox=10); corpo(j); return sobrepor(t,j)
PAL={'K':'#140c08',**SK,'H':'#ffd23a','h':'#c89010','I':'#fff090','Y':'#f2c018','y':'#a87a08','O':'#fff0a0','B':'#1e1a22','b':'#0c0a10','Z':'#3a3442',
     'G':'#2aa84a','g':'#14602a','E':'#c02a2a','W':'#ffffff','R':'#a02040','F':'#e0e6f0','f':'#8a94a8','L':'#ffffff',
     'T':'#f0c030','t':'#a07810','U':'#fff0a0','V':'#2a8a40','v':'#145020'}
PAL.update({'N':'#5ad070'})
salvar('dio_evo' if evo else 'dio',build(),PAL)
