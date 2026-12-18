"""Junta os desenhos antigos (pix/chars/out) com os do estilo 16/32-bit (pix2/out, com "h2") em www/js/sprites_px.js.
O desenho novo substitui o antigo de mesmo nome."""
import json, glob, os
ANT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/*.json'
NOV='/tmp/claude-0/s/594741964650/scratchpad/pix2/out/*.json'
DEST=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','www','js','sprites_px.js')
out={}
for pat in (ANT,NOV):
    for f in sorted(glob.glob(pat)):
        n=os.path.basename(f)[:-5]
        if n.startswith('_'): continue
        d=json.load(open(f)); g=d['g']
        while not g[-1].strip(): g.pop()
        while not g[0].strip(): g.pop(0)
        a=min(len(r)-len(r.lstrip()) for r in g if r.strip()); b=max(len(r.rstrip()) for r in g)
        g=[r[a:b].ljust(b-a) for r in g]
        us=set(''.join(g))-{' '}
        e={'g':g,'p':{c:d['p'][c] for c in sorted(us)}}
        for k in ('z','h2','ret','efeito'):
            if d.get(k): e[k]=d[k]
        out[n]=e
js="'use strict';\n// GERADO por pixel art feita à mão (um desenho por personagem; _evo = forma ascendida; h2 = estilo 16/32-bit). Não edite à mão.\nwindow.AWL = window.AWL || {};\nAWL.SPRITES_PX = {\n"+",\n".join(f"  {json.dumps(k)}: {json.dumps(v,ensure_ascii=False)}" for k,v in out.items())+"\n};\n"
open(DEST,'w').write(js)
print(len(out),'sprites;', sum(1 for v in out.values() if v.get('h2')),'no estilo novo')
