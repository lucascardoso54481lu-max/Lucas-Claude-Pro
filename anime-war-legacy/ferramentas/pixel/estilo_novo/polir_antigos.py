import json,math,glob,os
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
SL=set(open('nomes.txt').read().split())
def rgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def dist(a,b): return math.dist(rgb(a),rgb(b))
for f in sorted(glob.glob(OUT+'*.json')):
  n=os.path.basename(f)[:-5]
  if n in SL: continue
  d=json.load(open(f));g=[list(r) for r in d['g']];p=d['p'];H=len(g);W=len(g[0])
  cnt={}
  for r in g:
    for c in r:
      if c!=' ':cnt[c]=cnt.get(c,0)+1
  ks=sorted(cnt,key=lambda c:-cnt[c]);mapa={}
  for i,a in enumerate(ks):
    if a in mapa: continue
    for b in ks[i+1:]:
      if b not in mapa and 'K' not in (a,b) and '0' not in (a,b) and dist(p[a],p[b])<26: mapa[b]=a
  g=[[mapa.get(c,c) for c in r] for r in g]
  ng=[r[:] for r in g]
  for y in range(H):
    for x in range(W):
      c=g[y][x]
      if c in (' ','K','0'): continue
      nb=[g[yy][xx] if 0<=yy<H and 0<=xx<W else ' ' for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1))]
      for m in set(nb):
        if m in (' ',c,'K'): continue
        if nb.count(m)>=3 and dist(p[c],p[m])<70: ng[y][x]=m
  us={c for r in ng for c in r}-{' '}
  # mantém letras de skin: guarda a paleta toda (letras sumidas não atrapalham)
  json.dump({'g':[''.join(r) for r in ng],'p':p,'z':2},open(f,'w'))
print('ok')
