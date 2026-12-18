from kit import *
# NINJA INIMIGO (genérico): roupa cinza-escura, máscara cobrindo a boca, bandana com o símbolo riscado (renegado), kunai.
# Pose: correndo inclinado com a kunai à frente. Pequeno e rápido (~46px).
def build():
    t=Tela(52,50,ox=2,oy=3)
    t.parte(linha([(18,28),(11,34),(7,40)],[4.6,4],'P','p','Q')); bota(t,7,38,7,3,-1)
    t.parte(linha([(23,28),(30,32),(32,40)],[4.6,4],'P','p','Q')); bota(t,29,38,7,3,1)
    t.parte(poly([(16,13),(27,12),(29,30),(15,30)],'P','p','Q')); t.parte(ret(15,25,29,26,'N','n'))
    t.parte(linha([(16,16),(10,20),(6,18)],3.8,'P','p','Q')); mao(t,5,18,2)
    t.parte(linha([(27,15),(33,18),(37,17)],3.8,'P','p','Q')); mao(t,38.5,17,2)
    t.parte(poly([(40,15),(46,12),(47,13),(41,17)],'L','l','W'))
    t.parte(el(22,7,5.4,5.8,'S','s','T')); t.parte(poly([(17,8),(27,8),(27,12),(17,12)],'P','p','Q'))
    px(t,[(19,6),(20,6),(24,6),(25,6)],'K'); px(t,[(19,7),(25,7)],'E')
    t.parte(poly([(16,2),(28,2),(28,5),(16,5)],'N','n')); t.parte(ret(20,2,24,4,'L','l')); px(t,[(20,3),(21,3),(22,3),(23,3),(24,3)],'l')
    t.parte(poly([(16,2),(18,-2),(26,-2),(28,2)],'P','p','Q'))
    return t
PAL={'K':'#0a0a0a','S':'#e8c8a8','s':'#b8906c','T':'#f8e0c8','E':'#a02a2a','P':'#3a3a44','p':'#1e1e24','Q':'#5a5a66',
     'N':'#4a4a54','n':'#24242a','L':'#c8ccd8','l':'#7a8094','W':'#ffffff','B':'#2a2a30','b':'#141418','V':'#4a4a56'}
salvar('ninja_generico',build(),PAL)
