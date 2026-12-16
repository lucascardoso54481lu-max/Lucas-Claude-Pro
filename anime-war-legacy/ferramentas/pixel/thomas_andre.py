import sys
from lib import *
# THOMAS ANDRE (Goliath) — enorme, cabelo loiro curto penteado, óculos escuros, camisa branca justa, terno preto aberto,
# calça azul-marinho. Base: punho gigante socando para frente, outro braço flexionado.
# ASCENDIDO: Goliath liberado — sem camisa, tatuagens/runas pretas pelo corpo brilhando, cabelo longo solto, golpe duplo para baixo (martelo).
evo=len(sys.argv)>1
def build():
    t=Tela(54,52,oy=6)
    t.parte({**poly([(14,32),(24,32),(22,42),(12,42)],'U','u','V'),**poly([(28,32),(38,32),(40,42),(30,42)],'U','u','V')})
    t.parte({**ret(11,42,22,45,'X','x'),**ret(29,42,41,45,'X','x')})
    if evo:
        tr=poly([(14,19),(38,19),(37,33),(15,33)],'S','s','L')
        for p in [[(17,21),(20,24),(18,28)],[(35,21),(32,24),(34,28)],[(26,21),(26,26)],[(22,29),(26,27),(30,29)]]: tr.update(linha(p,0.6,'X'))
        tr.update(ret(15,31,37,33,'U','u'))
    else:
        tr=poly([(14,19),(38,19),(37,33),(15,33)],'X','x','Z'); tr.update(poly([(20,19),(32,19),(30,33),(22,33)],'C','c','A'))
    t.parte(tr)
    if evo:
        t.parte({**linha([(15,21),(10,10),(18,4)],5,'S','s','L')}); t.parte({**linha([(37,21),(42,10),(34,4)],5,'S','s','L')})
        t.parte(massa([el(26,3,7,4,'S')],'S','s','L'))
        for x,y in [(12,12),(40,12),(14,8),(38,8)]: t.parte({(x,y):'X'},contorno=False)
    else:
        t.parte({**linha([(38,22),(46,24)],5,'X','x','Z')}); t.parte(el(49,24,4.6,4.4,'S','s','L'))
        t.parte({**linha([(14,22),(8,27),(12,31)],5,'X','x','Z'),**el(13,31,3,2.8,'S','s','L')})
    cab=ret(17,7,35,18,'S','s','L'); cab.update(ret(18,19,34,19,'S','s'))
    if evo: cab.update(massa([el(26,6,10,4,'H'),ret(16,6,17,17,'H'),ret(35,6,36,17,'H')],'H','h','I'))
    else: cab.update(massa([el(26,6,10,4,'H'),ret(16,6,36,8,'H')],'H','h','I'))
    if evo:
        tira(cab,[(20,11),(21,11),(22,12),(32,11),(31,11),(30,12)],'K'); olhos(cab,[(21,13),(29,13)],'E','W',1,3)
        tira(cab,[(20,15),(21,16),(31,15),(30,16)],'X')
    else:
        cab.update(ret(19,11,33,13,'X','x')); cab.update({(20,11):'Z',(28,11):'Z'})
    tira(cab,[(23,17),(24,17),(25,17),(26,17),(27,17),(28,17),(29,17)],'K'); cab.update({(24,18):'W',(25,18):'W',(26,18):'W',(27,18):'W',(28,18):'W'})
    t.parte(cab)
    return t
PAL={'K':'#160e10','S':'#f0c8a4','s':'#b88a68','L':'#ffe0c4','H':'#e0c060','h':'#a8862a','I':'#fff0a0','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48',
     'C':'#f5f5f5','c':'#b8bcc4','A':'#ffffff','U':'#1e2a44','u':'#0e1628','V':'#34446a','E':'#ffe14a','W':'#ffffff'}
salvar('thomas_andre_evo' if evo else 'thomas_andre',build(),PAL)
