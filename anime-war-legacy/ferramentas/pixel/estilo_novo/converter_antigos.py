# converte a pixel art antiga (z=1) pro estilo novo: pixel grosso (z=2), contorno preto grosso, cores mais vivas
import json,glob,os,math,colorsys,sys
SRC='/tmp/claude-0/s/594741964650/scratchpad/pix/antigos/';OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
def rgb(h):
  h=h.lstrip('#')
  if len(h)==3: h=''.join(c*2 for c in h)
  return tuple(int(h[i:i+2],16) for i in (0,2,4))
def hexc(c): return '#%02x%02x%02x'%tuple(max(0,min(255,round(v))) for v in c)
def viva(h):
  r,g,b=[v/255 for v in rgb(h)];hh,l,s=colorsys.rgb_to_hls(r,g,b)
  s=min(1,s*1.18);l=0.5+(l-0.5)*1.08
  return hexc([v*255 for v in colorsys.hls_to_rgb(hh,max(0,min(1,l)),s)])
def conv(n):
  d=json.load(open(SRC+n+'.json'))
  if d.get('z'): return None
  g=d['g'];p=d['p']
  g=[r for r in g]
  while not g[-1].strip(): g.pop()
  while not g[0].strip(): g.pop(0)
  a=min(len(r)-len(r.lstrip()) for r in g if r.strip());b=max(len(r.rstrip()) for r in g)
  g=[r[a:b].ljust(b-a) for r in g];H=len(g);W=len(g[0])
  s=max(1.55,W/29.5,H/28.5)
  freq={}
  for r in g:
    for c in r:
      if c!=' ':freq[c]=freq.get(c,0)+1
  tot=sum(freq.values());raro={c for c in freq if freq[c]/tot<0.015 and c!='K'}
  Wn=math.ceil(W/s);Hn=math.ceil(H/s)
  ng=[[' ']*Wn for _ in range(Hn)]
  for y in range(Hn):
    for x in range(Wn):
      y0,y1=int(y*s),max(int((y+1)*s),int(y*s)+1);x0,x1=int(x*s),max(int((x+1)*s),int(x*s)+1)
      bl=[g[yy][xx] for yy in range(y0,min(y1,H)) for xx in range(x0,min(x1,W))]
      cheio=[c for c in bl if c!=' ']
      if len(cheio)<0.45*len(bl): continue
      nk=[c for c in cheio if c!='K']
      if not nk or len(nk)<0.4*len(cheio): ng[y][x]='K';continue
      rr=[c for c in nk if c in raro]
      if rr: ng[y][x]=max(set(rr),key=rr.count);continue
      ng[y][x]=max(set(nk),key=nk.count)
  # contorno grosso por fora
  out=[[' ']*(Wn+2) for _ in range(Hn+2)]
  for y in range(Hn):
    for x in range(Wn): out[y+1][x+1]=ng[y][x]
  for y in range(Hn+2):
    for x in range(Wn+2):
      if out[y][x]!=' ': continue
      for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
        if 0<=yy<Hn+2 and 0<=xx<Wn+2 and out[yy][xx] not in (' ','#'): out[y][x]='#';break
  out=[''.join('K' if c=='#' else c for c in r) for r in out]
  while not out[0].strip(): out.pop(0)
  while not out[-1].strip(): out.pop()
  us=set(''.join(out))-{' '}
  pal={c:(p[c] if c=='K' else viva(p[c])) for c in us}
  if 'K' not in p: pal['K']='#0b0714'
  json.dump({'g':out,'p':pal,'z':2},open(OUT+n+'.json','w'))
  return (len(out[0]),len(out))
for f in sorted(glob.glob(SRC+'*.json')):
  n=os.path.basename(f)[:-5]
  if os.path.exists(OUT+n+'.json') and json.load(open(OUT+n+'.json')).get('z') and n in open('/tmp/claude-0/s/594741964650/scratchpad/gpt/nomes.txt').read().split(): continue
  r=conv(n)
  if r and (r[0]>32 or r[1]>31): print('GRANDE',n,r)
print('ok')
