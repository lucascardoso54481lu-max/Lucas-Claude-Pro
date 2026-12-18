from kit import *
# ZORO (ref.: anime pós-timeskip — cabelo VERDE curto, cicatriz vertical no olho esquerdo fechado, 3 brincos de ouro, sobretudo VERDE
# escuro aberto com faixa vermelha (haramaki) na cintura, calça preta, botas, bandana preta no braço). Pose: SANTORYU — uma katana em
# cada mão abertas para os lados e a terceira (Wado, cabo branco) na BOCA, agachado em guarda. ~56px.
def build():
    t=Tela(84,62,ox=6,oy=5)
    t.parte(linha([(28,36),(20,44),(17,52)],[6,5],'P','p','Q')); bota(t,17,50,8,4,-1)
    t.parte(linha([(35,36),(43,44),(44,52)],[6,5],'P','p','Q')); bota(t,41,50,8,4,1)
    t.parte(poly([(21,17),(41,17),(44,40),(18,40)],'G','g','J'))
    t.parte(poly([(27,17),(35,17),(34,29),(28,29)],'S','s','T')); px(t,[(31,19),(30,22),(32,25)],'s')
    t.parte(ret(21,29,42,33,'R','r'))
    # espada de trás (mão esquerda), abaixada pra trás
    t.parte(linha([(22,20),(14,26),(10,30)],4.8,'G','g','J')); mao(t,9,30.5)
    t.parte(linha([(8,31),(5,33)],2,'N','n')); t.parte(poly([(5,32),(-6,40),(-7,42),(-4,41),(6,34)],'L','l','X'))
    # espada da frente erguida
    t.parte(linha([(40,20),(47,24),(51,20)],4.8,'G','g','J')); mao(t,52.5,19.5)
    t.parte(linha([(53,18),(55,16)],2,'N','n')); t.parte(poly([(55,17),(68,6),(70,5),(69,8),(56,19)],'L','l','X'))
    t.parte(ret(28,12,34,17,'S','s'))
    rosto(t,31,8,6.4,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(27,7),(28,7),(29,7),(27,8),(28,8),(29,8)],'s'); px(t,[(28,4),(28,5),(28,6),(28,9),(28,10)],'s')
    for y in (11,12,13): px(t,[(24,y)],'Q') if False else None
    px(t,[(24,10),(24,12),(24,14)],'O')
    # terceira espada na boca (Wado Ichimonji, cabo branco)
    t.parte(linha([(27,13),(31,13)],1.6,'W','w')); t.parte(poly([(31,12),(46,11),(47,12),(46,13),(31,14)],'L','l','X'))
    t.parte(poly([(24,4),(25,-1),(29,-3),(33,-3),(37,-1),(38,4),(36,2),(33,3),(30,1),(27,3)],'H','h','M'))
    return t
PAL={'K':'#0a0c08','S':'#e8b88a','s':'#b0805a','T':'#ffd4ac','E':'#1a1a14','Y':'#ffffff','m':'#7a3a2a','h':'#1a5a1a','H':'#4aa84a','M':'#8ad87a',
     'G':'#2a5a2a','g':'#163a16','J':'#3a7a3a','R':'#c0202a','r':'#7a1016','P':'#1e1e24','p':'#0c0c10','Q':'#34343e',
     'B':'#1e1e24','b':'#0c0c10','V':'#34343e','N':'#2a2a2a','n':'#101010','W':'#f4f4f4','w':'#a0a0a8','L':'#e0e4ec','l':'#8a90a0','X':'#ffffff','O':'#ffd23a'}
salvar('zoro',build(),PAL,'#9cff9c')
