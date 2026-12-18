# 20 estilos de arte aplicados no Sung Jinwoo (mesma pose/roupa), para o usuário escolher
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
OUT=os.path.dirname(os.path.abspath(__file__))+'/out'; os.makedirs(OUT,exist_ok=True)
FONT=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf',s)
def hx(c): c=c.lstrip('#'); return np.array([int(c[i:i+2],16) for i in (0,2,4)],float)
def tohex(a): return '#%02x%02x%02x'%tuple(int(max(0,min(255,v))) for v in a)
def mix(a,b,t): return a*(1-t)+b*t
BASE={'skin':'#f1c7a5','hair':'#1c1c28','coat':'#262634','coat2':'#16161e','shirt':'#3c3c50','pants':'#1f1f2a','boot':'#111118',
      'belt':'#55556a','blade':'#7a6ad0','hilt':'#3a2a5a','eye':'#8a6cff','eyew':'#ffffff','mouth':'#a8605a','aura':'#6a3aff'}
# ---------- modelo (unidades 100x140, pés em y=134) ----------
def modelo(hs=1.0, bs=1.0, olho=1.0, cabelo=1.0):
    P=[]
    def H(pts): return [(50+(x-50)*hs, 54+(y-54)*hs) for x,y in pts]
    def B(pts): return [(x, 54+(y-54)*bs) for x,y in pts]
    def thick(pts,w):
        # linha grossa -> polígono (contorno de quadriláteros por segmento + juntas)
        polys=[]
        for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
            dx,dy=x2-x1,y2-y1; n=(dx*dx+dy*dy)**.5 or 1; ox,oy=-dy/n*w/2,dx/n*w/2
            polys.append([(x1+ox,y1+oy),(x2+ox,y2+oy),(x2-ox,y2-oy),(x1-ox,y1-oy)])
        return polys
    P.append(('aura','el',B([(50,84)])+[(44,62*bs)],'aura'))
    P.append(('coatb','poly',B([(32,62),(68,62),(77,120),(23,120)]),'coat2'))
    for x in (38,52): P.append(('perna','poly',B([(x,100),(x+10,100),(x+10,126),(x,126)]),'pants'))
    for x in (35,52): P.append(('bota','poly',B([(x,124),(x+13,124),(x+13,134),(x,134)]),'boot'))
    P.append(('coat','poly',B([(33,58),(67,58),(71,106),(29,106)]),'coat'))
    P.append(('shirt','poly',B([(45,58),(55,58),(53,88),(47,88)]),'shirt'))
    P.append(('belt','poly',B([(31,86),(69,86),(69,91),(31,91)]),'belt'))
    for q in thick(B([(36,62),(28,80),(27,92)]),10): P.append(('braco','poly',q,'coat'))
    P.append(('lamina','poly',B([(23,97),(12,121),(17,122),(29,99)]),'blade'))
    P.append(('mao','el',B([(27,95)])+[(5,5)],'skin'))
    for q in thick(B([(64,62),(74,73),(80,67)]),10): P.append(('braco','poly',q,'coat'))
    P.append(('lamina','poly',B([(80,63),(95,39),(99,42),(86,66)]),'blade'))
    P.append(('mao','el',B([(82,65)])+[(5,5)],'skin'))
    P.append(('pescoco','poly',[(46,50),(54,50),(54,60),(46,60)],'skin'))
    P.append(('cabeca','el',H([(50,36)])+[(17*hs,17*hs)],'skin'))
    c=cabelo
    hair=[(31,38),(30,26),(34,17),(42,12),(50,10),(58,12),(66,17),(70,26),(69,38),(67,30),(64,26),(61,31),(57,25),(53,32),(49,24),(45,32),(41,25),(37,31),(34,27)]
    P.append(('cabelo','poly',H(hair),'hair'))
    for sp in [[(33,24),(28-4*c,14-4*c),(39,17)],[(43,14),(44,6-5*c),(51,11)],[(55,12),(62,6-4*c),(63,17)],[(67,24),(73+3*c,16-3*c),(68,30)]]:
        P.append(('cabelo','poly',H(sp),'hair'))
    ew,eh=5.2*olho,6*olho
    for ex,lado in ((42.5,-1),(57.5,1)):
        x0e,x1e,y0e,y1e=ex-ew/2,ex+ew/2,40-eh/2,40+eh/2
        P.append(('olhob','poly',H([(x0e,y0e),(x1e,y0e),(x1e,y1e),(x0e,y1e)]),'eyew'))
        P.append(('olho','poly',H([(x0e+ew*.15,y0e+eh*.15),(x1e-ew*.05,y0e+eh*.15),(x1e-ew*.05,y1e),(x0e+ew*.15,y1e)]),'eye'))
        P.append(('pupila','poly',H([(ex-ew*.12,y0e+eh*.3),(ex+ew*.25,y0e+eh*.3),(ex+ew*.25,y1e-eh*.2),(ex-ew*.12,y1e-eh*.2)]),'hair'))
        P.append(('brilho','poly',H([(x0e+ew*.2,y0e+eh*.2),(x0e+ew*.5,y0e+eh*.2),(x0e+ew*.5,y0e+eh*.45),(x0e+ew*.2,y0e+eh*.45)]),'eyew'))
        P.append(('palpebra','poly',H([(x0e-ew*.1,y0e-1),(x1e+ew*.1,y0e-1),(x1e+ew*.1,y0e+eh*.18),(x0e-ew*.1,y0e+eh*.18)]),'hair'))
        sb=[(ex-ew*.6,y0e-3.5+(1.2 if lado<0 else 0)),(ex+ew*.6,y0e-3.5+(0 if lado<0 else 1.2)),(ex+ew*.6,y0e-2+(0 if lado<0 else 1.2)),(ex-ew*.6,y0e-2+(1.2 if lado<0 else 0))]
        P.append(('sobr','poly',H(sb),'hair'))
    P.append(('boca','poly',H([(47.5,46.5),(52.5,46.5),(52.5,47.8),(47.5,47.8)]),'mouth'))
    return P
# ---------- rasterização ----------
def dil(m,r):
    if r<=0: return m
    if r<=2:
        o=m.copy()
        for _ in range(r):
            o=o|np.roll(o,1,0)|np.roll(o,-1,0)|np.roll(o,1,1)|np.roll(o,-1,1)
        return o
    im=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r*0.6)); return (np.array(im)>18)|m
def shift(m,dx,dy):
    o=np.zeros_like(m); h,w=m.shape
    ys=slice(max(0,-dy),h-max(0,dy)); xs=slice(max(0,-dx),w-max(0,dx)); yd=slice(max(0,dy),h-max(0,-dy)); xd=slice(max(0,dx),w-max(0,-dx))
    o[yd,xd]=m[ys,xs]; return o
def render(st):
    H=st.get('H',48); ss=1 if st.get('pixel') else 4
    hs,bs=st.get('hs',1),st.get('bs',1)
    P=modelo(hs,bs,st.get('olho',1),st.get('cabelo',1))
    # caixa do desenho
    xs=[];ys=[]
    for n,k,d,c in P:
        if n=='aura': continue
        if k=='poly': xs+= [p[0] for p in d]; ys+=[p[1] for p in d]
        else: (cx,cy),(rx,ry)=d; xs+=[cx-rx,cx+rx]; ys+=[cy-ry,cy+ry]
    x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); pad=st.get('pad',4)
    sc=(H-2*pad)/(y1-y0); W=int((x1-x0)*sc+2*pad)+1
    Hs,Ws=H*ss,W*ss; scs=sc*ss
    T=lambda p:((p[0]-x0)*scs+pad*ss,(p[1]-y0)*scs+pad*ss)
    pal={k:hx(v) for k,v in BASE.items()}; pal.update({k:hx(v) for k,v in st.get('pal',{}).items()})
    img=np.zeros((Hs,Ws,4)); img[...,3]=0
    sil=np.zeros((Hs,Ws),bool)
    ol=st.get('ol',1)*ss if st.get('ol',1) else 0
    olc=st.get('olc','#0c0c12'); k=max(1,int(round(st.get('sombra',0.08)*H*ss))) if st.get('sombra',0.08) else 0
    aura=None
    for n,kind,d,ck in P:
        m=Image.new('L',(Ws,Hs),0); dr=ImageDraw.Draw(m)
        if kind=='poly': dr.polygon([T(p) for p in d],fill=255)
        else:
            (cx,cy),(rx,ry)=d; a,b=T((cx-rx,cy-ry)),T((cx+rx,cy+ry)); dr.ellipse([a,b],fill=255)
        m=np.array(m)>127
        if n=='aura':
            aura=m; continue
        if n in ('brilho',) and st.get('sem_brilho'): continue
        base=pal[ck]
        if ol and n not in ('brilho','boca','olho','olhob','pupila','palpebra','sobr'):
            ring=dil(m,ol)&~m
            oc=hx(olc) if olc!='auto' else base*0.35
            img[ring,:3]=oc; img[ring,3]=255
        fill=base
        if st.get('grad'):
            yy=np.linspace(0,1,Hs)[:,None]*np.ones((1,Ws))
            for ch in range(3): img[...,ch]=np.where(m, mix(np.clip(base[ch]*1.35+18,0,255),base[ch]*0.55,yy), img[...,ch])
            img[m,3]=255
        else:
            img[m,:3]=fill; img[m,3]=255
        if k and n not in ('brilho','boca','olho','olhob','pupila','palpebra','sobr'):
            kk=max(1,int(k*(0.45 if ck=='skin' else 1)))
            sh=m&~shift(m,-kk,-kk)
            dark=base*st.get('escuro',0.62)
            if st.get('dither'):
                yy,xx=np.indices(m.shape); sh2=m&~shift(m,-2*kk,-2*kk); chk=((yy+xx)%2==0)
                img[sh2&~sh&chk,:3]=dark; img[sh,:3]=dark
            elif st.get('hachura'):
                yy,xx=np.indices(m.shape); lin=((xx+yy)//max(1,ss*2))%3==0
                img[sh&lin,:3]=hx('#000000')
            else: img[sh,:3]=dark
            if st.get('luz'):
                hl=m&~shift(m,kk,kk); img[hl,:3]=np.clip(base*1.25+30,0,255)
        sil|=m|(dil(m,ol) if ol else m)
    # efeitos
    rgba=img.astype(np.uint8)
    im=Image.fromarray(rgba,'RGBA')
    if st.get('aura') and aura is not None:
        a=Image.fromarray((aura*150).astype(np.uint8)).filter(ImageFilter.GaussianBlur(H*ss*0.06))
        lay=Image.new('RGBA',im.size,tohex(pal['aura'])); lay.putalpha(a); lay.alpha_composite(im); im=lay
    if st.get('sticker'):
        s2=dil(sil,int(0.05*H*ss)); mk=Image.fromarray((s2*255).astype(np.uint8))
        lay=Image.new('RGBA',im.size,(255,255,255,0)); w=Image.new('RGBA',im.size,'#ffffff'); lay.paste(w,(0,0),mk)
        sh=Image.new('RGBA',im.size,(0,0,0,0)); sh.paste(Image.new('RGBA',im.size,(0,0,0,90)),(int(.02*H*ss),int(.02*H*ss)),mk)
        sh.alpha_composite(lay); sh.alpha_composite(im); im=sh
    if st.get('neon'):
        e=dil(sil,2*ss)&~sil; glow=Image.fromarray((e*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(H*ss*0.025))
        lay=Image.new('RGBA',im.size,st['neon']); lay.putalpha(glow.point(lambda v:min(255,v*3)))
        e2=Image.fromarray((e*255).astype(np.uint8)); lay2=Image.new('RGBA',im.size,st['neon']); lay2.putalpha(e2)
        lay.alpha_composite(im); lay.alpha_composite(lay2); im=lay
    if st.get('papel'):
        mk=Image.fromarray((sil*255).astype(np.uint8)); sh=Image.new('RGBA',im.size,(0,0,0,0))
        sh.paste(Image.new('RGBA',im.size,(40,20,10,110)),(int(.025*H*ss),int(.03*H*ss)),mk.filter(ImageFilter.GaussianBlur(ss*2)))
        sh.alpha_composite(im); im=sh
        n=np.random.default_rng(1).normal(0,10,(im.size[1],im.size[0],1)); a=np.array(im).astype(float); a[...,:3]+=n; im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    if st.get('aquarela'):
        a=np.array(im).astype(float); bl=np.array(im.filter(ImageFilter.GaussianBlur(ss*2.5))).astype(float)
        rng=np.random.default_rng(2); n=rng.normal(0,14,a.shape[:2])[...,None]
        c=bl[...,:3]*0.8+a[...,:3]*0.2+n; c=c*0.85+255*0.15
        ed=dil(sil,1*ss)&~shift(sil,0,0) ; a[...,:3]=c; a[...,3]=np.where(bl[...,3]>40,np.minimum(235,bl[...,3]),0)
        im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    if ss>1: im=im.resize((W,H),Image.LANCZOS)
    a=np.array(im).astype(float)
    if st.get('cinza'):
        g=a[...,:3]@np.array([.3,.59,.11]); a[...,:3]=g[...,None]
    if st.get('quant'):
        q=[hx(c) for c in st['quant']]; lum=a[...,:3]@np.array([.3,.59,.11])
        if st.get('quant_lum'):
            idx=np.clip((lum/256*len(q)).astype(int),0,len(q)-1)
        else:
            d=np.stack([((a[...,:3]-c)**2).sum(-1) for c in q],-1); idx=d.argmin(-1)
        a[...,:3]=np.array(q)[idx]
    if st.get('pastel'):
        a[...,:3]=a[...,:3]*0.55+np.array([255,235,245])*0.45
    a[...,3]=np.where(a[...,3]>(127 if st.get('pixel') else 0),a[...,3] if not st.get('pixel') else 255,0)
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
# ---------- 20 estilos ----------
GB=['#0f380f','#306230','#8bac0f','#9bbc0f']
NES=['#000000','#fcfcfc','#f8b8a0','#6844fc','#3c3c3c','#7c7c7c','#bcbcbc','#a4e4fc','#e40058','#9878f8']
E=[
 ('Atual do jogo (pra comparar)', dict(pixel=1,atual=1)),
 ('Pixel 16-bit limpo', dict(pixel=1,H=52,luz=1,sombra=.05)),
 ('Pixel 32-bit detalhado', dict(pixel=1,H=96,luz=1,sombra=.04)),
 ('Game Boy (4 tons de verde)', dict(pixel=1,H=48,sombra=0,olc='#0f380f',pal={'skin':'#9bbc0f','hair':'#0f380f','coat':'#306230','coat2':'#0f380f','shirt':'#8bac0f','pants':'#0f380f','boot':'#0f380f','belt':'#8bac0f','blade':'#8bac0f','eye':'#306230','eyew':'#9bbc0f','mouth':'#306230'})),
 ('NES 8-bit (poucas cores)', dict(pixel=1,H=40,sombra=0,pal={'skin':'#fcbcb0','hair':'#000000','coat':'#3c3c7c','coat2':'#000000','shirt':'#7c7c7c','pants':'#000000','boot':'#000000','belt':'#bcbcbc','blade':'#9878f8','eye':'#6844fc','mouth':'#e40058'})),
 ('Pixel sem contorno preto', dict(pixel=1,H=56,olc='auto',luz=1)),
 ('Pixel contorno grosso', dict(pixel=1,H=56,ol=2,luz=1)),
 ('Pixel com dithering', dict(pixel=1,H=64,dither=1,sombra=.05)),
 ('Chibi cabeção (SD)', dict(pixel=1,H=56,hs=1.45,bs=.7,olho=1.3,luz=1)),
 ('Pixel heroico (proporção alta)', dict(pixel=1,H=72,hs=.75,bs=1.25,luz=1,sombra=.05)),
 ('Anime cel-shading', dict(H=420,ol=3,sombra=.035,luz=1)),
 ('Sticker (borda branca)', dict(H=420,ol=3,sombra=.03,hs=1.3,bs=.75,olho=1.3,sticker=1)),
 ('Mangá preto e branco', dict(H=420,ol=3,sombra=.05,cinza=1,hachura=1)),
 ('Neon / Monarca das Sombras', dict(H=420,ol=0,sombra=.04,neon='#8a5cff',aura=1,pal={'coat':'#0c0c14','coat2':'#06060a','pants':'#0a0a10','hair':'#0a0a12'})),
 ('Gradiente suave (mobile)', dict(H=420,ol=2,olc='auto',sombra=0,grad=1)),
 ('Aquarela', dict(H=420,ol=0,sombra=.05,aquarela=1)),
 ('Recorte de papel', dict(H=420,ol=0,sombra=.03,papel=1)),
 ('Sombrio / gótico', dict(H=420,ol=2,sombra=.06,escuro=.4,aura=1,pal={'skin':'#c8b0a0','aura':'#2a103a','blade':'#5a4a7a','eye':'#c03040'})),
 ('Pastel fofinho', dict(H=420,ol=3,olc='#5a4a6a',sombra=.03,hs=1.35,bs=.72,olho=1.5,cabelo=.4,pastel=1)),
 ('Contorno colorido + aura (RPG moderno)', dict(H=420,ol=3,olc='auto',sombra=.04,luz=1,aura=1)),
]
def atual():
    import json; d=json.load(open('/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/sung_jinwoo.json')); g=d['g']; W=max(len(r) for r in g)
    im=Image.new('RGBA',(W,len(g)),(0,0,0,0))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c!=' ': im.putpixel((x,y),tuple(int(d['p'][c][i:i+2],16) for i in (1,3,5))+(255,))
    return im
def cartao(i,nome,st):
    sp=atual() if st.get('atual') else render(st); W,H=560,620
    bg=Image.new('RGBA',(W,H),'#1a1630' if 'Neon' in nome else '#e9e6ef'); d=ImageDraw.Draw(bg)
    d.text((20,14),f'{i}. {nome}',font=FONT(30),fill='#ffffff' if 'Neon' in nome else '#20182c')
    k=min(440/sp.height,330/sp.width); big=sp.resize((int(sp.width*k),int(sp.height*k)),Image.NEAREST if st.get('pixel') else Image.LANCZOS)
    bg.alpha_composite(big,(30+(330-big.width)//2,70+(440-big.height)//2))
    # no jogo: grama, tamanho real (~42px de altura, 10% menor que hoje) ampliado 2x para enxergar
    g=Image.new('RGBA',(170,170),'#5d9c46'); gd=ImageDraw.Draw(g)
    for y in range(0,170,10):
        for x in range((y//10)%2*5,170,10): gd.rectangle([x,y,x+4,y+4],fill='#579340')
    small=sp.resize((max(1,int(sp.width*42/sp.height)),42),Image.NEAREST if st.get('pixel') else Image.LANCZOS)
    g2=g.copy(); g2.alpha_composite(small,(85-small.width//2,64)); g2=g2.resize((170*2//2*1,170),Image.NEAREST)
    gz=g2.crop((40,40,130,130)).resize((180,180),Image.NEAREST)
    bg.alpha_composite(gz,(370,140)); d.text((372,330),'tamanho no jogo',font=FONT(20),fill='#ffffff' if 'Neon' in nome else '#4a4258')
    d.text((372,352),'(zoom 2x)',font=FONT(18),fill='#8a8298')
    return bg
if __name__=='__main__':
    cards=[]
    for i,(n,st) in enumerate(E,1):
        c=cartao(i,n,st); c.convert('RGB').save(f'{OUT}/estilo_{i:02d}.png'); cards.append(c)
    th=[c.resize((280,310)) for c in cards]; G=Image.new('RGB',(280*5,310*4),'#fff')
    for i,c in enumerate(th): G.paste(c.convert('RGB'),((i%5)*280,(i//5)*310))
    G.save(f'{OUT}/todos.png'); print('ok')
