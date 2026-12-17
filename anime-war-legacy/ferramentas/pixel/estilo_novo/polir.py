import json,math,sys
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
def rgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def dist(a,b): return math.dist(rgb(a),rgb(b))
for n in open('nomes.txt').read().split():
  d=json.load(open('orig/'+n+'.json'));g=[list(r) for r in d['g']];p=dict(d['p'])
  H=len(g);W=len(g[0])
  cnt={}
  for r in g:
    for c in r:
      if c!=' ':cnt[c]=cnt.get(c,0)+1
  # (a) junta tons quase iguais (fica o mais usado)
  ks=sorted(cnt,key=lambda c:-cnt[c]);mapa={}
  for i,a in enumerate(ks):
    if a in mapa: continue
    for b in ks[i+1:]:
      if b not in mapa and b!='K' and dist(p[a],p[b])<32: mapa[b]=a
  g=[[mapa.get(c,c) for c in r] for r in g]
  # (b) tira sujeira: pixel solto cercado pela mesma cor
  for it in range(2):
    ng=[r[:] for r in g]
    for y in range(H):
      for x in range(W):
        c=g[y][x]
        if c==' ': continue
        nb=[g[yy][xx] if 0<=yy<H and 0<=xx<W else ' ' for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1))]
        for m in set(nb):
          if m in (' ',c): continue
          k=nb.count(m)
          if (c!='K' and k>=3 and dist(p[c],p[m])<110) or k==4: ng[y][x]=m
    g=ng
  us={c for r in g for c in r}-{' '}
  json.dump({'g':[''.join(r) for r in g],'p':{c:p[c] for c in us},'z':2},open(OUT+n+'.json','w'))
  print(n,len(cnt),'->',len(us))
