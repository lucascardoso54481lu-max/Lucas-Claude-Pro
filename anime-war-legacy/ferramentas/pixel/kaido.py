from lib import *
import sys
# KAIDO — gigante, chifres curvos brancos, cabelo preto longo e volumoso, barba, corrente de bolas brancas na cintura/ombro,
# colete roxo com corda, kanabō de espinhos. Base: kanabō erguido sobre o ombro, punho fechado.
# ASCENDIDO: forma Dragão Azul — dragão serpenteante azul com crina laranja, chifres, bigodes, boca soltando Bolo Breath.
evo=len(sys.argv)>1
def base():
    t=Tela(52,50,oy=4)
    t.parte(massa([el(25,14,13,9,'H'),poly([(12,14),(6,34),(16,30)],'H'),poly([(38,14),(44,34),(34,30)],'H')],'H','h','I'))
    t.parte({**poly([(14,31),(24,31),(22,41),(12,41)],'X','x','Z'),**poly([(26,31),(36,31),(38,41),(28,41)],'X','x','Z')})
    t.parte({**ret(11,41,21,44,'X','x'),**ret(28,41,39,44,'X','x')})
    tr=poly([(15,19),(35,19),(35,31),(15,31)],'S','s','L'); tr.update(poly([(15,19),(20,19),(19,31),(15,31)],'P','p','Q')); tr.update(poly([(30,19),(35,19),(35,31),(31,31)],'P','p','Q'))
    tira(tr,[(25,21),(25,22),(25,23),(22,25),(28,25)],'s')
    tr.update(ret(15,27,35,29,'P','p'))
    for x in range(16,35,3): tr.update({(x,28):'C',(x+1,28):'C'})
    t.parte(tr)
    t.parte({**linha([(42,4),(34,30)],3,'N','n','G'),**{(41,7):'C',(39,13):'C',(37,19):'C',(43,5):'C',(40,10):'C'}})
    t.parte({**linha([(36,21),(40,24),(36,28)],4.4,'S','s','L'),**el(35.5,28,2.6,2.4,'S','s')})
    t.parte({**linha([(14,21),(9,26),(10,32)],4.4,'S','s','L'),**el(10,33,2.6,2.4,'S','s')})
    cab=ret(17,7,33,17,'S','s','L'); cab.update(ret(18,18,32,18,'S','s'))
    cab.update(massa([poly([(16,7),(34,7),(33,10),(25,8),(17,10)],'H')],'H','h','I'))
    cab.update(massa([poly([(19,15),(31,15),(28,20),(22,20)],'H')],'H','h'))
    tira(cab,[(19,10),(20,10),(21,11),(31,10),(30,10),(29,11)],'K')
    olhos(cab,[(20,12),(28,12)],'K','W',2,2)
    tira(cab,[(22,15),(23,15),(27,15),(28,15)],'H')
    t.parte(cab)
    t.parte(massa([poly([(19,7),(12,2),(14,-3),(15,1),(21,5)],'C')],'C','c','A')); t.parte(massa([poly([(31,7),(38,2),(36,-3),(35,1),(29,5)],'C')],'C','c','A'))
    return t
def dragao():
    t=Tela(54,48,oy=2)
    t.parte(massa([linha([(4,40),(14,44),(26,40),(34,32),(30,24)],6,'B')],'B','b','A'))
    t.parte({(x,y):'Y' for x,y in [(6,40),(10,42),(14,42),(18,41),(22,40),(26,38),(30,34),(32,30)]},contorno=False)
    t.parte(massa([poly([(22,22),(14,10),(22,14),(20,4),(28,12),(32,4),(32,16),(38,12),(34,24)],'O')],'O','o','E'))
    cab=massa([el(36,22,9,7,'B'),poly([(40,18),(53,22),(52,30),(40,30)],'B')],'B','b','A')
    cab.update(ret(41,28,52,31,'C','c'))
    cab.update({(44,28):'W',(47,28):'W',(50,28):'W'})
    tira(cab,[(36,18),(37,18),(38,18),(39,19)],'K')
    cab.update({(37,20):'Y',(38,20):'R',(36,20):'Y'})
    t.parte(cab)
    t.parte(massa([poly([(32,16),(26,6),(24,2),(30,8),(36,15)],'C')],'C','c','A'))
    t.parte(massa([poly([(38,15),(40,4),(43,2),(41,8),(41,16)],'C')],'C','c','A'))
    t.parte({**linha([(46,22),(52,14),(54,10)],0.8,'Y'),**linha([(48,30),(54,38)],0.8,'Y')},contorno=False)
    return t
PAL={'K':'#160e14','S':'#d8a07a','s':'#9a6a48','L':'#f0c8a0','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','X':'#2a2632','x':'#14121a','Z':'#46404e',
     'P':'#6a3aa8','p':'#3e1e6a','Q':'#9a6ad8','C':'#f2eee2','c':'#b8b0a0','A':'#ffffff','N':'#2a2a30','n':'#141418','G':'#4a4a54','W':'#ffffff',
     'B':'#3a7ad8','b':'#1e4890','Y':'#ffd23a','O':'#ff8a2a','o':'#c0560a','E':'#ffc070','R':'#e0202a'}
salvar('kaido_evo' if evo else 'kaido',dragao() if evo else base(),PAL)
