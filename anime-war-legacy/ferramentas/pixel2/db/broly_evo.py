import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BROLY ★ (ref.: LENDÁRIO SUPER SAIYAJIN, filme Z — o corpo INCHA ainda mais (peitoral e braços gigantes, veias), a JUBA vira um
# leque enorme de mechas espetadas VERDE-AMARELADAS levantadas, olhos BRANCOS sem pupila, boca fechada cerrada, as mesmas
# joias douradas com gemas azuis, calça branca e pano vermelho, AURA verde). Pose: urro com os dois braços flexionados pra baixo e
# punhos cerrados, ombros pra frente, base larguíssima. ~92px.
def build():
    t=Tela(124,112,ox=14,oy=24)
    cx=46
    t.parte(el(cx,34,50,52,'Z'),contorno=False); t.parte(el(cx,34,44,46,'z'),contorno=False)
    # JUBA em leque
    t.parte(poly([(36,8),(26,4),(30,0),(18,-6),(28,-8),(22,-18),(32,-14),(32,-26),(39,-16),(44,-30),(48,-17),(56,-28),(57,-14),(66,-18),(62,-8),(74,-6),(64,0),(68,4),(56,8),(58,18),(66,26),(58,26),(54,20),(38,20),(34,26),(26,26),(34,18)],'H','h','I'))
    for pts in [[(28,-6),(36,0)],[(33,-14),(39,-4)],[(44,-24),(45,-8)],[(55,-22),(51,-6)],[(64,-6),(56,0)],[(30,22),(36,16)],[(62,22),(56,16)]]: t.parte(linha(pts,1,'I'),contorno=False)
    for pts in [[(38,-10),(41,-2)],[(50,-12),(48,-3)]]: t.parte(linha(pts,1,'h'),contorno=False)
    # pernas
    t.parte(poly([(28,62),(46,62),(44,74),(38,86),(24,86),(18,74)],'C','c','D'))
    t.parte(poly([(46,62),(64,62),(74,74),(68,86),(54,86),(48,74)],'C','c','D'))
    for pts in [[(26,68),(30,80)],[(36,66),(34,82)],[(56,66),(58,82)],[(66,68),(62,80)]]: t.parte(linha(pts,1,'c'),contorno=False)
    bota(t,32,86,14,6,-1,('B','b','V')); bota(t,60,86,14,6,1,('B','b','V'))
    # tronco gigante
    t.parte(poly([(22,24),(70,24),(68,38),(62,58),(30,58),(24,38)],'S','s','T'))
    for s in (-1,1):
        t.parte(el(cx+s*11,33,11,7.4,'S','s','T'))
        t.parte(linha([(cx+s*2,39),(cx+s*11,41),(cx+s*20,36)],1,'u'),contorno=False)
        px(t,[(cx+s*6,29),(cx+s*9,28),(cx+s*13,29)],'T')
        for y in (45,49,53): px(t,[(cx+s*4,y),(cx+s*5,y)],'T')
        t.parte(linha([(cx+s*16,42),(cx+s*13,56)],1,'s'),contorno=False)
    t.parte(linha([(cx,29),(cx,56)],1,'u'),contorno=False)
    for y in (44,48,52): t.parte(linha([(cx-8,y),(cx+8,y)],1,'s'),contorno=False)
    t.parte(poly([(26,26),(38,16),(54,16),(66,26)],'S','s','T'))
    t.parte(poly([(38,18),(54,18),(51,23),(46,29),(41,23)],'G','g','O')); t.parte(el(cx,23,2,1.8,'A','a'))
    # cintura
    t.parte(poly([(30,55),(62,55),(67,64),(54,62),(46,65),(38,62),(25,64)],'R','r','Q'))
    t.parte(poly([(41,61),(51,61),(53,76),(46,78),(39,76)],'R','r','Q'))
    t.parte(ret(30,55,62,58,'G','g','O')); t.parte(el(cx,56.5,2.2,1.6,'A','a'))
    # braços flexionados (urro)
    for s in (-1,1):
        t.parte(el(cx+s*26,28,10,8.6,'S','s','T')); px(t,[(cx+s*24,23),(cx+s*27,22),(cx+s*30,24)],'T')
        t.parte(linha([(cx+s*30,32),(cx+s*38,44)],[12,11],'S','s','T')); t.parte(el(cx+s*35,38,7.4,7.4,'S','s','T')); px(t,[(cx+s*34,34),(cx+s*36,33)],'T')
        t.parte(linha([(cx+s*38,45),(cx+s*35,58)],[9,8],'S','s','T')); t.parte(el(cx+s*35,61,6.2,5.6,'S','s','T'))
        px(t,[(cx+s*33,62),(cx+s*35,63),(cx+s*37,62)],'s'); t.parte(linha([(cx+s*37,47),(cx+s*36,54)],1,'u'),contorno=False)
        t.parte(linha([(cx+s*30,33),(cx+s*35,30)],2.2,'G','g'))
        t.parte(linha([(cx+s*36.4,51),(cx+s*35.6,56)],[10],'G','g','O')); t.parte(el(cx+s*36,53.5,1.6,1.6,'A','a'))
    # cabeça
    t.parte(ret(41,13,51,18,'S','s'))
    rosto(t,cx,8,8,8.6,olhos=(-3.4,3.4),oy=-1,olho='W',boca=False,brilho=False,sobr='K',larg=4)
    px(t,[(40,5),(41,6),(51,6),(52,5)],'K')
    t.parte(linha([(42,13),(50,13)],1,'K'),contorno=False); px(t,[(41,14),(51,14)],'K'); px(t,[(44,15),(45,15),(46,15),(47,15),(48,15)],'s')
    for x in (37,55): t.parte(el(x,10,1.2,1.6,'G','g'))
    t.parte(ret(37,-1,55,1,'G','g','O')); t.parte(el(cx,0,1.8,1.4,'A','a'))
    for (x0,x1) in ((39,41),(44,46),(49,51)): t.parte(poly([(x0-1,1),(x1+1,1),(x0+1,4)],'H','h'))
    return t
salvar('broly_evo',build(),pal(H='#c4f040',h='#5a9a10',I='#f4ffb0',S='#f0bc8a',s='#b07a50',T='#ffdcb0',u='#8a5634',
     C='#f2f2f6',c='#aaaabc',D='#ffffff',R='#a01a2a',r='#5a0a14',Q='#d04a5a',G='#ffd23a',g='#a07a10',O='#fff4a0',A='#2a6ad8',a='#143a8a',
     B='#3a2a24',b='#1a1210',V='#5a4a40',W='#ffffff',Z='#d8ffc0',z='#b8ff98'),'#6aff6a')
