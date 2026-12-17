import json, glob, os
out={}
for f in sorted(glob.glob('/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/*.json')):
    n=os.path.basename(f)[:-5]
    if n.startswith('_'): continue
    d=json.load(open(f)); g=d['g']
    while not g[-1].strip(): g.pop()
    while not g[0].strip(): g.pop(0)
    a=min(len(r)-len(r.lstrip()) for r in g if r.strip()); b=max(len(r.rstrip()) for r in g)
    g=[r[a:b] for r in g]
    us=set(''.join(g))-{' '}
    out[n]={'g':g,'p':{c:d['p'][c] for c in sorted(us)}}
    if d.get('z'): out[n]['z']=d['z']
js="'use strict';\n// GERADO por pixel art feita à mão (um desenho por personagem; _evo = forma ascendida). Não edite à mão.\nwindow.AWL = window.AWL || {};\nAWL.SPRITES_PX = {\n"+",\n".join(f"  {json.dumps(k)}: {json.dumps(v,ensure_ascii=False)}" for k,v in out.items())+"\n};\n"
open('/home/user/Lucas-Claude-Pro/anime-war-legacy/www/js/sprites_px.js','w').write(js)
print(len(out),'sprites:',' '.join(out))
