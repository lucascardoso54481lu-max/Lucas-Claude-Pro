from kit import *
# NAMI (ref.: anime pós-timeskip — cabelo LARANJA longo ondulado, tatuagem de tangerina e cata-vento azul no ombro, top de biquíni,
# calça jeans, salto, CLIMA-TACT azul). Farm: girando o Clima-Tact numa mão e abanando um maço de BERRIES na outra, piscadinha. ~56px.
def build():
    t=Tela(64,62,ox=4,oy=5)
    t.parte(poly([(14,8),(18,0),(26,-3),(34,0),(38,8),(39,28),(35,33),(33,18),(19,18),(17,33),(13,28)],'H','h','M'))
    t.parte(linha([(23,36),(20,45),(19,53)],[5,4],'J','j','L')); bota(t,19,51,7,3,-1,('B','b','V'))
    t.parte(linha([(29,36),(31,45),(32,53)],[5,4],'J','j','L')); bota(t,31,51,7,3,1,('B','b','V'))
    t.parte(poly([(20,18),(32,18),(33,37),(19,37)],'S','s','T'))
    t.parte(poly([(20,21),(25,21),(26,24),(20,25)],'W','w','Z')); t.parte(poly([(27,21),(32,21),(32,25),(26,24)],'W','w','Z'))
    px(t,[(22,22),(29,22),(22,24),(29,24)],'A')
    t.parte(poly([(19,31),(33,31),(34,38),(18,38)],'J','j','L'))
    t.parte(linha([(20,20),(14,26),(12,32)],3.8,'S','s','T')); mao(t,11.5,33)
    t.parte(el(14,23,1.4,1.4,'O','o'),contorno=False); px(t,[(15,24)],'A')
    t.parte(linha([(8,40),(16,24)],1.8,'A','a','C')); t.parte(el(16,24,2,2,'C','a')); t.parte(el(8,40,2,2,'C','a'))
    t.parte(linha([(32,20),(38,16),(42,10)],3.8,'S','s','T')); mao(t,42.5,9.5)
    for k in range(3): t.parte(ret(42+k*2,2-k,48+k*2,6-k,'G','g'))
    px(t,[(45,3),(47,2),(49,1)],'g')
    t.parte(ret(23,14,28,18,'S','s'))
    rosto(t,25.5,9,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(27,10),(28,10),(29,10)],'K'); px(t,[(27,11),(28,11),(29,11)],'S')
    px(t,[(24,14),(25,14),(26,15)],'m')
    t.parte(poly([(18,9),(19,2),(25,0),(32,2),(34,9),(31,5),(26,4),(22,6),(20,10)],'H','h','M'))
    return t
PAL={'K':'#100808','S':'#f6d0b0','s':'#c89a7a','T':'#ffe6d0','E':'#7a4a1a','Y':'#ffffff','m':'#c04a4a','h':'#b04a0a','H':'#ff8a2a','M':'#ffb870',
     'W':'#f4f4f8','w':'#a8a8c0','Z':'#ffffff','A':'#2a6ad8','a':'#163a8a','C':'#8ac0ff','J':'#3a6ab0','j':'#1e3a70','L':'#6a9ad8',
     'O':'#ff8a1a','o':'#a04a0a','G':'#5ab05a','g':'#2a6a2a','B':'#c0202a','b':'#7a1010','V':'#e05a5a'}
salvar('nami',build(),PAL,'#ffd54f')
