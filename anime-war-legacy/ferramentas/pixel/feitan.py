from lib import *
# FEITAN — baixo, cabelo preto liso com franja até os olhos, olhos estreitos e frios, máscara/gola alta preta cobrindo a boca
# com caveira branca, sobretudo preto longo com barra larga, guarda-chuva-espada. Pose: espada saindo do guarda-chuva, de lado.
# Desenho próprio: casaco largo em sino que esconde as pernas.
def build():
    t=Tela(50,46,oy=4)
    t.parte({**ret(16,39,21,42,'X','x'),**ret(24,39,29,42,'X','x')})
    tr=poly([(15,17),(29,17),(33,40),(11,40)],'C','c','D'); tr.update(ret(11,37,33,39,'R','r'))
    t.parte(tr)
    t.parte(linha([(15,19),(11,26),(13,31)],3.6,'C','c','D')); t.parte(el(13,31.5,2,1.8,'S','s'))
    t.parte(linha([(29,19),(34,22),(36,20)],3.6,'C','c','D')); t.parte(el(37,20,2,1.8,'S','s'))
    t.parte(linha([(36,22),(32,34)],1.6,'U','u'))
    t.parte(linha([(38,19),(46,4)],1.8,'M','m','L'))
    cab=el(22,10,7,6,'S','s'); cab.update(ret(16,10,28,14,'S','s'))
    cab.update(massa([el(22,7,9,5,'H'),poly([(13,7),(14,14),(17,9)],'H'),poly([(31,7),(30,14),(27,9)],'H'),ret(15,7,29,9,'H')],'H','h','I'))
    tira(cab,[(18,11),(19,11),(25,11),(26,11)],'E')
    t.parte(cab)
    g=ret(14,13,30,18,'C','c','D'); tira(g,[(21,14),(22,14),(23,14),(21,15),(23,15),(22,16)],'W'); t.parte(g)
    return t
PAL={'K':'#0a080c',**SK,'H':'#16141c','h':'#060508','I':'#3a3648','C':'#1c1a22','c':'#0c0b10','D':'#3e3a4c','R':'#7a2a3a','r':'#4a1622',
     'X':'#222','x':'#111','E':'#c8b070','W':'#f4f4f4','U':'#4a4a5a','u':'#2a2a36','M':'#d8dce8','m':'#8a90a0','L':'#ffffff'}
salvar('feitan',build(),PAL)
