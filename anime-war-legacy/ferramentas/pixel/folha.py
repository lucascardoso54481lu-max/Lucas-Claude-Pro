import sys, json
from PIL import Image, ImageDraw
nomes=sys.argv[2:]; saida=sys.argv[1]
esc=8; cel=52*esc//8*8//8
cols=min(5,len(nomes)); lin=(len(nomes)+cols-1)//cols
CW,CH=52*esc,52*esc
im=Image.new('RGB',(cols*CW,lin*CH),'#ffffff'); d=ImageDraw.Draw(im)
for i,n in enumerate(nomes):
    m=json.load(open(f'out/{n}.json')); g=m['g']; P=m['p']
    ox=(i%cols)*CW+(CW-len(g[0])*esc)//2; oy=(i//cols)*CH+12+(CH-12-len(g)*esc)//2
    d.text(((i%cols)*CW+4,(i//cols)*CH+2),n,fill='#000')
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c!=' ': d.rectangle([ox+x*esc,oy+y*esc,ox+x*esc+esc-1,oy+y*esc+esc-1],fill=P[c])
im.save(saida)
