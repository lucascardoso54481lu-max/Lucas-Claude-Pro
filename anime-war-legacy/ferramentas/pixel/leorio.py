from lib import *
# LEORIO — alto, cabelo preto curto espetado, óculos redondos pequenos escuros, terno azul-marinho com gravata, maleta de médico.
# Pose de golpe à distância: soco com portal de nen roxo à frente (punho saindo do portal). Rosto mais adulto e queixo marcado.
# Corpo mais longo que os outros chibis; desenho próprio.
def build():
    t=Tela(52,46,oy=3)
    t.parte({**poly([(16,30),(21,30),(20,41),(15,41)],'C','c','D'),**poly([(24,30),(29,30),(30,41),(25,41)],'C','c','D')})
    t.parte({**ret(13,41,20,43,'X','x'),**ret(25,41,32,43,'X','x')})
    tr=poly([(13,16),(32,16),(31,31),(14,31)],'C','c','D')
    tr.update(poly([(19,16),(26,16),(22,26)],'W','w')); tr.update(poly([(21,17),(24,17),(23,25),(22,25)],'R','r'))
    t.parte(tr)
    t.parte(linha([(14,18),(10,24),(10,29)],3.6,'C','c','D')); t.parte(ret(6,29,13,34,'M','m','N'))
    t.parte(linha([(31,18),(37,19),(40,18)],3.6,'C','c','D')); t.parte(el(41,18,2,1.8,'S','s'))
    t.parte(massa([el(46,18,3.4,6,'P')],'P','p','Q'))
    cab=el(22,9,7,7,'S','s'); cab.update(ret(16,9,28,15,'S','s'))
    cab.update(massa([poly([(14,9),(15,2),(22,0),(29,2),(30,9),(28,5),(16,5)],'H'),poly([(15,3),(13,0),(18,1)],'H'),poly([(25,1),(29,-1),(28,3)],'H')],'H','h','I'))
    tira(cab,[(17,10),(18,10),(19,10),(20,10),(21,10),(23,10),(24,10),(25,10),(26,10),(27,10)],'K')
    tira(cab,[(18,11),(19,11),(25,11),(26,11)],'G')
    tira(cab,[(20,14),(21,14),(22,14),(23,14),(24,14)],'s')
    t.parte(cab)
    return t
PAL={'K':'#100c10',**SK,'H':'#1a1a20','h':'#08080c','I':'#3a3a48','C':'#24305a','c':'#141c3a','D':'#3c4a80','W':'#f0f0f0','w':'#bcbcc4',
     'R':'#5a3a8a','r':'#3a2260','X':'#2a1e18','x':'#140e0a','M':'#7a4a24','m':'#4a2a12','N':'#a8703a','G':'#3a3a4a','P':'#9a5ae0','p':'#5a2aa0','Q':'#d0a8ff'}
salvar('leorio',build(),PAL)
