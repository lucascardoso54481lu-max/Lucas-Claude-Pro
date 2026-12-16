from lib import *
# ZUMBI VAMPIRO — servo de vampiro: careca, pele verde-acinzentada, olhos vermelhos brilhando, presas, camisa rasgada marrom,
# calça esfarrapada. Pose: andando curvado com os braços esticados pra frente, garras.
def build():
    t=Tela(46,44,oy=6)
    t.parte({**poly([(15,29),(20,29),(19,37),(14,37)],'C','c','D'),**poly([(23,29),(28,29),(30,37),(25,37)],'C','c','D')})
    t.parte({**ret(13,37,19,38,'G','g'),**ret(25,37,31,38,'G','g')})
    tr=poly([(14,17),(29,17),(29,30),(15,30)],'M','m','N'); tr.update(poly([(18,17),(23,17),(20,23)],'G','g'))
    tr.update({(16,27):'G',(17,28):'G',(26,24):'G',(27,25):'G'}); t.parte(tr)
    t.parte({**linha([(15,19),(28,22),(38,21)],3.2,'M','m','N'),**el(39.5,21,1.8,1.6,'G','g')})
    t.parte({**linha([(29,19),(34,18),(41,17)],3.2,'M','m','N'),**el(42.5,17,1.8,1.6,'G','g')})
    cab=massa([el(22,10,8,7,'G')],'G','g','F')
    olhos(cab,[(18,10),(24,10)],'R','W',2,2); cab.update(ret(19,14,25,14,'K')); cab.update({(20,15):'W',(24,15):'W'})
    tira(cab,[(17,9),(18,8),(26,8),(27,9)],'g'); t.parte(cab)
    return t
PAL={'K':'#0e0a0e','G':'#8aa878','g':'#506a48','F':'#b0caa0','M':'#6a4a30','m':'#3a2818','N':'#8a6a4a','C':'#3a3a48','c':'#1e1e28','D':'#5a5a6a','R':'#ff2a3a','W':'#ffffff'}
salvar('zumbi_vampiro',build(),PAL)
