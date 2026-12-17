# redesenha o ROSTO dos personagens convertidos: olhos 2x2 (cílio + íris/brilho) e boca, bem visíveis no jogo
import json,glob,os,sys
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
SL=set(open('/tmp/claude-0/s/594741964650/scratchpad/gpt/nomes.txt').read().split())
def rgb(h):
  h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h)==3 else h; return tuple(int(h[i:i+2],16) for i in (0,2,4))
def pele(h):
  r,g,b=rgb(h);return r>170 and 0.6*r<=g<=0.95*r and 0.45*r<=b<=0.92*r and g>b
def lum(h): return sum(rgb(h))
log=[]
# nome: (linha do cílio, linha do olho, x do olho esquerdo, x do olho direito, cor da íris)
MANUAL={'estarossa':(9,10,8,12,'B'),'kakyoin':(7,8,7,11,'K'),'pucci':(7,8,9,12,'K'),'usopp':(8,9,10,14,'K'),'uvogin':(8,9,11,15,'K'),
  'kaioshin':(9,10,7,11,'K'),'piccolo':(10,11,10,14,'K'),'estarossa_evo':(8,9,13,17,'K')}
for f in sorted(glob.glob(OUT+'*.json')):
  n=os.path.basename(f)[:-5]
  if n in SL or (len(sys.argv)>1 and n not in sys.argv[1:]): continue
  d=json.load(open(f));p=d['p'];W=max(map(len,d['g']));g=[list(r.ljust(W)) for r in d['g']];H=len(g)
  ehpele=lambda y,x: 0<=y<H and 0<=x<W and g[y][x] not in (' ','K','0') and pele(p[g[y][x]])
  if n in MANUAL:  # rostos que a detecção não acha (pele escura/colorida, olho tapado): posição na mão
    top,bot,xl,xr,iris=MANUAL[n]
    for x in (xl,xr):
      g[top][x]='K'; g[top][x+1]='K'; g[bot][x]=iris; g[bot][x+1]='0'
    p['0']='#ffffff'
    d['g']=[''.join(r).rstrip() for r in g];json.dump(d,open(f,'w'));log.append((n,'manual'));continue
  olhos=[(y,x-1) for y in range(H) for x in range(1,W) if g[y][x]=='0']
  if len(olhos)!=2: log.append((n,'sem olhos'));continue
  (y1,x1),(y2,x2)=sorted(olhos,key=lambda q:q[1])
  y=min(y1,y2)
  pup=[g[y1][x1],g[y2][x2]]
  # cílio em cima e olho embaixo: desce se embaixo tem pele, senão sobe
  if all(ehpele(y+1,x) or g[y+1][x] in pup for x in (x1,x1+1,x2,x2+1)): top,bot=y,y+1
  elif all(ehpele(y-1,x) for x in (x1,x1+1,x2,x2+1)): top,bot=y-1,y
  else: top,bot=None,y
  sk=None
  for xx in range(x1,x2+2):
    if ehpele(bot,xx): sk=g[bot][xx];break
  sk=sk or 'S'
  for (yy,xx),pu in zip(((y1,x1),(y2,x2)),pup):
    g[yy][xx]=sk; g[yy][xx+1]=sk
  for x,pu in ((x1,pup[0]),(x2,pup[1])):
    iris=pu if pu!='K' and lum(p.get(pu,'#000'))<420 else 'K'
    if top is not None: g[top][x]='K'; g[top][x+1]='K'
    g[bot][x]=iris; g[bot][x+1]='0'
  # boca: 2 linhas abaixo do olho, no meio; só se ali for pele e não tiver boca
  c=(x1+x2+2)/2; gap=x2-(x1+2)
  larg=2 if gap>=3 else 1
  xs=[int(c-1),int(c)] if larg==2 else [int(c-0.5) if (x1+x2)%2 else int(c-0.5)]
  feita=False
  for my in (bot+2,bot+3):
    tem=any(0<=my<H and g[my][xx] not in (' ','K') and not ehpele(my,xx) and g[my][xx]!='0' for xx in range(x1+1,x2+1))
    if tem: feita='já tinha';break
    if all(ehpele(my,xx) for xx in xs) and all(ehpele(my,xx) for xx in (xs[0]-1,xs[-1]+1)):
      for xx in xs: g[my][xx]='9'
      feita=True;break
  p['9']='#7a2430'
  d['g']=[''.join(r).rstrip() for r in g];json.dump(d,open(f,'w'))
  log.append((n,'ok',top is not None,feita))
for l in log: print(*l)
