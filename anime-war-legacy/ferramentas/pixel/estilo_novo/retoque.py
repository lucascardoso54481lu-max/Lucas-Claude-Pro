import json
OUT='/tmp/claude-0/s/594741964650/scratchpad/pix/chars/out/'
# (linha, coluna inicial, texto) — '.' mantém o pixel original, ' ' apaga
R={
 'sung_jinwoo':{'pal':{'g':'#3b3a6e','S':'#d9a07a','W':'#ffffff','C':'#f5cba1'},'rows':[
  (0,0,' '*32),(1,0,' '*32),
  (2,8,"     K   KK  K     "),
  (3,8,"    KGK KGGKKGK    "),
  (4,8,"   KGGGKGgGGGGGK   "),
  (5,8,"  KGGgGGGGgGGGGGK  "),
  (6,8,"  KGGGGGGGGGGGGGGK "),
  (7,8," KGGGGGGGGGGGGGGGK "),
  (8,8," KGGGGGKGGGGKGGGGK "),
  (9,8," KGGGGKCKGGKCKGGGK "),
 (10,8," KGGGKCCCKKCCCKGGK "),
 (11,8," KGGKCCCCCCCCCCKGK "),
 (12,8,"  KGKCKKCCCCKKCKGK "),
 (13,8,"  KGKCKWCCCCKWCSK  "),
 (14,8,"  KKSCCCCCCCCCSK   "),
 (15,8,"   KSCCCCSSCCSK    "),
 (16,8,"    KKSSSSSSKK     "),
 (17,8,"     KKGKKKGKK     ")]},
 'sung_jinwoo_warlord':{'pal':{'V':'#b44dff','W':'#f1d6ff','S':'#c98f6a','O':'#f7c396'},'rows':[
 (11,8,"KKLLLLLLLLLKK"),
 (12,8,"KLLLLOLLLOLLK"),
 (13,8,"KLKOVVOOVVOKK"),
 (14,8,"KLKOVWOOVWOOK"),
 (15,8,"KKKOOOOOOOOKK"),
 (16,8,"KKKKKSSSSSKKK")]},
 'cha_haein':{'pal':{'e':'#2b2a5a','W':'#ffffff','R':'#f2a3a3'},'rows':[
 (6,4,"KMCCCCCCCCCCCCCCKK"),
 (7,4,"KMCCCHCCCCCCHCCCKK"),
 (8,4,"KMCCHIICCCCIIHCCKK"),
 (9,4,"KMCCIIIIIIIIIIHCNK"),
(10,4,"KMCHIeeIIIIeeIICNK"),
(11,4,"KCCHIeWIIIIeWIICNK"),
(12,4,"KMGCIRIIIIIIRIICNK"),
(13,4,"KKGNCIIIQQIIIIKCNK")]},
 'choi_jongin':{'pal':{},'rows':[
 (9,2,"KKFFFFFFFFFFFDK"),
(10,2,"KKFFDFFFFDFFFDK"),
(11,2,"KKFDEEFEEEEFDDK"),
(12,2,"KKOEKCCKKCCKEDK"),
(13,2,"KKOEKCAKKCAKEDK"),
(14,2,"KKLEEKKEEKKEELK")]},
 'thomas_andre':{'pal':{},'rows':[
 (6,6,"KKCCCCCCCCCCKK"),
 (7,6,"KKHLLLLLLLLLKK"),
 (8,6,"KKLKKKKKKKKKKK"),
 (9,6,"KKLKFGGKKFGGKK"),
(10,6,"KKLLKKKLLKKKLK"),
(11,6,"KKHLLLLLLLLLLK"),
(12,6,"KKDLLLNNNLLLDK")]},
 'thomas_andre_evo':{'pal':{'W':'#ffffff'},'rows':[
 (6,9,"KGGGGGGGGGGGGK"),
 (7,9,"KGGIGGGGGIGGGK"),
 (8,9,"KGIAAAAAAAAIGK"),
 (9,9,"KGAAAAAAAAAAGK"),
(10,9,"KAAKKAAAAKKAAK"),
(11,9,"KAAKWAAAAKWAAK"),
(12,9,"KAAAAADDAAAAAK"),
(13,9,"KDAAAKKKKAAADK")]},
 'tank':{'pal':{'P':'#3d3566','N':'#5a5290','F':'#8a82bc','Y':'#ff6b6b'},'px':[(4,9,'Y'),(4,10,'Y'),(5,9,'K'),(5,10,'K')]},
 'igris':{'pal':{'Y':'#ffa53a','L':'#3a3460','C':'#5a5288','Q':'#7a70b0','F':'#a094d8'},'px':[(13,13,'Y'),(17,13,'Y')]},
}
for n,e in R.items():
  d=json.load(open(OUT+n+'.json'));g=[list(r) for r in d['g']];W=len(g[0])
  d['p'].update(e.get('pal',{}))
  for y,x0,s in e.get('rows',[]):
    while y>=len(g): g.append([' ']*W)
    for i,ch in enumerate(s):
      if ch!='.' and x0+i<W: g[y][x0+i]=ch
  for x,y,ch in e.get('px',[]): g[y][x]=ch
  if n=='sung_jinwoo_warlord':
    # capa: o miolo preto vira roxo escuro (só o contorno fica preto) e a barra de baixo vira pontas rasgadas
    H=len(g)
    for y in range(17,H):
      for x in range(W):
        if (x<8 or x>21) and g[y][x]=='K':
          nb=[g[yy][xx] if 0<=yy<H and 0<=xx<W else ' ' for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1))]
          if ' ' not in nb: g[y][x]='E'
    for x in list(range(0,8))+list(range(22,W)):
      if (x//2)%2: g[27][x]=' '
      if (x//2)%2 and g[26][x] not in ' ': g[26][x]='K'
  while all(c==' ' for c in g[0]): g.pop(0)
  us={c for r in g for c in r}-{' '}
  miss=us-set(d['p']);assert not miss,(n,miss)
  d['g']=[''.join(r) for r in g];d['p']={c:d['p'][c] for c in us}
  json.dump(d,open(OUT+n+'.json','w'))
print('ok')
