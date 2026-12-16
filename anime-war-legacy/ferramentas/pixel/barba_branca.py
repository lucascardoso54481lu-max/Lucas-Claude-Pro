from lib import *
import sys
# BARBA BRANCA — gigante, bigode branco em lua crescente, bandana preta, casaco branco de capitão nos ombros (sem vestir),
# peito nu com cicatrizes, faixa preta, calça bege. Base: segura a Bisento (naginata) na vertical com firmeza.
# ASCENDIDO: Gura Gura — soco no ar com a bolha de tremor branca rachando o espaço, casaco esvoaçando, sem a lança.
evo=len(sys.argv)>1
def build():
    t=Tela(52,50,oy=4)
    if evo:
        t.parte(massa([poly([(14,18),(36,18),(30,34),(0,40),(2,30)],'C')],'C','c','A'))
        t.parte(poly([(16,22),(30,22),(26,32),(6,36)],'V','v'))
        t.parte({**poly([(15,31),(24,31),(17,41),(7,41)],'T','t','U'),**poly([(26,31),(35,31),(43,41),(33,41)],'T','t','U')})
        t.parte({**ret(4,41,15,44,'X','x'),**ret(34,41,46,44,'X','x')})
    else:
        t.parte(massa([poly([(10,18),(40,18),(46,40),(4,40)],'C')],'C','c','A'))
        t.parte(poly([(16,22),(34,22),(37,40),(13,40)],'V','v'))
        t.parte({**poly([(14,31),(24,31),(22,41),(12,41)],'T','t','U'),**poly([(26,31),(36,31),(38,41),(28,41)],'T','t','U')})
        t.parte({**ret(11,41,21,44,'X','x'),**ret(28,41,39,44,'X','x')})
    tr=poly([(15,19),(35,19),(34,31),(16,31)],'S','s','L'); tr.update(ret(15,28,35,31,'X','x','Z'))
    tira(tr,[(25,21),(25,22),(25,23),(20,25),(21,25),(29,25),(30,25),(18,22),(19,23),(31,22),(30,23)],'s')
    t.parte(tr)
    t.parte(el(12,19.5,4.5,3,'Y','y','A')); t.parte(el(38,19.5,4.5,3,'Y','y','A'))
    if evo:
        t.parte(el(47,23,4.6,5.6,'B','b','A'))
        for p in [[(44,14),(46,17)],[(51,15),(49,18)],[(51,31),(49,28)],[(44,32),(46,29)]]: t.parte(linha(p,0.6,'b'),contorno=False)
        t.parte({**linha([(36,21),(42,23)],4.4,'S','s','L'),**el(43.5,23,2.8,2.8,'S','s','L')})
        t.parte({**linha([(14,21),(8,26),(9,32)],4.4,'S','s','L'),**el(9,33,2.6,2.4,'S','s')})
    else:
        t.parte({**linha([(42,44),(42,6)],1.6,'N','n'),**poly([(40,6),(44,6),(46,-2),(42,-4)],'G','g','A')})
        t.parte({**linha([(36,21),(41,25),(42,27)],4.4,'S','s','L'),**el(42,27,2.6,2.4,'S','s')})
        t.parte({**linha([(14,21),(8,26),(9,32)],4.4,'S','s','L'),**el(9,33,2.6,2.4,'S','s')})
    cab=ret(16,6,34,17,'S','s','L'); cab.update(ret(17,18,33,18,'S','s'))
    cab.update(massa([ret(15,2,35,6,'X'),el(25,2,9,2.5,'X')],'X','x','Z'))
    tira(cab,[(18,9),(19,9),(20,9),(21,10),(29,10),(30,9),(31,9),(32,9)],'K')
    olhos(cab,[(19,11),(29,11)],'K','W',2,2)
    cab.update({(x,13):'W' for x in range(19,32)}); cab.update({(17,12):'W',(18,12):'W',(32,12):'W',(33,12):'W',(16,11):'W',(34,11):'W',(15,10):'W',(35,10):'W'})
    tira(cab,[(22,16),(23,16),(24,16),(25,16),(26,16),(27,16),(28,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10','S':'#e8b088','s':'#b07a52','L':'#ffd8b8','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff','V':'#a8202a','v':'#6a1018','T':'#e0d4a8','t':'#a8986a','U':'#f6eccc',
     'X':'#1e1e24','x':'#0c0c10','Z':'#3a3a46','Y':'#f2c232','y':'#b88a14','N':'#6a4a2a','n':'#3a2814','G':'#e8eef8','g':'#9aa4bf','B':'#eef6ff','b':'#9ab8d8',
     'W':'#ffffff','M':'#6a2a2a'}
salvar('barba_branca_evo' if evo else 'barba_branca',build(),PAL)
