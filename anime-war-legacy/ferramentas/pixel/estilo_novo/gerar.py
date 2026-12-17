import json,numpy as np
d=json.load(open('cels.json'))
LET='ABCDEFGHIJLMNOPQRSTUVWXYZabcdefghijlmnopqrstuvwxyz'
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
prevs={}
for n,v in d.items():
  cel=v['cel'];H=len(cel);W=len(cel[0])
  pts=np.array([c for r in cel for c in r if c is not None],float)
  K=17
  rng=np.random.default_rng(1)
  # init: farthest-point
  cen=[pts[pts.sum(1).argmin()]]
  for _ in range(K-1):
    dd=np.min([((pts-c)**2).sum(1) for c in cen],0);cen.append(pts[dd.argmax()])
  cen=np.array(cen)
  for _ in range(40):
    a=((pts[:,None]-cen[None])**2).sum(2).argmin(1)
    for i in range(len(cen)):
      if (a==i).any(): cen[i]=pts[a==i].mean(0)
  # merge close centers
  keep=[]
  for c in cen:
    if all(np.abs(c-k).sum()>30 for k in keep): keep.append(c)
  cen=np.array(keep)
  lum=cen.mean(1);outl=(lum==lum.min())&(lum<40)
  g=[];pal={}
  def idx(c): return int(((cen-np.array(c))**2).sum(1).argmin())
  grid=[[None if c is None else idx(c) for c in r] for r in cel]
  # remove isolated single pixels (no 4-neighbors)
  for y in range(H):
    for x in range(W):
      if grid[y][x] is None: continue
      nb=[grid[yy][xx] for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)) if 0<=yy<H and 0<=xx<W and grid[yy][xx] is not None]
      if not nb: grid[y][x]=None
  # trim
  rows=[i for i in range(H) if any(c is not None for c in grid[i])];cols=[j for j in range(W) if any(grid[i][j] is not None for i in range(H))]
  grid=[r[cols[0]:cols[-1]+1] for r in grid[rows[0]:rows[-1]+1]]
  while len(grid[0])>32: # drop the sparser edge column
    l=sum(r[0] is not None for r in grid);rr=sum(r[-1] is not None for r in grid)
    grid=[r[1:] for r in grid] if l<=rr else [r[:-1] for r in grid]
  while len(grid)>31: grid=grid[1:]
  m={}
  for i,c in enumerate(cen):
    ch='K' if outl[i] and 'K' not in m.values() else None
    m[i]=ch
  li=0
  for i in m:
    if m[i] is None:
      while LET[li]=='K': li+=1
      m[i]=LET[li];li+=1
  # all outline-dark clusters → K
  for i in range(len(cen)):
    if outl[i]: m[i]='K'
  gs=[''.join(' ' if c is None else m[c] for c in r) for r in grid]
  pal={m[i]:'#%02x%02x%02x'%tuple(int(x) for x in cen[i]) for i in range(len(cen))}
  json.dump({'g':gs,'p':pal,'z':2},open(OUT+n+'.json','w'))
  prevs[n]={'cel':[[None if ch==' ' else [int(pal[ch][1:3],16),int(pal[ch][3:5],16),int(pal[ch][5:7],16)] for ch in r] for r in gs]}
  print(n,len(gs[0]),len(gs),len(pal))
json.dump(prevs,open('q.json','w'))
