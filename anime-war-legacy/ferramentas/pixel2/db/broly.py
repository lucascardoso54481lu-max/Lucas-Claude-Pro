import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BROLY (ref.: filme Z "O Lendário Super Saiyajin" — GIGANTE de músculos enormes: trapézio alto, deltoides redondos, peitoral largo,
# abdômen em gomos; JUBA PRETA espessa em mechas pontudas caindo até o meio das costas + franja espetada; TIARA dourada com gema azul,
# brincos, COLAR-placa dourado com gema, braçadeiras no bíceps, MUNHEQUEIRAS douradas com gema; calça BRANCA bufante, PANO VERMELHO
# enrolado na cintura com aba na frente, cinto dourado). Pose: base larga e firme, braço esquerdo flexionado com o punho cerrado,
# o direito erguido segurando a esfera verde (Eraser Cannon), olhar frio de cima. ~84px.
def build():
    t=Tela(104,100,ox=10,oy=16)
    cx=40
    # JUBA atrás (cai pelas costas em mechas)
    t.parte(poly([(30,4),(24,8),(19,16),(15,26),(12,38),(16,34),(15,44),(20,38),(22,46),(26,36),(30,30),(50,30),(54,36),(58,46),(60,38),(65,44),(64,34),(68,38),(65,26),(61,16),(56,8),(50,4)],'H','h','M'))
    for pts in [[(22,14),(18,26),(16,36)],[(26,14),(22,28),(21,40)],[(58,14),(62,26),(64,36)],[(54,14),(58,28),(59,40)]]: t.parte(linha(pts,1,'M'),contorno=False)
    for pts in [[(24,20),(20,34)],[(56,20),(60,34)]]: t.parte(linha(pts,1,'h'),contorno=False)
    # PERNAS: calça branca bufante, tornozelo preso, botas
    t.parte(poly([(25,56),(40,56),(38,66),(33,76),(22,76),(18,66)],'C','c','D'))
    t.parte(poly([(40,56),(55,56),(62,66),(58,76),(47,76),(42,66)],'C','c','D'))
    for pts in [[(24,62),(28,70)],[(32,60),(30,72)],[(48,60),(50,72)],[(56,62),(54,70)]]: t.parte(linha(pts,1,'c'),contorno=False)
    t.parte(ret(22,74,33,77,'C','c')); t.parte(ret(47,74,58,77,'C','c'))
    bota(t,28,77,12,5,-1,('B','b','V')); bota(t,52,77,12,5,1,('B','b','V'))
    # TRONCO em V
    t.parte(poly([(24,24),(56,24),(55,34),(51,52),(29,52),(25,34)],'S','s','T'))
    for s in (-1,1):
        t.parte(el(cx+s*8,31,8.4,5.6,'S','s','T'))
        t.parte(linha([(cx+s*2,36),(cx+s*8,37),(cx+s*14,34)],1,'u'),contorno=False)
        px(t,[(cx+s*5,28),(cx+s*7,28),(cx+s*10,29)],'T')
    t.parte(linha([(cx,27),(cx,49)],1,'u'),contorno=False)
    for y in (40,44,48): t.parte(linha([(cx-6,y),(cx+6,y)],1,'s'),contorno=False)
    for s in (-1,1):
        for y in (39,43,47): px(t,[(cx+s*3,y),(cx+s*4,y)],'T')
        t.parte(linha([(cx+s*12,38),(cx+s*10,50)],1,'s'),contorno=False)
    # trapézio + pescoço
    t.parte(poly([(27,25),(35,17),(45,17),(53,25)],'S','s','T')); t.parte(linha([(36,19),(30,24)],1,'s'),contorno=False); t.parte(linha([(44,19),(50,24)],1,'s'),contorno=False)
    # COLAR-placa dourado
    t.parte(poly([(33,19),(47,19),(45,23),(40,28),(35,23)],'G','g','O')); t.parte(el(cx,23,1.8,1.6,'A','a')); px(t,[(39,22)],'Z')
    # CINTURA: pano vermelho + cinto + aba
    t.parte(poly([(27,48),(53,48),(57,57),(46,55),(40,58),(34,55),(23,57)],'R','r','Q'))
    t.parte(linha([(28,53),(36,55)],1,'r'),contorno=False); t.parte(linha([(52,53),(44,55)],1,'r'),contorno=False)
    t.parte(poly([(36,54),(44,54),(46,68),(40,70),(34,68)],'R','r','Q'))
    t.parte(ret(27,48,53,51,'G','g','O')); t.parte(el(cx,49.5,2,1.6,'A','a')); px(t,[(39,49)],'Z')
    # BRAÇO ESQUERDO (tela) flexionado, punho cerrado
    t.parte(el(22,28,7.4,6.4,'S','s','T')); px(t,[(19,25),(20,24),(22,24)],'T')
    t.parte(linha([(20,31),(15,42)],[9,8],'S','s','T')); t.parte(el(16,37,5.4,6,'S','s','T')); px(t,[(14,35),(15,33)],'T')
    t.parte(linha([(15,43),(17,54)],[7,6],'S','s','T')); t.parte(el(17,57,4.8,4.4,'S','s','T')); px(t,[(15,58),(17,59),(19,58)],'s')
    t.parte(linha([(14,33.5),(21,31)],2,'G','g'))
    t.parte(linha([(15.5,48),(16.8,53)],[8],'G','g','O')); t.parte(el(16,50.5,1.4,1.4,'A','a'))
    # BRAÇO DIREITO erguido com a esfera
    t.parte(el(58,28,7.4,6.4,'S','s','T')); px(t,[(58,24),(60,24),(61,25)],'T')
    t.parte(linha([(60,30),(68,20)],[9,8],'S','s','T')); t.parte(el(65,24,6,5.4,'S','s','T')); px(t,[(64,21),(66,21)],'T')
    t.parte(linha([(68,20),(67,8)],[7,6],'S','s','T')); t.parte(el(67,5,4.6,4.2,'S','s','T'))
    t.parte(linha([(61,23),(65,27)],2,'G','g'))
    t.parte(linha([(67.6,15),(67.3,11)],[8],'G','g','O')); t.parte(el(67.5,13,1.4,1.4,'A','a'))
    t.parte(el(67,-5,7,7,'L','l','W')); t.parte(el(66,-6,3.4,3.4,'W'),contorno=False)
    for (x,y) in ((58,-10),(76,-4),(70,-14),(60,2)): px(t,[(x,y)],'L')
    # CABEÇA
    t.parte(ret(35,13,45,19,'S','s'))
    rosto(t,cx,9,7.4,8.2,olhos=(-3.2,3.2),oy=0,olho='E',boca=False,sobr='K',larg=3)
    px(t,[(35,7),(36,8),(44,8),(45,7)],'K')
    px(t,[(38,15),(39,15),(40,15),(41,15),(42,15)],'s'); px(t,[(34,12),(46,12)],'s')
    for x in (32,48): t.parte(el(x,12,1.2,1.6,'G','g'))
    # cabelo de cima: mechas espetadas pra cima/trás + franja
    t.parte(poly([(32,6),(31,0),(27,-2),(31,-5),(28,-11),(34,-8),(35,-15),(39,-9),(42,-16),(44,-9),(49,-13),(48,-6),(53,-5),(49,-1),(48,6),(45,2),(42,4),(40,1),(37,4),(34,2)],'H','h','M'))
    for pts in [[(34,-6),(35,-1)],[(39,-8),(40,-2)],[(44,-8),(44,-2)],[(48,-4),(47,0)]]: t.parte(linha(pts,1,'M'),contorno=False)
    t.parte(ret(32,1,48,3,'G','g','O')); t.parte(el(cx,2,1.8,1.4,'A','a'))
    for (x0,x1) in ((34,36),(38,40),(42,44)): t.parte(poly([(x0-1,3),(x1+1,3),(x0+1,6)],'H','h'))
    return t
salvar('broly',build(),pal(E='#1a1010',H='#14121c',h='#000000',M='#3e3a52',S='#eeb88a',s='#b07a50',T='#ffd8b0',u='#8a5634',
     C='#f2f2f6',c='#aaaabc',D='#ffffff',R='#a01a2a',r='#5a0a14',Q='#d04a5a',G='#ffd23a',g='#a07a10',O='#fff4a0',A='#2a6ad8',a='#143a8a',Z='#a8d0ff',
     B='#3a2a24',b='#1a1210',V='#5a4a40',L='#4aff5a',l='#14a83a',W='#e0ffe0'),'#6aff6a')
