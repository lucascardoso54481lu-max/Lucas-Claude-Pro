# render sprite(s) grandes com grade e coordenadas, pra retoque à mão
from PIL import Image,ImageDraw;import json,sys
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
Z=16
ims=[]
for n in sys.argv[2:]:
  d=json.load(open(OUT+n+'.json'));g=d['g'];p=d['p']
  W=len(g[0]);H=len(g)
  im=Image.new('RGB',(W*Z+30,H*Z+30),(90,75,130));dr=ImageDraw.Draw(im)
  for y,r in enumerate(g):
    for x,ch in enumerate(r):
      if ch!=' ': dr.rectangle([30+x*Z,30+y*Z,30+x*Z+Z-1,30+y*Z+Z-1],fill=p[ch])
      if ch!=' ': dr.text((30+x*Z+4,30+y*Z+2),ch,fill=(255,255,255) if sum(int(p[ch][i:i+2],16) for i in (1,3,5))<380 else (0,0,0))
  for x in range(W): dr.text((30+x*Z+3,10),str(x%10),fill=(255,255,0))
  for y in range(H): dr.text((5,30+y*Z+2),str(y),fill=(255,255,0))
  ims.append(im)
w=sum(i.width for i in ims)+10*len(ims);h=max(i.height for i in ims)
o=Image.new('RGB',(w,h),(20,20,20));x=0
for i in ims: o.paste(i,(x,0));x+=i.width+10
o.save(sys.argv[1])
