"""ferramentas de pixel art (camadas com contorno próprio). Cada personagem é desenhado do zero no seu arquivo."""
from PIL import Image, ImageDraw
import math, json
class Tela:
    def __init__(s,W=44,H=42,oy=0,ox=0): s.W,s.H,s.oy,s.ox=W,H,oy,ox; s.G=[[' ']*W for _ in range(H)]
    def parte(s,cel,contorno=True):
        W,H=s.W,s.H
        cel={(x+s.ox,y+s.oy):c for (x,y),c in cel.items()}
        if contorno:
            for (x,y) in cel:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    a,b=x+dx,y+dy
                    if 0<=a<W and 0<=b<H and (a,b) not in cel: s.G[b][a]='K'
        for (x,y),c in cel.items():
            if 0<=x<W and 0<=y<H: s.G[y][x]=c
    def esp(s,d,troca=None):
        troca=troca or {}
        return {(s.W-1-2*s.ox-x,y):troca.get(c,c) for (x,y),c in d.items()}
    def grade(s): return [''.join(r) for r in s.G]
def rows(lst):
    d={}
    for y,x,t in lst:
        for i,c in enumerate(t):
            if c!=' ': d[(x+i,y)]=c
    return d
def el(cx,cy,rx,ry,c,cs=None,ch=None):
    pts=set()
    for y in range(int(cy-ry)-1,int(cy+ry)+2):
        for x in range(int(cx-rx)-1,int(cx+rx)+2):
            if ((x+0.5-cx)/rx)**2+((y+0.5-cy)/ry)**2<=1: pts.add((x,y))
    return sombrear(pts,c,cs,ch)
def sombrear(pts,c,cs=None,ch=None,lado=1):
    d={}
    pts=set(pts)
    for (x,y) in pts:
        c0=c
        if cs and ((x+lado,y) not in pts or (x,y+1) not in pts): c0=cs
        elif ch and ((x-lado,y) not in pts or (x,y-1) not in pts): c0=ch
        d[(x,y)]=c0
    return d
def poly(pts,c,cs=None,ch=None):
    ys=[q[1] for q in pts]; xs=[q[0] for q in pts]; P=set()
    for y in range(int(min(ys))-1,int(max(ys))+2):
        for x in range(int(min(xs))-1,int(max(xs))+2):
            tx,ty=x+0.5,y+0.5; dd=False
            for i in range(len(pts)):
                (xi,yi),(xj,yj)=pts[i],pts[i-1]
                if (yi>ty)!=(yj>ty) and tx<(xj-xi)*(ty-yi)/(yj-yi)+xi: dd=not dd
            if dd: P.add((x,y))
    return sombrear(P,c,cs,ch)
def linha(pts,e,c,cs=None,ch=None):
    P=set()
    if not isinstance(e,(list,tuple)): e=[e]*(len(pts)-1)
    for i in range(len(pts)-1):
        (x1,y1),(x2,y2)=pts[i],pts[i+1]; n=int(math.hypot(x2-x1,y2-y1)*4)+1
        for k in range(n+1):
            t=k/n; cx,cy=x1+(x2-x1)*t,y1+(y2-y1)*t; r=e[i]/2
            for yy in range(int(cy-r)-1,int(cy+r)+2):
                for xx in range(int(cx-r)-1,int(cx+r)+2):
                    if (xx+0.5-cx)**2+(yy+0.5-cy)**2<=r*r: P.add((xx,yy))
    return sombrear(P,c,cs,ch)
def ret(x0,y0,x1,y1,c,cs=None,ch=None):
    return sombrear({(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)},c,cs,ch)
def salvar(nome,t,PAL,pasta='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out'):
    import os; os.makedirs(pasta,exist_ok=True)
    g=t.grade()
    falta=set(''.join(g))-set(PAL)-{' '}
    assert not falta,(nome,falta)
    json.dump({'g':g,'p':PAL},open(f'{pasta}/{nome}.json','w'))
    esc=min(24,1000//max(t.W,t.H)); im=Image.new('RGB',(1024,1024),'#ffffff'); dr=ImageDraw.Draw(im)
    ox=(1024-t.W*esc)//2; oy=(1024-t.H*esc)//2
    for y in range(t.H):
        for x in range(t.W):
            c=g[y][x]
            if c!=' ': dr.rectangle([ox+x*esc,oy+y*esc,ox+x*esc+esc-1,oy+y*esc+esc-1],fill=PAL[c])
    im.save(f'{pasta}/{nome}.png')
def uniao(*ds): 
    s=set()
    for d in ds: s|=set(d)
    return s
def massa(formas,c,cs=None,ch=None):
    """une várias formas (dicts/sets de pixels) e sombreia o conjunto uma vez só"""
    return sombrear(uniao(*formas),c,cs,ch)
def olhos(d,pts,cor='K',brilho='W',alt=2,larg=2):
    """olhos simples: pts = lista de (x,y) do canto sup. esquerdo; brilho no canto de dentro"""
    for i,(x,y) in enumerate(pts):
        for yy in range(alt):
            for xx in range(larg): d[(x+xx,y+yy)]=cor
        if brilho: d[(x+(larg-1 if i==0 else 0),y)]=brilho
    return d
def tira(d,pts,c):
    for p in pts: d[p]=c
    return d
SK={'S':'#f6d2b6','s':'#d9a98a'}
def sobrepor(t,j):
    """cola a tela j por cima da tela t (mesmo tamanho)"""
    for y in range(t.H):
        for x in range(t.W):
            if j.G[y][x]!=' ': t.G[y][x]=j.G[y][x]
    return t
