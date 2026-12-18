from lib2 import *
import math
# KAIDO (forma de DRAGÃO) — dragão oriental gigante serpenteando: corpo longo AZUL com escamas em meia-lua, barriga creme segmentada
# SEMPRE do lado de baixo, juba/nadadeiras em labareda branca-azulada no dorso, 4 patas curtas com 3 garras, CHIFRES enormes de bronze
# varrendo para trás com galho, bigodes longos brancos, boca aberta com presas e língua vermelha, olho amarelo de fenda, juba branca.
# Muito maior que um humano (~2x o Sung de altura e 4x de comprimento).
W,H=140,108
def suave(p,n=6):
    out=[]
    for i in range(len(p)-1):
        p0=p[max(i-1,0)];p1=p[i];p2=p[i+1];p3=p[min(i+2,len(p)-1)]
        for k in range(n):
            s=k/n; s2=s*s; s3=s2*s
            out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*s+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*s2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*s3) for j in (0,1)))
    out.append(p[-1]); return out
def build():
    t=Tela(W,H,oy=6)
    ctrl=[(4,70),(16,82),(34,90),(54,88),(68,76),(70,60),(62,48),(66,34),(82,26),(98,28),(106,34)]
    P=suave(ctrl); n=len(P)
    wid=lambda i: 3+11*min(1,i/(n*0.55))
    norm=[]
    for i in range(n):
        a=P[max(i-1,0)];b=P[min(i+1,n-1)]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; norm.append((-dy/L,dx/L))
    # patas de trás (atrás do corpo)
    for i in (int(n*.28),int(n*.45)):
        x,y=P[i]; nx,ny=norm[i]; bx,by=x+nx*wid(i)*.4,y+ny*wid(i)*.4
        t.parte(linha([(bx,by),(bx-2,by+7),(bx+2,by+10)],4,'b','b'))
        for dx in (-2,1,4): t.parte(linha([(bx+2,by+10),(bx+dx,by+13)],1.2,'W'))
    corpo={}
    for i in range(n-1):
        corpo.update(linha([P[i],P[i+1]],wid(i),'B'))
    cel=set(corpo)
    # sombreamento: lado de baixo (barriga) creme, lado de cima com brilho, escamas em meia-lua no meio
    for (x,y) in cel:
        # ponto mais próximo do eixo
        j=min(range(n),key=lambda k:(P[k][0]-x)**2+(P[k][1]-y)**2); nx,ny=norm[j]; d=((x+.5-P[j][0])*nx+(y+.5-P[j][1])*ny)/(wid(j)/2)
        if d>0.35: corpo[(x,y)]='y' if (int(j/3))%2==0 and d<0.95 and abs(((x+.5-P[j][0])*-ny+(y+.5-P[j][1])*nx))<0.6 else 'Y'
        elif d<-0.7: corpo[(x,y)]='C'
        elif (x+2*((y//3)%2))%4==0 and y%3==0: corpo[(x,y)]='b'
        elif (x+2*((y//3)%2))%4 in (1,3) and y%3==1: corpo[(x,y)]='D'
    t.parte(corpo)
    # nadadeiras em labareda no dorso (lado oposto à barriga)
    for i in range(6,n-8,7):
        x,y=P[i]; nx,ny=norm[i]; r=wid(i)/2; bx,by=x-nx*r,y-ny*r; tx,ty=x-nx*(r+5),y-ny*(r+5)
        t.parte(poly([(bx-ny*2.5,by+nx*2.5),(tx+ny*1.5,ty-nx*1.5),(bx+ny*2.5,by-nx*2.5)],'M','m'))
    # patas da frente
    for i in (int(n*.78),int(n*.88)):
        x,y=P[i]; nx,ny=norm[i]; bx,by=x+nx*wid(i)*.35,y+ny*wid(i)*.35
        t.parte(linha([(bx,by),(bx+3,by+7),(bx+1,by+12)],4,'B','b','C'))
        for dx in (-2,1,4): t.parte(linha([(bx+1,by+12),(bx+dx,by+15)],1.2,'W'))
    hx,hy=110,32
    # juba branca atrás da cabeça
    t.parte(poly([(hx-14,hy-12),(hx-12,hy-20),(hx-8,hy-13),(hx-6,hy-22),(hx-2,hy-14),(hx,hy-4),(hx-10,hy+4),(hx-16,hy)],'M','m'))
    # chifres enormes varrendo para trás, com galho
    for off,c,cs in ((0,'G','g'),(4,'g','g')):
        t.parte(linha([(hx+2+off,hy-7),(hx-1+off,hy-19),(hx-8+off,hy-29),(hx-20+off,hy-34)],[4.6,3.8,2.8],c,cs,'O' if off==0 else None))
        t.parte(linha([(hx-3+off,hy-23),(hx+1+off,hy-33)],2.6,c,cs,'O' if off==0 else None))
    # cabeça grande: crânio, focinho longo, mandíbula aberta
    t.parte(massa([el(hx,hy-2,10,8.5,'B'),poly([(hx+2,hy-9),(hx+22,hy-7),(hx+25,hy-1),(hx+4,hy+3)],'B')],'B','b','C'))
    t.parte(poly([(hx,hy+4),(hx+22,hy+5),(hx+19,hy+12),(hx+3,hy+11)],'B','b','C'))
    t.parte(poly([(hx+4,hy+2),(hx+24,hy),(hx+22,hy+6),(hx+4,hy+5)],'R','r'),contorno=False)
    px(t,[(hx+7,hy+2),(hx+11,hy+1),(hx+15,hy+1),(hx+19,hy+1),(hx+8,hy+5),(hx+13,hy+5),(hx+18,hy+5)],'W')
    t.parte(linha([(hx+10,hy+4),(hx+21,hy+7),(hx+27,hy+11)],1.4,'R'),contorno=False)
    # sobrancelha saliente, olho amarelo de fenda, narina, bigodes
    t.parte(poly([(hx-4,hy-9),(hx+8,hy-8),(hx+7,hy-5),(hx-3,hy-6)],'M','m'))
    px(t,[(hx+2,hy-4),(hx+3,hy-4),(hx+4,hy-4),(hx+2,hy-3),(hx+3,hy-3),(hx+4,hy-3)],'O'); px(t,[(hx+3,hy-4),(hx+3,hy-3)],'K')
    px(t,[(hx+20,hy-5),(hx+21,hy-5)],'K')
    t.parte(linha([(hx+18,hy-4),(hx+25,hy-12),(hx+29,hy-22)],1,'W'),contorno=False)
    t.parte(linha([(hx+14,hy+10),(hx+18,hy+20),(hx+28,hy+26)],1,'W'),contorno=False)
    return t
PAL={'K':'#0b1424','B':'#4f9ee0','b':'#2a64a8','D':'#3d82c6','C':'#9ad2ff','Y':'#f1e2a8','y':'#c9b26a','M':'#e8f4ff','m':'#9ab8d8',
     'G':'#d9aa62','g':'#94642e','O':'#f6d896','R':'#d83a3a','r':'#8a1a1a','W':'#ffffff'}
salvar('kaido_evo',build(),PAL,'#7fd0ff',ret=[97,16,36])
