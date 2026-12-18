from kit import *
# MADARA (ref.: anime — JUBA de cabelo PRETO enorme e espetado descendo pelas costas e cobrindo um olho, SHARINGAN, armadura
# samurai VERMELHA de placas (ombreiras, saia de placas) sobre roupa escura, leque de guerra GUNBAI nas costas/na mão).
# Pose: em pé confiante segurando o GUNBAI à frente na mão da frente, a outra solta ao lado; juba esvoaçando. ~62px.
def build():
    t=Tela(70,68,ox=4,oy=3)
    t.parte(poly([(20,6),(8,10),(4,20),(8,22),(2,32),(10,30),(8,42),(16,34),(20,22)],'H','h','M'))
    t.parte(linha([(22,42),(18,52),(16,60)],[6,5],'P','p','Q')); bota(t,15,58,9,4,-1)
    t.parte(linha([(30,42),(34,51),(35,60)],[6,5],'P','p','Q')); bota(t,32,58,9,4,1)
    t.parte(poly([(16,34),(36,34),(39,48),(13,48)],'U','u','V'))
    for x in (19,25,31): t.parte(linha([(x,36),(x-1,46)],1,'u'),contorno=False)
    t.parte(poly([(17,17),(35,17),(34,36),(18,36)],'U','u','V'))
    for y in (23,28,33): t.parte(linha([(18,y),(34,y)],1,'u'),contorno=False)
    t.parte(poly([(10,20),(17,15),(22,18),(20,26),(12,27)],'U','u','V')); t.parte(poly([(42,20),(35,15),(30,18),(32,26),(40,27)],'U','u','V'))
    t.parte(linha([(13,24),(11,34),(13,40)],4.6,'P','p','Q')); mao(t,13,41)
    t.parte(linha([(39,24),(44,30),(48,30)],4.6,'P','p','Q')); mao(t,49.5,30)
    t.parte(linha([(49,30),(49,44)],2,'N','n'))
    t.parte(el(52,22,9,9,'F','f','G')); t.parte(linha([(46,16),(58,28)],1,'f'),contorno=False)
    t.parte(el(52,18,2.6,2.4,'R','r')); t.parte(el(52,25,3,2.6,'W','w'))
    t.parte(ret(23,13,28,17,'S','s'))
    rosto(t,25.5,8,6,6.8,olhos=(-2.5,3),oy=1,olho='R')
    hair=[(18,14),(16,6),(17,0),(22,-3),(28,-2),(33,0),(35,5),(36,14),(33,10),(31,6),(28,8),(25,5),(22,7),(20,12)]
    t.parte(poly(hair,'H','h','M'))
    t.parte(poly([(19,8),(24,6),(24,12),(21,16)],'H','h'))
    return t
PAL={'K':'#0a0808','S':'#f0d0b8','s':'#c49c86','T':'#ffe8d8','R':'#e01a2a','r':'#8a0a14','Y':'#ffffff','m':'#9c5c52','h':'#08080e',
     'H':'#1a1a24','M':'#3e4058','U':'#b8282e','u':'#6a1016','V':'#e05a5a','P':'#2a2434','p':'#14101a','Q':'#463e52',
     'B':'#2a2a30','b':'#141418','N':'#5a3a1e','n':'#2e1c0c','F':'#eeeae0','f':'#a8a090','G':'#ffffff','W':'#ffffff','w':'#a8a8b4'}
salvar('madara',build(),PAL,'#e01a2a')
