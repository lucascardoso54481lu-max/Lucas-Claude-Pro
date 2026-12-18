from kit import *
# SHIKAMARU (ref.: anime — cabelo preto preso em RABO ALTO espetado (abacaxi), olhar entediado de pálpebras baixas, brincos,
# COLETE verde de chūnin, roupa escura, bandana no braço). Pose: agachado fazendo o selo do Rato (mãos juntas diante do peito)
# para a Imitação da Sombra, com a sombra escura se estendendo à frente no chão.
def build():
    t=Tela(64,58,ox=3,oy=6)
    t.parte(poly([(30,50),(58,48),(60,52),(30,52)],'X','x'))
    t.parte(linha([(20,34),(13,40),(10,47)],[5.6,5],'P','p','Q')); bota(t,10,45,8,4,-1)
    t.parte(linha([(27,34),(35,38),(36,47)],[5.6,5],'P','p','Q')); bota(t,33,45,8,4,1)
    t.parte(poly([(16,16),(31,16),(32,36),(15,36)],'G','g','J')); t.parte(ret(22,16,24,36,'g'))
    for (x,y) in ((17,22),(26,22)): t.parte(ret(x,y,x+3,y+3,'G','g'))
    t.parte(linha([(17,19),(13,26),(21,27)],4.4,'P','p','Q')); t.parte(linha([(30,19),(33,26),(25,27)],4.4,'P','p','Q'))
    mao(t,23,26,2.4); px(t,[(22,23),(23,23),(24,23)],'S')
    t.parte(ret(21,12,26,16,'S','s'))
    rosto(t,23.5,7,5.8,6.4,olhos=(-2.5,3),oy=1,olho='E',sobr=None)
    px(t,[(20,8),(21,8),(22,8),(25,8),(26,8),(27,8)],'s')
    px(t,[(17,9),(30,9)],'G')
    t.parte(poly([(17,7),(17,2),(20,-1),(27,-1),(30,2),(30,7),(28,3),(19,3)],'H','h','M'))
    t.parte(poly([(22,-1),(20,-7),(23,-5),(24,-9),(26,-5),(29,-7),(27,-1)],'H','h','M'))
    return t
PAL={'K':'#0a0a0a','S':'#f2d2b4','s':'#c49a7c','T':'#ffe8d4','E':'#2a2a30','Y':'#ffffff','m':'#9c4a3a','H':'#1e1e26','h':'#0a0a10','M':'#4a4a60',
     'G':'#5a7a3a','g':'#2e4a1a','J':'#7e9e5a','P':'#2a2a3a','p':'#14141e','Q':'#44445a','B':'#2a2a30','b':'#141418','V':'#4a4a56',
     'X':'#14101e','x':'#0a0810'}
salvar('shikamaru',build(),PAL,'#3a3450')
