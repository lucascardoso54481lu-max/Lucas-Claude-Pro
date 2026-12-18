from kit import *
# GAARA (ref.: anime — cabelo VERMELHO curto e bagunçado, tatuagem 愛 vermelha na testa, olheiras pretas grossas, olhos verde-água,
# sem sobrancelhas, CABAÇA de areia enorme nas costas, sobretudo vinho com faixa/colete, faixa de couro no ombro).
# Pose: em pé, braços cruzados, imóvel e calmo, com areia girando em volta. ~58px.
def build():
    t=Tela(62,64,ox=3,oy=3)
    t.parte(el(32,22,9,11,'A','a','I')); t.parte(el(32,10,5,4.6,'A','a','I')); t.parte(ret(30,4,34,7,'N','n'))
    px(t,[(30,20),(34,22),(32,26)],'a')
    t.parte(linha([(22,38),(19,48),(17,56)],[5.6,5],'P','p','Q')); bota(t,16,54,8,4,-1)
    t.parte(linha([(28,38),(31,48),(32,56)],[5.6,5],'P','p','Q')); bota(t,30,54,8,4,1)
    t.parte(poly([(17,18),(33,18),(36,42),(14,42)],'C','c','D'))
    t.parte(linha([(18,18),(32,36)],2,'N','n'))
    t.parte(linha([(16,22),(19,30),(31,29)],4.8,'C','c','D')); t.parte(linha([(34,22),(32,30),(20,30)],4.8,'C','c','D'))
    mao(t,30,28,2); mao(t,20,31,2)
    for (x,y,r) in ((8,40,2),(4,32,1.6),(44,34,2),(48,26,1.6),(10,24,1.4),(46,44,1.4),(6,48,1.6)): t.parte(el(x,y,r,r,'A','a','I'))
    t.parte(linha([(6,44),(10,40),(14,44)],1,'a'),contorno=False); t.parte(linha([(42,40),(46,36),(50,38)],1,'a'),contorno=False)
    t.parte(ret(22,14,27,18,'S','s'))
    rosto(t,24.5,9,6,6.6,olhos=(-2.5,3),oy=1,olho='E',sobr=None,boca=False)
    px(t,[(20,9),(21,9),(22,9),(23,9),(26,9),(27,9),(28,9),(29,9),(20,11),(23,11),(26,11),(29,11)],'K')
    px(t,[(24,15)],'m')
    hair=[(17,9),(16,3),(19,-1),(24,-2),(29,-1),(33,2),(33,8),(31,5),(29,6),(27,3),(25,5),(22,3),(20,6)]
    t.parte(poly(hair,'H','h','M'))
    px(t,[(20,5),(21,5),(21,6),(20,7)],'R')
    return t
PAL={'K':'#100808','S':'#f2d6c0','s':'#c4a088','T':'#ffeee0','E':'#6ad8c8','Y':'#ffffff','m':'#9c5c52','R':'#c81e28',
     'H':'#c42a2a','h':'#7a1010','M':'#ee6a5a','C':'#7a2a3a','c':'#46121e','D':'#a8485a','N':'#5a4430','n':'#2e2014',
     'A':'#d8b47a','a':'#9a7840','I':'#f2dcaa','P':'#3a2a30','p':'#1e141a','Q':'#5a444c','B':'#2a2a30','b':'#141418','V':'#4a4a56'}
salvar('gaara',build(),PAL,'#d8b47a')
