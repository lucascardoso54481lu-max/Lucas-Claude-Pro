from kit import *
# ALTO ORC (ref.: arco do Castelo Vermelho/Gate — orcs altos e musculosos de pele verde-oliva, presas inferiores grandes, olhos
# vermelhos, crista/moicano preto, tatuagens, armadura de couro com placas e um MACHADO grande). Pose: andando pesado, machado
# no ombro pronto pra descer, punho livre cerrado. Grande (~62px).
def build():
    t=Tela(66,68,ox=3,oy=3)
    t.parte(linha([(22,44),(17,54),(15,61)],[8,7],'P','p','Q')); bota(t,15,59,10,5,-1)
    t.parte(linha([(31,44),(36,53),(37,61)],[8,7],'P','p','Q')); bota(t,34,59,10,5,1)
    t.parte(poly([(17,38),(36,38),(39,48),(14,48)],'N','n','L')); px(t,[(20,48),(26,48),(32,48)],'n'); t.parte(ret(17,38,36,39,'R','r'))
    t.parte(poly([(13,18),(40,17),(38,40),(16,40)],'S','s','T'))
    t.parte(poly([(15,18),(24,18),(30,34),(25,36)],'N','n','L'))
    px(t,[(32,24),(33,25),(34,26),(33,30),(19,30),(20,32)],'s')
    t.parte(el(12,21,5.6,5,'N','n','L')); t.parte(el(41,21,5.6,5,'N','n','L'))
    t.parte(linha([(9,24),(6,33),(10,40)],[6,5],'S','s','T')); mao(t,11,41,3.2)
    t.parte(linha([(44,24),(48,18),(44,11)],[6,5],'S','s','T')); mao(t,44,10,3.2)
    t.parte(linha([(36,26),(50,-2)],2.4,'W','w'))
    t.parte(poly([(44,0),(54,-4),(60,4),(56,12),(48,8)],'A','a','I')); px(t,[(50,2),(54,6)],'a')
    t.parte(ret(23,12,31,18,'S','s'))
    t.parte(el(27,8,7,6.6,'S','s','T'))
    px(t,[(22,7),(23,7),(24,8),(30,8),(31,7),(32,7)],'K'); px(t,[(23,8),(31,8)],'E')
    t.parte(poly([(24,12),(25,9),(26,13)],'Y','y')); t.parte(poly([(30,12),(29,9),(28,13)],'Y','y'))
    px(t,[(24,13),(25,13),(26,13),(27,13),(28,13),(29,13),(30,13)],'K')
    t.parte(poly([(24,2),(27,-4),(30,2),(29,4),(25,4)],'H','h'))
    return t
PAL={'K':'#0a0a06','S':'#6a8a3e','s':'#3c5420','T':'#92b462','E':'#ff3a2a','Y':'#f0ead6','y':'#a8a088','H':'#1a1a14','h':'#0a0a08',
     'N':'#6a4428','n':'#3a2210','L':'#946038','R':'#a82a2a','r':'#5a1010','P':'#3a3428','p':'#1e1a12','Q':'#5a5240',
     'B':'#2a2218','b':'#120e08','V':'#4a3e2e','W':'#5a3c20','w':'#2e1c0c','A':'#b8bcc8','a':'#6a7084','I':'#eef0f6'}
salvar('alto_orc',build(),PAL)
