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
  tot=sum(freq.values());raro={c for c in freq if freq[c]/tot<0.015 and c!='K' and min(rgb(p[c]))<215}  # brilho branco do olho não ganha prioridade (deixava vesgo)
  # OLHOS: acha os dois olhos no desenho antigo (manchinhas no meio da pele, na mesma altura) e redesenha
  # cada um como pupila + branco, os dois virados pro mesmo lado (nada de vesgo, sempre com a parte branca)
  def lum(c): return sum(rgb(p[c]))
  def pele(c):
    r,gg,b=rgb(p[c]);return r>200 and 0.66*r<=gg<=0.93*r and 0.5*r<=b<=0.9*r and gg>b  # pele de verdade (amarelo/laranja não conta)
  y0,y1=int(H*0.12),int(H*0.62)
  cont={}
  for y in range(y0,y1):
    for c in g[y]:
      if c!=' ' and pele(c): cont[c]=cont.get(c,0)+1
  par=None
  if cont:
    sk=max(cont,key=cont.get);clus=[];vis=set()
    for y in range(y0,y1):
      for x in range(W):
        c=g[y][x]
        if c in(' ',sk) or (y,x) in vis or pele(c): continue
        L=[xx for xx in range(max(0,x-3),x) if g[y][xx]==sk or (g[y][xx]!=' ' and pele(g[y][xx]))];R=[xx for xx in range(x+1,min(W,x+7)) if g[y][xx]==sk or (g[y][xx]!=' ' and pele(g[y][xx]))]
        esc=lum(c)<250  # olho fechado/traço preto: só espalha pelo escuro (não gruda na sobrancelha)
        if not(L and R): continue
        pil=[(y,x)];cl=[];vl=set()
        while pil:
          yy,xx=pil.pop()
          if (yy,xx) in vis or (yy,xx) in vl or not(y0<=yy<y1 and 0<=xx<W): continue
          cc=g[yy][xx]
          if cc in(' ',sk) or pele(cc) or abs(yy-y)>2 or abs(xx-x)>3 or (cc!='K' and freq[cc]/tot>=0.03): continue  # olho = manchinha de cor rara, perto
          vl.add((yy,xx));cl.append((yy,xx,cc));pil+=[(yy+1,xx),(yy-1,xx),(yy,xx+1),(yy,xx-1)]
        if 1<=len(cl)<=12: clus.append(cl);vis|=vl
    pares=[]
    for i in range(len(clus)):
      for j in range(i+1,len(clus)):
        a,b=clus[i],clus[j];ya=sum(q[0] for q in a)/len(a);yb=sum(q[0] for q in b)/len(b)
        xa=sum(q[1] for q in a)/len(a);xb=sum(q[1] for q in b)/len(b)
        if abs(ya-yb)<=1 and 3<=abs(xa-xb)<=14: pares.append((ya,a,b,xa,xb) if xa<xb else (ya,b,a,xb,xa))
    # o par mais de cima (cabeça); se logo abaixo tiver outro par no mesmo lugar, o de cima era a sobrancelha
    pares.sort(key=lambda q:q[0])
    if pares:
      par=pares[0]
      for q in pares[1:]:
        if 1<=q[0]-par[0]<=4 and abs(q[3]-par[3])<=3 and abs(q[4]-par[4])<=3: par=q
    if par:
      for q in par[1]+par[2]: g[q[0]]=g[q[0]][:q[1]]+sk+g[q[0]][q[1]+1:]   # apaga os olhos antigos (redesenhados depois)
  OLHOS=par if cont else None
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
      if rr: ng[y][x]=min(set(rr),key=lambda c:sum(rgb(p[c])));continue  # olhos: fica a pupila (a mais escura), o brilho some — não fica vesgo
      ng[y][x]=max(set(nk),key=nk.count)
  if OLHOS:
    ya,a,b,xa,xb=OLHOS
    for cl,xc in ((a,xa),(b,xb)):
      cs={q[2] for q in cl};pup=min((cs-{'K'}) or cs,key=lum)  # pupila colorida quando tiver
      if lum(pup)>420: pup='K'  # olho clarinho (tipo byakugan): pupila preta pra dar pra ver
      ny=int(ya/s);nx=int(xc/s)
      if 0<=ny<Hn and 0<=nx+1<Wn:
        ng[ny][nx]=pup;ng[ny][nx+1]='Ẃ'
  # tira a camada de contorno antiga (a borda preta que veio do desenho) — o contorno novo é uma camada só
  vz=lambda yy,xx: not(0<=yy<Hn and 0<=xx<Wn) or ng[yy][xx]==' '
  tira=[(y,x) for y in range(Hn) for x in range(Wn) if ng[y][x]=='K' and (vz(y-1,x) or vz(y+1,x) or vz(y,x-1) or vz(y,x+1))]
  for y,x in tira: ng[y][x]=' '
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
  out=[r.replace('Ẃ','0') for r in out]
  us=set(''.join(out))-{' '}
  p=dict(p);p['0']='#ffffff'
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
