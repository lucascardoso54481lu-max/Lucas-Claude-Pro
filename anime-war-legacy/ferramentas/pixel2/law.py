from kit import *
# LAW (ref.: anime pós-timeskip — CHAPÉU felpudo BRANCO com manchas marrons, cavanhaque, olheiras, sobretudo preto com o Jolly Roger
# amarelo dos Heart Pirates, calça jeans com manchas, tatuagens nos dedos/mãos, espada longa KIKOKU (nodachi, bainha preta com cruzes)).
# Pose: espada apoiada no ombro, a outra mão aberta pra frente abrindo o ROOM (cúpula azul). ~58px.
def build():
    t=Tela(76,66,ox=6,oy=6)
    t.parte(linha([(24,38),(20,47),(18,55)],[6,5],'J','j','L')); bota(t,18,53,8,4,-1)
    t.parte(linha([(31,38),(35,47),(36,55)],[6,5],'J','j','L')); bota(t,33,53,8,4,1)
    px(t,[(21,44),(34,46),(19,50)],'W')
    t.parte(poly([(17,17),(36,17),(39,42),(14,42)],'P','p','Q'))
    t.parte(poly([(23,17),(30,17),(29,30),(24,30)],'A','a','E'))
    t.parte(el(26.5,23,2.6,2.2,'K'),contorno=False); px(t,[(25,22),(28,22)],'A'); px(t,[(26,25),(27,25)],'A')
    # espada no ombro (bainha preta com cruzes, guarda e cabo)
    t.parte(poly([(6,40),(40,4),(42,6),(8,42)],'N','n','o'))
    for k in range(4): px(t,[(12+k*7,33-k*7),(13+k*7,34-k*7)],'R')
    t.parte(linha([(36,10),(41,15)],1.6,'G','g')); t.parte(linha([(40,6),(46,0)],2.2,'W','w'))
    t.parte(linha([(34,20),(37,14),(38,11)],4.4,'P','p','Q')); mao(t,38.5,10.5)
    # mão da frente abrindo o ROOM
    t.parte(linha([(18,20),(12,24),(6,22)],4.4,'P','p','Q')); mao(t,4.5,21.5)
    for a in range(0,180,20):
        import math
        x=4.5+math.cos(math.radians(a+180))*9; y=21.5-math.sin(math.radians(a))*7
        px(t,[(int(x),int(y))],'C')
    px(t,[(4,19),(5,20),(3,22)],'C')
    t.parte(ret(24,13,30,17,'S','s'))
    rosto(t,27,9,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(23,12),(24,12),(30,12),(31,12)],'s'); px(t,[(26,15),(27,15),(28,15)],'H'); px(t,[(27,16)],'H')
    t.parte(poly([(20,7),(20,9),(22,13),(22,8)],'H','h')); t.parte(poly([(33,7),(34,10),(32,13),(32,8)],'H','h'))
    t.parte(el(27,3,8,5,'W','w','Z')); t.parte(ret(19,4,35,7,'W','w'))
    for (x,y) in ((22,1),(28,0),(32,3),(24,5),(31,6),(20,6)): px(t,[(x,y),(x+1,y)],'O')
    return t
PAL={'K':'#0a0a10','S':'#e8c0a0','s':'#b08a6a','T':'#ffdcc0','E':'#c8a020','Y':'#ffffff','m':'#7a3a2a','h':'#000000','H':'#16141e',
     'P':'#1e1e28','p':'#0c0c12','Q':'#363644','A':'#ffd23a','a':'#a08010','W':'#f2f0ea','w':'#aeaaa0','Z':'#ffffff','O':'#7a5030','o':'#4a4a5a',
     'J':'#4a6aa8','j':'#26407a','L':'#7a9ad8','N':'#1a1a22','n':'#08080c','R':'#d0d4dc','G':'#ffd23a','g':'#a08010','C':'#7ad0ff',
     'B':'#2a2a30','b':'#121216','V':'#44444e'}
salvar('law',build(),PAL,'#7ad0ff')
