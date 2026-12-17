from PIL import Image;import numpy as np, json, sys
im=np.array(Image.open('src.webp').convert('RGB')).astype(float)
NOMES=[['beru','beru_evo','cha_haein','choi_jongin','igris','igris_evo','sung_jinwoo','sung_jinwoo_warlord'],
 ['tank','tank_evo','thomas_andre','thomas_andre_evo','tusk','tusk_evo','sombra_igris','sombra_tank'],
 ['sombra_beru','sombra_tusk'],
 ['alto_orc','baran','cavaleiro_gate','formiga_alada','formiga_soldado','goblin_gate']]
ROWY=[116,335,555,832]
def card(r,c):
  x0=int(14+c*174.6);y0=ROWY[r];return x0,y0
def extrai(r,c,maxw=32,maxh=31):
  x0,y0=card(r,c)
  reg=im[y0+8:y0+152,x0+4:x0+160]
  borda=np.concatenate([reg[:,:4].reshape(-1,3),reg[:,-4:].reshape(-1,3),reg[:4].reshape(-1,3)])
  bg=np.median(borda,0)
  dist=np.abs(reg-bg).sum(2)
  m=dist>55
  ys,xs=np.where(m)
  # ignore stray: keep rows/cols with enough
  y1,y2=ys.min(),ys.max()+1;x1,x2=xs.min(),xs.max()+1
  sub=reg[y1:y2,x1:x2];msub=m[y1:y2,x1:x2]
  H,W=msub.shape
  best=None
  for p in np.arange(3.0,6.5,0.05):
    gw=int(np.ceil(W/p));gh=int(np.ceil(H/p))
    if gw>maxw or gh>maxh: continue
    for ox in np.arange(0,p,p/4):
      for oy in np.arange(0,p,p/4):
        # score: color variance within cells (sample lum)
        lum=sub.mean(2)
        xi=((np.arange(W)+ox)/p).astype(int);yi=((np.arange(H)+oy)/p).astype(int)
        key=yi[:,None]*100+xi[None,:]
        k=key.ravel();v=lum.ravel()
        cnt=np.bincount(k,minlength=10000);s1=np.bincount(k,v,10000);s2=np.bincount(k,v*v,10000)
        var=(s2-s1*s1/np.maximum(cnt,1)).sum()/len(v)
        sc=var
        if best is None or sc<best[0]: best=(sc,p,ox,oy)
  sc,p,ox,oy=best
  gw=int(np.ceil((W+ox)/p));gh=int(np.ceil((H+oy)/p))
  cel=[[None]*gw for _ in range(gh)]
  for gy in range(gh):
    for gx in range(gw):
      ya=int(gy*p-oy);yb=int((gy+1)*p-oy);xa=int(gx*p-ox);xb=int((gx+1)*p-ox)
      ya,xa=max(ya,0),max(xa,0)
      # inner
      iy=slice(ya+int((yb-ya)*.25),max(ya+int((yb-ya)*.75),ya+1));ix=slice(xa+int((xb-xa)*.25),max(xa+int((xb-xa)*.75),xa+1))
      mm=msub[iy,ix]
      if mm.size==0: continue
      if mm.mean()<0.5: cel[gy][gx]=('vazio',np.median(sub[iy,ix].reshape(-1,3),0)); continue
      px=sub[iy,ix][mm]
      cel[gy][gx]=np.median(px,0)
  # buracos: vazios que não alcançam a borda viram cor real
  H2,W2=len(cel),len(cel[0]);fora=set();pilha=[(y,x) for y in range(H2) for x in range(W2) if (y in(0,H2-1) or x in(0,W2-1))]
  while pilha:
    y,x=pilha.pop()
    if (y,x) in fora or not(0<=y<H2 and 0<=x<W2): continue
    v=cel[y][x]
    if v is not None and not isinstance(v,tuple): continue
    fora.add((y,x));pilha+= [(y+1,x),(y-1,x),(y,x+1),(y,x-1)]
  for y in range(H2):
    for x in range(W2):
      v=cel[y][x]
      if isinstance(v,tuple): cel[y][x]=None if (y,x) in fora else v[1]
      elif v is None and (y,x) not in fora: cel[y][x]=np.array([20.,14,30])
  return cel,p,bg
def quant(cel,k=14):
  pts=np.array([c for row in cel for c in row if c is not None])
  # kmeans
  rng=np.random.default_rng(0);cen=pts[rng.choice(len(pts),min(k,len(pts)),replace=False)]
  for _ in range(30):
    d=((pts[:,None]-cen[None])**2).sum(2);a=d.argmin(1)
    for i in range(len(cen)):
      if (a==i).any(): cen[i]=pts[a==i].mean(0)
  return cen
if __name__=='__main__':
  out={}
  for r,row in enumerate(NOMES):
    for c,n in enumerate(row):
      cel,p,bg=extrai(r,c)
      out[n]={'cel':[[None if v is None else [int(x) for x in v] for v in row2] for row2 in cel],'p':float(p)}
      print(n,round(p,2),len(cel[0]),len(cel))
  json.dump(out,open('cels.json','w'))
