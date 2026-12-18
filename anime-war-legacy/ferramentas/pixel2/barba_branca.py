from kit import *
# BARBA BRANCA (ref.: anime — gigante idoso, BIGODE BRANCO em lua crescente enorme, bandana preta, casaco de capitão BRANCO jogado
# nos ombros (sem mangas no braço), peito nu cheio de cicatrizes, faixa preta na cintura, calça clara, NAGINATA (bisento) gigante).
# Pose: em pé imponente, naginata fincada ao lado, o punho da frente fechado soltando a RACHADURA do tremor no ar. ~74px.
def build():
    t=Tela(96,84,ox=8,oy=6)
    # naginata atrás
    t.parte(linha([(10,74),(12,-2)],2.6,'N','n','O')); t.parte(poly([(10,-2),(14,-2),(16,-12),(12,-18),(9,-10)],'L','l','X')); t.parte(ret(9,-3,15,0,'G','g'))
    t.parte(linha([(30,50),(26,62),(24,72)],[9,8],'W','w','Z')); bota(t,23,70,11,5,-1)
    t.parte(linha([(42,50),(46,62),(47,72)],[9,8],'W','w','Z')); bota(t,44,70,11,5,1)
    t.parte(poly([(22,22),(50,22),(52,50),(20,50)],'S','s','T'))
    for (a,b) in [((27,28),(33,34)),((40,26),(44,38)),((30,40),(38,44))]: t.parte(linha([a,b],1,'s'),contorno=False)
    px(t,[(30,30),(31,30),(41,30),(42,30)],'s')
    t.parte(ret(20,46,52,51,'P','p'))
    # casaco branco nos ombros
    t.parte(poly([(16,20),(26,20),(22,58),(10,60)],'C','c','D')); t.parte(poly([(46,20),(56,20),(62,60),(50,58)],'C','c','D'))
    t.parte(linha([(18,24),(11,34),(12,30)],7,'S','s','T')); t.parte(el(12,34,4.4,4,'S','s','T'))
    # braço da frente: punho do tremor
    t.parte(linha([(52,25),(62,32),(70,28)],7,'S','s','T')); t.parte(el(72,27,5,4.6,'S','s','T')); px(t,[(70,25),(72,25),(74,25)],'s')
    t.parte(el(80,26,6,6,'Q','q'),contorno=False)
    for pts in [[(78,20),(80,16),(79,12)],[(84,24),(89,22),(92,18)],[(83,30),(88,34),(87,38)],[(78,32),(77,37)],[(86,26),(91,27)]]:
        t.parte(linha(pts,1,'Y'),contorno=False)
    t.parte(ret(30,16,42,22,'S','s'))
    rosto(t,36,11,8.6,8.4,olhos=(-3.5,3.5),oy=-1,olho='E',boca=False,sobr='M')
    t.parte(poly([(24,14),(30,15),(36,13),(42,15),(48,14),(46,18),(42,17),(36,16),(30,17),(26,18)],'M','m','Y'))
    t.parte(poly([(27,4),(30,-1),(36,-3),(42,-1),(45,4),(44,6),(28,6)],'B','b','V'))
    return t
PAL={'K':'#0a0a10','S':'#e8b088','s':'#b07a56','T':'#ffd0ac','E':'#3a2a1a','Y':'#ffffff','M':'#f4f4f8','m':'#a8a8b8',
     'W':'#d8d0b8','w':'#a09880','Z':'#f0ead8','P':'#2a2a30','p':'#121216','C':'#f4f4f8','c':'#a8aec0','D':'#ffffff',
     'B':'#1e1e24','b':'#0c0c10','V':'#3a3a44','N':'#5a3a1a','n':'#2a1a0a','O':'#8a5a30','L':'#d8dce6','l':'#8a90a4','X':'#ffffff',
     'G':'#ffd23a','g':'#a08010','Q':'#e8f4ff','q':'#a0c0e0','h':'#a8a8b8'}
salvar('barba_branca',build(),PAL,'#ffffff')
