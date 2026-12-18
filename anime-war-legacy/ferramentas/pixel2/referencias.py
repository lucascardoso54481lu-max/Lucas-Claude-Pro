"""Pesquisa de referências visuais: para um personagem, busca a página na wiki da obra, pega a imagem do perfil e
imagens da galeria (poses, armas, formas) e monta uma folha para estudo antes de desenhar.
uso: python3 referencias.py <id> "<título na wiki>" [máx]"""
import sys, json, os, re, urllib.request, urllib.parse, io
from PIL import Image, ImageDraw
WIKI={'sololeveling':'solo-leveling.fandom.com','onepiece':'onepiece.fandom.com','bleach':'bleach.fandom.com','dbz':'dragonball.fandom.com',
      'naruto':'naruto.fandom.com','hxh':'hunterxhunter.fandom.com','jojo':'jojo.fandom.com','nanatsu':'nanatsu-no-taizai.fandom.com','rezero':'rezero.fandom.com'}
OUT='/tmp/claude-0/s/594741964650/scratchpad/refs'
def api(host,**q):
    q['format']='json'; u=f'https://{host}/api.php?'+urllib.parse.urlencode(q)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'awl-ref-tool'}),timeout=30))
def baixar(u):
    return Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'awl-ref-tool'}),timeout=30).read())).convert('RGB')
def imagens_da_pagina(host,titulo):
    r=api(host,action='query',titles=titulo,prop='images',imlimit=200,redirects=1)
    p=list(r['query']['pages'].values())[0]; return [i['title'] for i in p.get('images',[])]
def url_thumb(host,arq,w=360):
    r=api(host,action='query',titles=arq,prop='imageinfo',iiprop='url',iiurlwidth=w)
    p=list(r['query']['pages'].values())[0]; ii=p.get('imageinfo')
    return ii[0].get('thumburl') or ii[0]['url'] if ii else None
def folha(pid,titulo,anime,maxi=12,extra=()):
    host=WIKI[anime]; ims=[]; nomes=[]
    base=titulo.split('/')[0]; chave=[w.lower() for w in re.split(r'[ _()]+',base) if len(w)>2]
    cand=[]
    for t in [titulo, titulo+'/Gallery', titulo+'/Image Gallery', titulo+'/Abilities and Powers']+list(extra):
        try: cand+=imagens_da_pagina(host,t)
        except Exception: pass
    vistos=set(); sel=[]
    for a in cand:
        al=a.lower()
        if a in vistos or not re.search(r'\.(png|jpe?g|webp)$',al): continue
        vistos.add(a)
        if any(k in al for k in chave) and not any(x in al for x in ('icon','symbol','logo','signature','kanji','jolly','flag','emblem','chibi','funko','card','cover','volume','chapter')):
            sel.append(a)
    try:
        r=api(host,action='query',titles=titulo,prop='pageimages',pithumbsize=500,redirects=1); p=list(r['query']['pages'].values())[0]
        if p.get('thumbnail'): ims.append(baixar(p['thumbnail']['source'])); nomes.append('perfil')
    except Exception: pass
    for a in sel:
        if len(ims)>=maxi: break
        try:
            u=url_thumb(host,a)
            if u: ims.append(baixar(u)); nomes.append(a[5:45])
        except Exception: pass
    if not ims: print(pid,'SEM IMAGENS'); return None
    H=260; ims=[i.resize((max(1,int(i.width*H/i.height)),H)) for i in ims]
    linhas=[]; cur=[]; w=0
    for i in ims:
        if w+i.width>1600 and cur: linhas.append(cur); cur=[]; w=0
        cur.append(i); w+=i.width+6
    linhas.append(cur)
    F=Image.new('RGB',(1600,len(linhas)*(H+6)),'white'); y=0
    for l in linhas:
        x=0
        for i in l: F.paste(i,(x,y)); x+=i.width+6
        y+=H+6
    os.makedirs(OUT,exist_ok=True); F.save(f'{OUT}/{pid}.jpg',quality=85)
    print(pid,len(ims),'imagens ->',f'{OUT}/{pid}.jpg'); return f'{OUT}/{pid}.jpg'
if __name__=='__main__':
    pid,titulo=sys.argv[1],sys.argv[2]
    anime=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','www','personagens',pid.replace('_evo',''),'personagem.json')))['anime']
    folha(pid,titulo,anime,int(sys.argv[3]) if len(sys.argv)>3 else 12)
