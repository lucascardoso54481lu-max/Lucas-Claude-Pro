from kit import *
# MADARA ★ RIKUDŌ (ref.: anime — Madara jinchūriki do Dez-Caudas: pele PÁLIDA acinzentada, cabelo BRANCO-prateado longo e
# espetado, RINNEGAN roxo com tomoe, chifres curtos, manto BRANCO com 9 magatama na gola, cajado SHAKUJŌ preto, esferas negras
# da Busca da Verdade flutuando em círculo atrás). Pose: flutuando com o cajado na mão da frente, as esferas atrás das costas.
def build():
    t=Tela(72,72,ox=4,oy=3)
    for i in range(7):
        import math
        a=math.pi*(0.15+0.7*i/6); x=26+math.cos(a)*-22; y=26-math.sin(a)*20
        t.parte(el(x,y,2.8,2.8,'X','x','Z'))
    t.parte(poly([(20,6),(8,10),(4,22),(8,24),(4,36),(12,30),(14,40),(20,24)],'H','h','M'))
    t.parte(poly([(17,18),(35,18),(42,58),(32,64),(20,64),(10,58)],'W','w','Z'))
    t.parte(linha([(26,20),(26,62)],1,'w'),contorno=False)
    for x in range(19,34,2): px(t,[(x,19)],'X')
    t.parte(linha([(18,22),(12,30),(12,38)],4.6,'W','w','Z')); mao(t,12,39,2.2)
    t.parte(linha([(34,22),(42,28),(46,28)],4.6,'W','w','Z')); mao(t,47.5,28,2.2)
    t.parte(linha([(48,6),(48,62)],2,'X','x'))
    t.parte(el(48,6,3.6,3.6,'X','x','Z'),contorno=True); t.parte(el(48,6,1.6,1.6,'W'),contorno=False)
    t.parte(ret(23,13,28,17,'S','s'))
    rosto(t,25.5,8,6,6.8,olhos=(-2.5,3),oy=1,olho='R')
    hair=[(18,14),(16,6),(17,0),(22,-3),(28,-2),(33,0),(35,5),(36,14),(33,10),(31,6),(28,8),(25,5),(22,7),(20,12)]
    t.parte(poly(hair,'H','h','M'))
    t.parte(poly([(21,1),(19,-5),(23,0)],'X','x')); t.parte(poly([(30,1),(32,-5),(28,0)],'X','x'))
    return t
PAL={'K':'#0a0808','S':'#e6e2e8','s':'#aaa4b0','T':'#ffffff','R':'#b47aff','Y':'#ffffff','m':'#8a6a7a','h':'#8a88a0',
     'H':'#dcdae6','M':'#ffffff','W':'#f2f0f6','w':'#b0acc0','Z':'#5a5a6a','X':'#1a1820','x':'#0a080e'}
salvar('madara_evo',build(),PAL,'#b47aff')
