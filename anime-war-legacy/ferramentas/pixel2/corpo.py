"""peças soltas (membros, lâminas, paleta de pele). Cada personagem monta a PRÓPRIA pose com elas no seu script."""
from kit import *
import math
PELE={'K':'#0a0a10','S':'#eeb88a','s':'#b07a50','T':'#ffd6ae','E':'#1a1010','Y':'#ffffff','m':'#8a3a2a','h':'#000000'}
def perna(t,q,j,p,e=(6,5),c=('P','p','Q'),pe=('B','b','V'),lado=1,pw=8,ph=4):
    t.parte(linha([q,j,p],list(e),*c)); bota(t,p[0],p[1]-2,pw,ph,lado,pe)
def braco(t,o,co,m,e=4.4,c=('S','s','T'),r=2.4,mc=None):
    t.parte(linha([o,co,m],e,*c))
    if mc: t.parte(el(m[0],m[1],r,r*0.92,*mc))
    else: mao(t,m[0],m[1],r)
def lamina(t,a,b,larg=1.6,c=('L','l','X'),ponta=3):
    """lâmina reta de a (base) até b (ponta afiada)"""
    dx,dy=b[0]-a[0],b[1]-a[1]; n=math.hypot(dx,dy) or 1; ux,uy=dx/n,dy/n; nx,ny=-uy*larg,ux*larg
    q=(b[0]-ux*ponta,b[1]-uy*ponta)
    t.parte(poly([(a[0]+nx,a[1]+ny),(q[0]+nx,q[1]+ny),b,(q[0]-nx,q[1]-ny),(a[0]-nx,a[1]-ny)],*c))
def espada(t,cabo,guarda,ponta,larg=1.6,cl=('L','l','X'),cc=('N','n'),cg=('G','g'),gl=3):
    """cabo -> guarda -> lâmina até a ponta (guarda perpendicular)"""
    t.parte(linha([cabo,guarda],2,*cc))
    dx,dy=ponta[0]-guarda[0],ponta[1]-guarda[1]; n=math.hypot(dx,dy) or 1; nx,ny=-dy/n*gl,dx/n*gl
    lamina(t,guarda,ponta,larg,cl)
    if cg: t.parte(linha([(guarda[0]+nx,guarda[1]+ny),(guarda[0]-nx,guarda[1]-ny)],1.6,*cg))
def pal(**kw):
    d=dict(PELE); d.update(kw); return d
