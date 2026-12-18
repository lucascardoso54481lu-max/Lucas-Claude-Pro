"""Estilo híbrido 16/32-bit: mesmas peças da lib antiga (camadas com contorno 1px), sem caixa fixa —
cada personagem tem a tela do tamanho que a anatomia pede. Prévia: fundo branco, ampliado sem suavização."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pixel'))
from lib import Tela, rows, el, poly, linha, ret, sombrear, massa
from PIL import Image, ImageDraw
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix2/out'
def px(t,pts,c):
    """pontos soltos (detalhe à mão) sem contorno"""
    t.parte({p:c for p in pts},contorno=False)
def salvar(nome,t,PAL,efeito=None,ret=None):
    os.makedirs(OUT,exist_ok=True)
    g=t.grade()
    # recorta linhas/colunas vazias em volta (o motor ancora pelos pés)
    while g and not g[0].strip(): g=g[1:]
    while g and not g[-1].strip(): g=g[:-1]
    esq=min(len(r)-len(r.lstrip()) for r in g if r.strip()); dir_=max(len(r.rstrip()) for r in g)
    g=[r[esq:dir_].ljust(dir_-esq) for r in g]
    falta=set(''.join(g))-set(PAL)-{' '}
    assert not falta,(nome,falta)
    d={'g':g,'p':PAL,'h2':1}
    if efeito: d['efeito']=efeito
    if ret: d['ret']=ret
    json.dump(d,open(f'{OUT}/{nome}.json','w'))
    W,H=len(g[0]),len(g); esc=max(4,min(16,900//max(W,H)))
    im=Image.new('RGB',(W*esc+40,H*esc+40),'#ffffff'); dr=ImageDraw.Draw(im)
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c!=' ': dr.rectangle([20+x*esc,20+y*esc,20+x*esc+esc-1,20+y*esc+esc-1],fill=PAL[c])
    im.save(f'{OUT}/{nome}.png')
    return g
