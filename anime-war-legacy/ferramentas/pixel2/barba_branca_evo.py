from kit import *
# BARBA BRANCA ★ (ref.: Marineford — o mesmo gigante FERIDO e furioso: casaco rasgado esvoaçando, bandana, bigode, sangue no peito,
# o AR SE PARTINDO como vidro ao redor dos DOIS punhos (Gura Gura no Mi), naginata erguida). Pose: soco com as duas mãos
# rachando o espaço, base larga, casaco voando. ~78px.
def build():
    t=Tela(110,88,ox=10,oy=8)
    t.parte(poly([(14,20),(26,20),(18,62),(0,66),(4,50)],'C','c','D')); t.parte(poly([(46,20),(58,20),(70,60),(60,64),(50,58)],'C','c','D'))
    t.parte(linha([(30,50),(22,62),(18,74)],[9,8],'W','w','Z')); bota(t,17,72,11,5,-1)
    t.parte(linha([(42,50),(50,62),(53,74)],[9,8],'W','w','Z')); bota(t,50,72,11,5,1)
    t.parte(poly([(22,22),(50,22),(52,50),(20,50)],'S','s','T'))
    for (a,b) in [((27,28),(33,34)),((40,26),(44,38)),((30,40),(38,44))]: t.parte(linha([a,b],1,'s'),contorno=False)
    for (x,y) in ((34,30),(35,31),(35,32),(44,36),(45,37)): px(t,[(x,y)],'R')
    t.parte(ret(20,46,52,51,'P','p'))
    # dois braços pra frente, punhos rachando o ar
    t.parte(linha([(48,25),(62,24),(72,20)],7,'S','s','T')); t.parte(el(74,19,5,4.6,'S','s','T'))
    t.parte(linha([(24,26),(48,34),(66,34)],7,'S','s','T')); t.parte(el(68,34,5,4.6,'S','s','T'))
    t.parte(el(82,26,10,12,'Q','q'),contorno=False)
    import math
    for k in range(12):
        a=k*math.pi/6; r1=4; r2=13+(k%3)*3
        t.parte(linha([(82+math.cos(a)*r1,26+math.sin(a)*r1),(82+math.cos(a+0.2)*(r1+r2)/2,26+math.sin(a+0.2)*(r1+r2)/2),(82+math.cos(a)*r2,26+math.sin(a)*r2)],1,'Y'),contorno=False)
    for k in range(5): a=k*1.25; px(t,[(int(82+math.cos(a)*8),int(26+math.sin(a)*8))],'Y')
    t.parte(ret(30,16,42,22,'S','s'))
    rosto(t,36,11,8.6,8.4,olhos=(-3.5,3.5),oy=-1,olho='R',boca=False,sobr='K')
    t.parte(poly([(24,14),(30,15),(36,13),(42,15),(48,14),(46,18),(42,17),(36,16),(30,17),(26,18)],'M','m','Y'))
    t.parte(poly([(27,4),(30,-1),(36,-3),(42,-1),(45,4),(44,6),(28,6)],'B','b','V'))
    t.parte(linha([(6,80),(8,-4)],2.6,'N','n','O')); t.parte(poly([(6,-4),(10,-4),(12,-14),(8,-20),(5,-12)],'L','l','X')); t.parte(ret(5,-5,11,-2,'G','g'))
    return t
PAL={'K':'#0a0a10','S':'#e8b088','s':'#b07a56','T':'#ffd0ac','R':'#c01a1a','Y':'#ffffff','M':'#f4f4f8','m':'#a8a8b8',
     'W':'#d8d0b8','w':'#a09880','Z':'#f0ead8','P':'#2a2a30','p':'#121216','C':'#f4f4f8','c':'#a8aec0','D':'#ffffff',
     'B':'#1e1e24','b':'#0c0c10','V':'#3a3a44','N':'#5a3a1a','n':'#2a1a0a','O':'#8a5a30','L':'#d8dce6','l':'#8a90a4','X':'#ffffff',
     'G':'#ffd23a','g':'#a08010','Q':'#d8f0ff','q':'#90c0f0','h':'#a8a8b8'}
salvar('barba_branca_evo',build(),PAL,'#e8f4ff')
