from lib import *
# KOICHI — baixinho, cabelo azul-claro arrepiado pra trás em pontas, olhos grandes, gakuran azul-escuro com botões dourados
# e cinto. Pose: braço à frente comandando; Echoes Act 3 (pequeno stand verde) flutua ao lado com o punho erguido.
def build():
    t=Tela(48,44,oy=6)
    t.parte({**poly([(16,28),(21,28),(20,36),(15,36)],'C','c','D'),**poly([(23,28),(28,28),(29,36),(24,36)],'C','c','D')})
    t.parte({**ret(14,36,20,38,'X','x'),**ret(24,36,30,38,'X','x')})
    tr=poly([(15,17),(29,17),(30,29),(14,29)],'C','c','D'); tr.update(ret(14,26,30,27,'B','b'))
    for y in (19,22,25): tr[(22,y)]='Y'
    tr.update(ret(19,17,25,18,'C','c')); t.parte(tr)
    t.parte({**linha([(15,19),(12,24),(14,27)],3.2,'C','c','D'),**el(14,27.5,1.6,1.6,'S','s')})
    t.parte({**linha([(29,19),(34,20),(37,17)],3.2,'C','c','D'),**el(38,16.5,1.8,1.8,'S','s')})
    cab=massa([el(22,10,8,7,'H'),poly([(14,8),(10,2),(17,5),(19,0),(23,4),(27,0),(28,5),(34,3),(30,10)],'H')],'H','h','I')
    cab.update(ret(15,9,28,16,'S','s')); cab.update(ret(15,8,28,8,'H'))
    olhos(cab,[(17,11),(24,11)],'E','W',3,3)
    cab.update({(21,15):'s',(22,15):'s'}); t.parte(cab)
    # Echoes Act 3
    t.parte(massa([el(41,26,4,4,'G'),el(41,20,3,3,'G')],'G','g','F')); t.parte({(40,20):'K',(42,20):'K',(41,24):'Y',(41,27):'Y'},contorno=False)
    t.parte({**linha([(44,24),(46,18)],2,'G','g','F')})
    return t
PAL={'K':'#120e1a',**SK,'H':'#8ad0e8','h':'#4a90b8','I':'#c8f0ff','C':'#2a3470','c':'#161c44','D':'#4450a0','B':'#4a3a28','b':'#2a2014',
     'X':'#2a2030','x':'#140e18','Y':'#ffcc33','E':'#2a4a80','W':'#ffffff','G':'#5ad08a','g':'#2a8050','F':'#a8f0c0'}
salvar('koichi',build(),PAL)
