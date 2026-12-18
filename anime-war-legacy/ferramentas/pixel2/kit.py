"""peças de apoio do estilo 16/32-bit (rosto, mão, bota). A POSE de cada personagem continua sendo feita à mão no seu script."""
from lib2 import *
def rosto(t,cx,cy,rx=6.2,ry=7.2,olhos=(-3,3),oy=0,larg=3,boca=True,brilho=True,sobr='h',olho='E',fecha=False):
    """cabeça (S/s/T) + olhos (K cílio, olho íris, Y branco), sobrancelha, nariz e boca. Devolve nada; desenha na tela."""
    t.parte(el(cx,cy,rx,ry,'S','s','T'))
    ey=int(cy+oy)
    for dx in olhos:
        x0=int(cx+dx-(larg//2))
        xs=list(range(x0,x0+larg))
        px(t,[(x,ey) for x in xs],'K')
        if fecha: continue
        px(t,[(x,ey+1) for x in xs],olho)
        px(t,[(xs[0] if dx<0 else xs[-1],ey+1)],'Y') if brilho else None
        if sobr: px(t,[(x,ey-2) for x in xs],sobr)
    px(t,[(int(cx),ey+3)],'s')
    if boca: px(t,[(int(cx),ey+5),(int(cx)+1,ey+5)],'m')
def mao(t,x,y,r=2.3):
    t.parte(el(x,y,r,r*0.92,'S','s','T'))
def bota(t,x,y,w=9,h=5,lado=1,c=('B','b','V')):
    """pé com a ponta virada para 'lado' (1 direita, -1 esquerda); (x,y) = calcanhar em cima"""
    if lado>0: t.parte(poly([(x,y),(x+w-2,y),(x+w+1,y+h),(x,y+h)],*c))
    else: t.parte(poly([(x,y),(x-w+2,y),(x-w-1,y+h),(x,y+h)],*c))
