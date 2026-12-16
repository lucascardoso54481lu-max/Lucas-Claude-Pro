from lib import *
# ALTO ORC — grandalhão verde-escuro, presas inferiores brancas, rabo de cabelo preto no topo, ombreira de couro com spikes,
# tanga marrom, faixa vermelha, machado enorme. Pose: machado erguido em diagonal sobre o ombro, punho livre fechado.
def build():
    t=Tela(52,50,oy=6)
    t.parte({**linha([(42,40),(36,4)],1.6,'N','n'),**poly([(34,2),(42,-2),(46,6),(40,10)],'M','m','A')})
    t.parte({**poly([(14,31),(23,31),(21,40),(12,40)],'G','g','L'),**poly([(26,31),(35,31),(38,40),(28,40)],'G','g','L')})
    t.parte({**ret(11,40,21,43,'X','x'),**ret(28,40,39,43,'X','x')})
    tr=poly([(14,19),(36,19),(35,32),(15,32)],'G','g','L'); tira(tr,[(25,22),(25,23),(21,26),(29,26)],'g')
    tr.update(ret(15,28,35,29,'R','r')); tr.update(poly([(17,29),(33,29),(31,33),(19,33)],'N','n'))
    t.parte(tr)
    t.parte(massa([el(13,20,5,3,'N')],'N','n','Q')); t.parte({(10,17):'C',(13,16):'C',(16,17):'C'},contorno=False)
    t.parte({**linha([(36,21),(40,24),(39,28)],4.4,'G','g','L'),**el(39,29,2.6,2.4,'G','g')})
    t.parte({**linha([(14,21),(9,26),(9,31)],4.4,'G','g','L'),**el(9,32,2.6,2.4,'G','g')})
    cab=ret(16,6,34,17,'G','g','L'); cab.update(ret(17,18,33,18,'G','g'))
    cab.update(massa([poly([(22,6),(25,-6),(28,6)],'H'),el(25,6,4,2,'H')],'H','h','I'))
    tira(cab,[(18,9),(19,9),(20,10),(21,10),(32,9),(31,9),(30,10),(29,10)],'K')
    olhos(cab,[(19,11),(29,11)],'Y','K',2,2)
    tira(cab,[(19,15),(20,15),(21,15),(22,15),(23,15),(24,15),(25,15),(26,15),(27,15),(28,15),(29,15)],'K')
    cab.update({(20,14):'C',(20,13):'C',(28,14):'C',(28,13):'C'})
    t.parte(cab)
    return t
PAL={'K':'#0e140a','G':'#4d6b3a','g':'#2a401e','L':'#729a56','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','N':'#6b4423','n':'#3e240e','Q':'#9a6a3a',
     'R':'#c62828','r':'#7a1414','X':'#2b2b2b','x':'#141414','M':'#b8c0d0','m':'#5e6680','A':'#ffffff','C':'#f2eee2','Y':'#ff5a2a'}
salvar('alto_orc',build(),PAL)
