from PIL import Image,ImageDraw;import json,sys
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
ns=sys.argv[2:] or open('nomes.txt').read().split();Z=5;cols=8
img=Image.new('RGB',(cols*34*Z,((len(ns)+cols-1)//cols)*36*Z),(60,45,100));dr=ImageDraw.Draw(img)
for i,n in enumerate(ns):
  d=json.load(open(OUT+n+'.json'));bx=(i%cols)*34*Z;by=(i//cols)*36*Z
  for y,r in enumerate(d['g']):
    for x,ch in enumerate(r):
      if ch!=' ':dr.rectangle([bx+x*Z,by+y*Z,bx+x*Z+Z-1,by+y*Z+Z-1],fill=d['p'][ch])
  dr.text((bx+4,by+33*Z),n,fill=(255,255,255))
img.save(sys.argv[1])
