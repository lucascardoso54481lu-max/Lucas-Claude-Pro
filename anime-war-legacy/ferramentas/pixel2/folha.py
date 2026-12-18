"""folha de revisão: python3 folha.py saida.png id1 id2 ... (pngs de pix2/out lado a lado, mesma escala)"""
import sys,json
from PIL import Image
D='/tmp/claude-0/s/594741964650/scratchpad/pix2/out/'
ims=[]
for n in sys.argv[2:]:
    d=json.load(open(D+n+'.json')); g=d['g']; W=len(g[0]); H=len(g)
    im=Image.new('RGB',(W,H),(255,255,255))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c!=' ': im.putpixel((x,y),tuple(int(d['p'][c][i:i+2],16) for i in (1,3,5)))
    ims.append(im.resize((W*5,H*5),Image.NEAREST))
H=max(i.height for i in ims); out=Image.new('RGB',(sum(i.width for i in ims)+12*len(ims),H),(255,255,255)); x=0
for i in ims: out.paste(i,(x,H-i.height)); x+=i.width+12
out.save(sys.argv[1])
