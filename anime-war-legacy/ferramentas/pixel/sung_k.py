from PIL import Image, ImageDraw
W,H=36,38
G=[[' ']*W for _ in range(H)]
N4=((1,0),(-1,0),(0,1),(0,-1))
def parte(cel):
    for (x,y) in cel:
        for dx,dy in N4:
            a,b=x+dx,y+dy
            if 0<=a<W and 0<=b<H and (a,b) not in cel: G[b][a]='K'
    for (x,y),c in cel.items(): G[y][x]=c
def rows(lst,esp=False):
    d={}
    for y,x,s in lst:
        for i,c in enumerate(s):
            if c!=' ': d[(x+i,y)]=c
    if esp:  # espelha para o lado direito
        for (x,y),c in list(d.items()): d[(W-1-x,y)]={'Z':'B','B':'Z'}.get(c,c)
    return d
Y=2  # desloca tudo para baixo
def R(lst,esp=False): return rows([(y+Y,x,s) for y,x,s in lst],esp)
# 1 cauda do sobretudo (atrás das pernas)
cauda=[]
for y in range(26,32):
    a=10-(y-26)//2; b=25+(y-26)//2
    cauda.append((y,a,"C"*(b-a-2)+"cc"))
parte(R(cauda))
# 2 pernas e botas
parte(R([(26,13,"PPPPPPPPPp"),(27,12,"PPPPp  PPPPp"),(28,12,"PPPPp  PPPPp"),(29,12,"PPPPp  PPPPp"),(30,12,"PPPPp  PPPPp"),
         (31,11,"OOOOOo  OOOOOo"),(32,11,"OOOOOo  OOOOOo"),(33,11,"oooooo  oooooo")]))
# 3 tronco: sobretudo aberto, camisa preta
tr=[(15,11,"CCC"),(15,22,"CCC"),(16,10,"CCCCCCssssCCCCCc")]
for y in range(17,26): tr.append((y,10,"CCCC"+"L"+"TTTTTT"+"L"+"CCCc"))
tr+= [(26,10,"CCCCL"),(26,21,"LCCc"),(27,10,"CCCCL"),(27,21,"LCCc")]
parte(R(tr))
# 4 braços (mangas) + mãos, os dois lados
parte(R([(17,8,"CC"),(18,7,"CCC"),(19,6,"CCCc"),(20,6,"CCCc"),(21,5,"CCCc"),(22,5,"cccc"),(23,5,"SSS"),(24,5,"SSs")],esp=True))
# 5 cabeça
cab=[(1,13,"H   H   H"),(2,12,"HH  HHH HH  H"),(3,11,"HHHHHHHHHHHHHH"),(4,10,"HIIHHHHHHHHHHHHh"),(5,9,"HIHHHHHHHHHHHHHHhh"),
     (6,9,"HHHHHHHHHHHHHHHHhh"),(7,9,"HHHHHHHHHHHHHHHHhh"),
     (8,9,"HHHHHSSHHSSHHSHhh"),(9,9,"HHHHSSSSHSSSSSHhh"),
     (10,9,"HHHSKKKSSSSKKKShh"),(11,9,"HHHSSEeSSSSeESshh"),(12,9,"HHHSSEESSSSEESshh"),(13,9,"HH SSSSSSSSSSSs hh"),
     (14,12,"SSSSSMMSSSSs"),(15,13,"ssSSSSSSss")]
parte(R(cab))
# 6 adagas (lâmina erguida para fora, guarda e pomo)
parte(R([(21,4,"gggg"),(20,5,"ZB"),(19,5,"ZB"),(18,4,"ZB"),(17,4,"ZB"),(16,3,"ZB"),(15,3,"ZB"),(14,2,"ZB"),(13,2,"Z"),(25,6,"G")],esp=True))
PAL={'K':'#0e0d14','H':'#262631','h':'#121218','I':'#55556c','S':'#f6d6c2','s':'#d9ad95','E':'#36b3ff','e':'#d6f3ff','M':'#a86a5c',
     'C':'#2d3042','c':'#1a1b26','L':'#4a506b','T':'#141419','P':'#262836','p':'#181922','O':'#22222c','o':'#111117',
     'B':'#b9c2d4','Z':'#f4f7fc','G':'#3a2a24','g':'#8c93a6'}
esc=24; im=Image.new('RGB',(1024,1024),'#ffffff'); d=ImageDraw.Draw(im)
ox=(1024-W*esc)//2; oy=(1024-H*esc)//2
for y in range(H):
    for x in range(W):
        c=G[y][x]
        if c!=' ': d.rectangle([ox+x*esc,oy+y*esc,ox+x*esc+esc-1,oy+y*esc+esc-1],fill=PAL[c])
im.save('/tmp/claude-0/s/594741964650/scratchpad/pix/sung_k.png')
