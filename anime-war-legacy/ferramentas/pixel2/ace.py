from kit import *
# ACE (ref.: anime — CHAPÉU laranja de cowboy com dois rostinhos (feliz/triste) e cordão de contas, cabelo preto ondulado, SARDAS,
# sem camisa, colar de contas VERMELHAS, bermuda preta, cinto laranja com fivela "A", botas, tatuagem ASCE no braço). Pose: HIKEN —
# soco de fogo pra frente, o braço virando chamas, a outra mão na aba do chapéu. ~58px.
def build():
    t=Tela(80,64,ox=4,oy=4)
    t.parte(linha([(23,36),(17,45),(14,54)],[6,5],'P','p','Q')); bota(t,14,52,8,4,-1,('B','b','V'))
    t.parte(linha([(30,36),(36,45),(37,54)],[6,5],'P','p','Q')); bota(t,34,52,8,4,1,('B','b','V'))
    t.parte(poly([(18,17),(34,17),(34,34),(18,34)],'S','s','T'))
    px(t,[(22,23),(23,24),(29,23),(28,24),(25,28),(26,28)],'s')
    for (x,y) in ((19,17),(21,19),(23,20),(25,20),(27,20),(29,20),(31,19),(33,17)): px(t,[(x,y)],'R')
    t.parte(ret(17,32,35,35,'O','o')); t.parte(ret(24,32,28,35,'G','g')); px(t,[(26,33)],'g')
    t.parte(linha([(18,20),(14,14),(19,6)],4.2,'S','s','T')); mao(t,19.5,5)
    px(t,[(15,18),(16,18),(17,18)],'k')
    # braço da frente: HIKEN — vira fogo
    t.parte(linha([(33,20),(41,21),(47,20)],4.6,'S','s','T')); t.parte(el(48.5,20,3,2.8,'S','s','T'))
    for (a,b,e) in [((50,20),(64,18),4.4),((52,16),(66,10),2.6),((52,24),(67,27),2.6),((56,20),(72,20),2.2),((47,17),(55,11),1.8)]:
        t.parte(linha([a,b],e,'F','f','I'))
    t.parte(el(60,19,4,3,'I','F'),contorno=False)
    t.parte(ret(23,13,29,17,'S','s'))
    rosto(t,26,9,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    for (x,y) in ((22,12),(23,13),(21,13),(29,12),(30,13),(31,13)): px(t,[(x,y)],'s')
    px(t,[(25,14),(26,14),(27,14)],'m')
    t.parte(poly([(18,8),(18,2),(24,0),(31,0),(35,4),(34,11),(32,6),(28,4),(23,5),(20,10)],'H','h','M'))
    t.parte(el(26,1,12.5,2.4,'O','o','Q')); t.parte(poly([(19,1),(20,-6),(26,-4),(32,-6),(33,1)],'O','o','Q'))
    t.parte(ret(19,-2,33,0,'P','p')); px(t,[(22,-4),(23,-4)],'Y'); px(t,[(29,-4),(30,-4)],'Y')
    return t
PAL={'K':'#0c0806','S':'#eeb88a','s':'#b07a50','T':'#ffd6ae','E':'#1a1010','Y':'#ffffff','m':'#7a2a1a','h':'#000000','H':'#1a1418','M':'#3a3440',
     'R':'#e01a1a','O':'#ff8a1a','o':'#b0500a','Q':'#ffb060','G':'#ffd23a','g':'#a07a0a','P':'#1e1e24','p':'#0c0c10','Q2':'#34343e',
     'B':'#4a3a2a','b':'#2a1e14','V':'#6a5a40','F':'#ff6a1a','f':'#c02a0a','I':'#ffe04a','k':'#3a3a8a'}
PAL.pop('Q2')
salvar('ace',build(),PAL,'#ff8a1f')
