from PIL import Image
W,H=34,38
G=[['.']*W for _ in range(H)]
def r(y,x0,x1,c):
    for x in range(x0,x1+1):
        if 0<=x<W and 0<=y<H: G[y][x]=c
def p(x,y,c): G[y][x]=c
O=2 # deslocamento horizontal
V=3
def R(y,a,b,c): r(y+V,a+O,b+O,c)
def P(x,y,c): p(x+O,y+V,c)
# ---- cabelo (atrás, até o chão) ----
for y in range(14,31): R(y,5,10,"W"); R(y,20,25,"W")
for y in range(18,31): R(y,4,5,"W"); R(y,25,26,"W")
for y in range(20,31): P(26,y,"w"); P(25,y,'w'); P(4,y,'W')
# ---- chifres ----
for (x,y) in [(11,2),(12,2),(10,1),(11,1),(10,0),(11,0),(9,-1),(10,-1),(9,-2),(9,-3)]: P(x,y,'h')
for (x,y) in [(19,2),(18,2),(20,1),(19,1),(20,0),(19,0),(21,-1),(20,-1),(21,-2),(21,-3)]: P(x,y,'h')
for (x,y) in [(11,1),(10,-1),(20,1),(21,-1)]: P(x,y,'g')
# ---- cabeça: cabelo ----
R(2,12,18,'W'); R(3,9,21,'W'); R(4,8,22,'W')
for y in range(5,14): R(y,6,24,'W')
R(5,7,23,'W')
for x in (10,11,12): P(x,4,'H')
P(9,5,'H'); P(10,5,'H')
# ---- rosto ----
R(7,13,17,'S')
for y in range(8,14): R(y,11,19,'S')
R(14,12,18,'S'); P(12,14,'s'); P(18,14,'s')
for y in range(8,14): P(19,y,'s')
P(15,7,'R')                       # terceiro olho
# franja
P(11,8,'W'); P(19,8,'W'); P(12,7,'W'); P(18,7,'W'); P(15,6,'W')
# olhos Byakugan (claros, contorno escuro em cima)
for x in (12,13,17,18): P(x,9,'K')
P(12,10,'E'); P(13,10,'e'); P(17,10,'e'); P(18,10,'E')
P(12,11,'E'); P(13,11,'E'); P(17,11,'E'); P(18,11,'E')
P(15,13,'M')
# ---- pescoço e quimono ----
R(15,14,16,'s'); R(15,11,13,'C'); R(15,17,19,'C')
R(16,10,13,'C'); P(14,16,'P'); P(15,16,'s'); P(16,16,'P'); R(16,17,20,'C')
R(17,9,21,'C'); P(15,17,'P')
for y in range(18,22): R(y,9,21,'C'); R(y,20,21,'c')
# mangas largas abertas (pose de batalha)
R(17,7,9,'D'); R(18,6,9,'D'); R(19,5,9,'D'); R(20,4,9,'D'); R(21,3,8,'d')
R(17,21,23,'D'); R(18,21,24,'D'); R(19,21,25,'D'); R(20,21,26,'D'); R(21,22,27,'d')
R(22,3,4,'S'); R(22,26,27,'S')
# ossos (Ossos de Cinzas Totais) nas mãos
for (x,y) in [(3,21),(2,21),(2,20),(1,20),(1,19),(0,19),(0,18),(0,17),(-1,17),(-1,16),(-1,15)]: P(x,y,'B')
for (x,y) in [(27,21),(28,21),(28,20),(29,20),(29,19),(30,19),(30,18),(30,17),(31,17),(31,16),(31,15)]: P(x,y,'B')
for (x,y) in [(2,21),(1,19),(0,17),(28,21),(29,19),(30,17)]: P(x,y,'b')
# faixa (obi)
R(22,9,21,'P'); R(23,9,21,'p')
# saia do quimono abrindo
R(24,9,21,'C'); R(25,8,22,'C'); R(26,8,22,'C')
for y in range(27,30): R(y,7,23,'C')
for y in range(24,30): R(y,20,23,'c') if y>=27 else R(y,20,22,'c')
R(30,7,23,'P')
for y in range(24,30): P(15,y,'L')
for y in range(17,22): P(15,y,'L')
# pés em base afastada
R(31,9,11,'p'); R(31,19,21,'p')
# ---- contorno de 1px ----
FILL=[[G[y][x]!='.' for x in range(W)] for y in range(H)]
for y in range(H):
    for x in range(W):
        if FILL[y][x]: continue
        if any(0<=x+dx<W and 0<=y+dy<H and FILL[y+dy][x+dx] for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))): G[y][x]='K'
GR={}
for k in 'WwH': GR[k]='cab'
for k in 'CcPpL': GR[k]='roupa'
for k in 'Dd': GR[k]='manga'
for k in 'hg': GR[k]='chifre'
for k in 'Bb': GR[k]='osso'
G0=[r[:] for r in G]
for y in range(H):
    for x in range(W):
        a=GR.get(G0[y][x])
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            if 0<=x+dx<W and 0<=y+dy<H:
                bb=GR.get(G0[y+dy][x+dx])
                if (a=='roupa' and bb in ('manga','cab')) or (a=='cab' and bb=='chifre') or (a=='manga' and bb=='cab' and dx==0): G[y][x]='K'; break
# cabelo encostado no rosto vira sombra (separa cabelo e pele)
for y in range(H):
    for x in range(W):
        if G[y][x]=='W' and any(0<=x+dx<W and 0<=y+dy<H and G[y+dy][x+dx] in 'Ss' for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))): G[y][x]='w'
PAL={'K':'#120c18','W':'#e6e2f0','w':'#b3a7cf','H':'#ffffff','D':'#ffffff','d':'#d3cce6','L':'#b79be0','h':'#eee6d2','g':'#c8b894','S':'#f8dccd','s':'#e3b9a8','E':'#8e7cc0','e':'#ece6ff','R':'#d0102a','M':'#c0607a','C':'#ffffff','c':'#d3cce6','P':'#7a4ab0','p':'#3e2466','B':'#f4efe2','b':'#cfc6a8'}
esc=24; im=Image.new('RGB',(1024,1024),'#ffffff')
ox=(1024-W*esc)//2; oy=(1024-H*esc)//2
from PIL import ImageDraw
d=ImageDraw.Draw(im)
for y in range(H):
    for x in range(W):
        c=G[y][x]
        if c!='.': d.rectangle([ox+x*esc,oy+y*esc,ox+x*esc+esc-1,oy+y*esc+esc-1],fill=PAL[c])
im.save('/tmp/claude-0/s/594741964650/scratchpad/pix/kaguya.png')
print('\n'.join(''.join(r) for r in G))
