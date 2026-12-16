from lib import *
# JOSUKE — topete pompadour preto alto e arredondado pra frente, olhos azuis, gakuran azul-arroxeado aberto com broches de
# coração e paz dourados na gola, camisa escura. Pose: soco de Crazy Diamond — punho à frente com aura rosa e brilho de cura.
def build():
    t=Tela(52,52,oy=12)
    t.parte({**poly([(15,30),(21,30),(20,39),(14,39)],'C','c','D'),**poly([(23,30),(29,30),(30,39),(24,39)],'C','c','D')})
    t.parte({**ret(13,39,20,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(13,17),(31,17),(31,31),(13,31)],'C','c','D'); tr.update(poly([(19,17),(25,17),(23,29),(21,29)],'N','n'))
    tr.update({(15,19):'Y',(16,19):'Y',(15,20):'Y',(29,19):'G',(28,19):'G',(29,20):'G'}); tr.update(ret(13,28,31,29,'B','b')); t.parte(tr)
    t.parte({**linha([(13,19),(10,24),(13,28)],3.6,'C','c','D'),**el(13,28.5,1.8,1.8,'S','s')})
    t.parte({**linha([(31,19),(37,19),(41,17)],3.8,'C','c','D'),**el(43,17,2.6,2.4,'S','s')})
    for (x,y) in [(47,13),(48,18),(47,22),(45,11)]: t.parte({(x,y):'P',(x+1,y):'L'},contorno=False)
    cab=massa([el(22,9,8,7,'H'),el(22,-1,9,5,'H'),el(28,1,6,4,'H')],'H','h','I')
    cab.update({(x,-4):'I' for x in range(17,29)}); cab.update({(x,2):'h' for x in range(16,32)})
    cab.update(ret(15,8,28,16,'S','s')); tira(cab,[(17,10),(18,10),(25,10),(26,10)],'K')
    olhos(cab,[(18,11),(24,11)],'E','W',2,2); cab.update({(21,15):'s',(22,15):'s'}); t.parte(cab)
    return t
PAL={'K':'#100c18',**SK,'H':'#1e1a2a','h':'#0c0a14','I':'#3e3a5a','C':'#3a3a78','c':'#1e1e48','D':'#5a5aa8','N':'#2a2430','n':'#141018',
     'Y':'#ffcc33','G':'#ffcc33','B':'#2a2a2a','b':'#141414','X':'#2a2026','x':'#140e12','E':'#3a7ad0','W':'#ffffff','P':'#ff7ad0','L':'#ffffff'}
salvar('josuke',build(),PAL)
