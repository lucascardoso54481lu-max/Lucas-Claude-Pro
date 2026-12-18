from kit import *
# KAIDO (forma humana; ref.: anime Wano — gigante com dois CHIFRES grandes, cabelo preto longo e volumoso, bigode e barba, tatuagem de
# dragão azul no braço, colete/sobretudo roxo-claro aberto com franjas, corda shimenawa na cintura, cabaça de saquê, KANABŌ
# cravejado). Pose: kanabō apoiado no ombro, o outro punho fechado, olhar de cima. ~76px.
def build():
    t=Tela(98,88,ox=8,oy=10)
    t.parte(poly([(16,10),(22,0),(34,-4),(46,0),(52,10),(56,40),(48,30),(24,30),(14,42)],'H','h','M'))
    t.parte(linha([(30,52),(24,64),(22,76)],[9,8],'U','u','A')); bota(t,21,74,11,5,-1)
    t.parte(linha([(42,52),(48,64),(50,76)],[9,8],'U','u','A')); bota(t,47,74,11,5,1)
    t.parte(poly([(22,24),(50,24),(52,52),(20,52)],'S','s','T'))
    px(t,[(30,32),(31,32),(41,32),(42,32),(33,40),(39,40)],'s')
    t.parte(poly([(16,22),(26,22),(24,58),(12,60)],'C','c','D')); t.parte(poly([(46,22),(56,22),(60,60),(48,58)],'C','c','D'))
    for x in (13,16,19,22): px(t,[(x,59),(x,60)],'c')
    t.parte(linha([(18,48),(54,48)],3,'W','w','Z')); px(t,[(24,49),(30,50),(36,49),(42,50),(48,49)],'w')
    t.parte(el(14,50,3.6,4.4,'O','o','Q')); t.parte(el(14,45,2.2,2,'O','o','Q'))
    # braço de trás: punho
    t.parte(linha([(20,27),(12,38),(14,44)],7,'S','s','T')); t.parte(el(14,44,4.6,4.2,'S','s','T'))
    for pts in [[(17,30),(14,34),(16,37)],[(13,38),(15,41)]]: t.parte(linha(pts,1,'A'),contorno=False)
    # braço da frente: kanabō no ombro
    t.parte(linha([(52,27),(60,22),(58,12)],7,'S','s','T')); t.parte(el(58,10,4.6,4.2,'S','s','T'))
    t.parte(poly([(40,36),(76,-12),(84,-6),(48,40)],'N','n','L'))
    for k in range(6): px(t,[(54+k*5,18-k*6),(58+k*5,22-k*6)],'G')
    t.parte(ret(30,18,42,24,'S','s'))
    rosto(t,36,12,8.4,8.6,olhos=(-3.5,3.5),oy=-1,olho='E',boca=False,sobr='h')
    t.parte(poly([(27,17),(36,15),(45,17),(44,20),(40,19),(36,23),(32,19),(28,20)],'H','h'))
    t.parte(poly([(31,22),(41,22),(38,30),(34,30)],'H','h','M'))
    for s in (-1,1): t.parte(poly([(36+s*3,3),(36+s*10,4),(36+s*15,-4),(36+s*14,-9),(36+s*10,-3)],'B','b','V'))
    t.parte(poly([(26,6),(28,0),(36,-2),(44,0),(46,6),(42,3),(36,2),(30,3)],'H','h','M'))
    return t
PAL={'K':'#0a0a10','S':'#e0a880','s':'#a87050','T':'#f8c8a0','E':'#c03040','Y':'#ffffff','h':'#000000','H':'#16141e','M':'#3a3448',
     'C':'#b8a8e0','c':'#7a68a8','D':'#e0d4ff','U':'#5a4a8a','u':'#2e2458','A':'#3a6ad8','W':'#f0e8d0','w':'#a89c80','Z':'#ffffff',
     'O':'#c89a4a','o':'#8a6020','Q':'#f0c878','N':'#3a3a44','n':'#16161c','L':'#5a5a68','G':'#d8dce6','B':'#f0ead8','b':'#a89c80','V':'#ffffff'}
salvar('kaido',build(),PAL,'#c48aff')
